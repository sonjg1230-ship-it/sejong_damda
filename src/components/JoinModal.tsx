import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CONFIG,
  getPickupHubForProduct,
  PICKUP_HUBS,
  SEJONG_DONG_GROUPS,
  type ParticipationRecord,
  type PickupHub,
  type Product,
} from '../data/config';
import { formatPhone, PHONE_RE, postToSheet, receiptNo, won, type SheetResult } from '../utils/helpers';
import type { NotificationPermissionState } from '../utils/notifications';
import { BellIcon, CheckIcon, PinIcon } from './Icons';
import { ModalShell } from './ModalShell';
import { SejongPickupMap } from './SejongPickupMap';

interface JoinModalProps {
  product: Product | null;
  notificationPermission: NotificationPermissionState;
  onRequestNotificationPermission: () => Promise<NotificationPermissionState>;
  onParticipationCreated: (record: ParticipationRecord) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

interface JoinSuccessState {
  receipt: string;
  recap: [string, string][];
  result: SheetResult;
}

interface JoinErrors {
  name?: boolean;
  phone?: boolean;
  dong?: boolean;
  addr?: string;
  consent?: boolean;
}

export function JoinModal({
  product,
  notificationPermission,
  onRequestNotificationPermission,
  onParticipationCreated,
  onClose,
  onShowToast,
}: JoinModalProps) {
  const [qty, setQty] = useState<number>(1);
  const [receive, setReceive] = useState<'pickup' | 'delivery'>('pickup');
  const [addr, setAddr] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [dong, setDong] = useState<string>('');
  const [memo, setMemo] = useState<string>('');
  const [consent, setConsent] = useState<boolean>(false);
  const [errors, setErrors] = useState<JoinErrors>({});
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<JoinSuccessState | null>(null);
  const [showPickupMap, setShowPickupMap] = useState<boolean>(true);
  const [inspectedHubId, setInspectedHubId] = useState<string>('');

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const dongRef = useRef<HTMLSelectElement>(null);
  const addrRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const doneBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setReceive('pickup');
    setAddr('');
    setName('');
    setPhone('');
    setDong('');
    setMemo('');
    setConsent(false);
    setErrors({});
    setFormError('');
    setSubmitting(false);
    setSuccess(null);
    setShowPickupMap(true);
    setInspectedHubId(getPickupHubForProduct(product.id, product.dong).id);
  }, [product]);

  useEffect(() => {
    if (success) {
      const t = window.setTimeout(() => {
        doneBtnRef.current?.focus({ preventScroll: true });
      }, 40);
      return () => window.clearTimeout(t);
    }
  }, [success]);

  if (!product) return null;

  const isDelivery = receive === 'delivery';
  const goodsTotal = product.price * qty;
  const shippingFee = isDelivery ? CONFIG.DELIVERY_FEE : 0;
  const grandTotal = goodsTotal + shippingFee;

  const clampQty = (val: number) => Math.max(1, Math.min(CONFIG.MAX_QTY, val || 1));

  const handleReceiveChange = (mode: 'pickup' | 'delivery') => {
    setReceive(mode);
    setErrors((prev) => ({ ...prev, addr: undefined }));
    if (mode === 'delivery' && dong && !CONFIG.DELIVERY_DONGS.includes(dong)) {
      onShowToast('선택하신 동네는 단지 배송이 어려워요. 픽업을 이용해 주세요.');
    }
  };

  const handleDongChange = (val: string) => {
    setDong(val);
    setErrors((prev) => ({ ...prev, dong: false }));
    if (isDelivery && val && !CONFIG.DELIVERY_DONGS.includes(val)) {
      onShowToast('선택하신 동네는 단지 배송이 어려워요. 매장 픽업을 선택해 주세요.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: JoinErrors = {};
    let firstBadEl: HTMLElement | null = null;

    if (name.trim().length < 2) {
      nextErrors.name = true;
      if (!firstBadEl) firstBadEl = nameRef.current;
    }
    if (!PHONE_RE.test(phone.trim())) {
      nextErrors.phone = true;
      if (!firstBadEl) firstBadEl = phoneRef.current;
    }
    if (!dong) {
      nextErrors.dong = true;
      if (!firstBadEl) firstBadEl = dongRef.current;
    }
    if (isDelivery) {
      if (!CONFIG.DELIVERY_DONGS.includes(dong)) {
        nextErrors.addr = '선택하신 동네는 단지 배송이 어려워요. 매장 픽업을 선택해 주세요.';
        if (!firstBadEl) firstBadEl = addrRef.current;
      } else if (addr.trim().length < 4) {
        nextErrors.addr = '배송지(단지·동·호수)를 입력해 주세요.';
        if (!firstBadEl) firstBadEl = addrRef.current;
      }
    }
    if (!consent) {
      nextErrors.consent = true;
      if (!firstBadEl) firstBadEl = consentRef.current;
    }

    setErrors(nextErrors);

    if (firstBadEl) {
      firstBadEl.focus({ preventScroll: false });
      firstBadEl.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return;
    }

    const rNo = receiptNo('SD');
    const payload: Record<string, string> = {
      siteName: CONFIG.SITE_NAME,
      page: '공구참여',
      접수번호: rNo,
      상품ID: product.id,
      공구상품: product.name,
      업체: product.vendor,
      업체동네: product.dong,
      수량: `${qty}개`,
      상품금액: won(goodsTotal),
      수령방식: isDelivery ? '단지 배송' : '매장 픽업',
      배송지: isDelivery ? addr.trim() : '',
      배송비: won(shippingFee),
      총액: won(grandTotal),
      성함: name.trim(),
      연락처: phone.trim(),
      거주동네: dong,
      요청사항: memo.trim(),
      개인정보동의: '동의함',
      접수경로: '세종담다 웹앱',
    };

    setSubmitting(true);
    setFormError('');
    const res = await postToSheet(payload);
    setSubmitting(false);

    if (!res.ok) {
      setFormError(
        `${res.error ? `${res.error} ` : ''}잠시 후 다시 시도하시거나 ${CONFIG.PHONE} 로 연락 주세요.`,
      );
      window.setTimeout(() => onShowToast('접수하지 못했어요. 잠시 후 다시 시도해 주세요.'), 60);
      return;
    }

    const recap: [string, string][] = [
      ['상품', `${payload['공구상품']} × ${payload['수량']}`],
      ['수령', `${payload['수령방식']} · ${isDelivery ? payload['배송지'] : product.pickup.place}`],
      ['픽업 안내', product.pickup.time],
      ['총액', `${payload['총액']} (현장 결제)`],
      ['연락처', payload['연락처']],
    ];

    const now = Date.now();
    onParticipationCreated({
      receipt: rNo,
      productId: product.id,
      productName: product.name,
      vendor: product.vendor,
      dong: product.dong,
      img: product.img,
      qty,
      total: won(grandTotal),
      receive: isDelivery ? 'delivery' : 'pickup',
      pickupPlace: isDelivery ? addr.trim() : product.pickup.place,
      pickupTime: product.pickup.time,
      status: 'waiting',
      unread: false,
      createdAt: now,
      updatedAt: now,
    });

    setSuccess({ receipt: rNo, recap, result: res });
    if (res.demo) {
      onShowToast('데모 모드: 실제 전송 없이 화면만 확인했어요');
    }
  };

  const inputBaseClass =
    'h-[46px] w-full rounded-xl border bg-[#FFFDFA] px-3.5 text-[14.5px] text-ink placeholder:text-[#B0A599] focus:border-forest-2 focus:bg-white focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none transition-[border-color,box-shadow]';

  return (
    <ModalShell
      open={Boolean(product)}
      onClose={onClose}
      kicker={success ? '접수 완료' : '공구 참여 신청'}
      title={success ? '공구 참여 신청' : '참여 정보를 입력해 주세요'}
      titleId="join-title"
      descId="join-desc"
      scrollKey={success ? `done-${success.receipt}` : `form-${product.id}`}
    >
      {!success ? (
        <form onSubmit={handleSubmit} noValidate className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
          <p className="sr-only" id="join-desc">
            상품과 수량, 받으실 동네를 확인하고 참여 신청을 남겨 주세요.
          </p>

          <div className="flex items-center gap-3 rounded-[14px] bg-cream p-2.5">
            <img
              src={product.img}
              alt={product.name}
              width={60}
              height={60}
              className="h-15 w-15 flex-none rounded-[11px] object-cover"
            />
            <div>
              <b className="block text-[14px] font-extrabold leading-[1.35] tracking-[-0.03em] text-ink">
                {product.name}
              </b>
              <span className="mt-0.5 block text-[11.5px] text-muted">
                {product.dong} · {product.vendor}
              </span>
            </div>
          </div>

          <div className="mt-3.5">
            <span className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink">
              수량
            </span>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center overflow-hidden rounded-xl border border-line-2 bg-[#FFFDFA]">
                <button
                  type="button"
                  aria-label="수량 줄이기"
                  onClick={() => setQty((prev) => clampQty(prev - 1))}
                  className="grid h-11 w-[42px] place-items-center text-[19px] font-semibold text-ink-2 transition-colors hover:bg-cream-2 hover:text-ink active:bg-cream-3 cursor-pointer"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={CONFIG.MAX_QTY}
                  value={qty}
                  inputMode="numeric"
                  aria-label="수량"
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) setQty(clampQty(parsed));
                  }}
                  onBlur={() => setQty((prev) => clampQty(prev))}
                  className="h-11 w-[46px] border-x border-line bg-white text-center text-[15px] font-extrabold text-ink tabular-nums focus:bg-cream focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  aria-label="수량 늘리기"
                  onClick={() => setQty((prev) => clampQty(prev + 1))}
                  className="grid h-11 w-[42px] place-items-center text-[19px] font-semibold text-ink-2 transition-colors hover:bg-cream-2 hover:text-ink active:bg-cream-3 cursor-pointer"
                >
                  +
                </button>
              </div>
              <div className="text-right text-[12.5px] leading-[1.45] text-muted tabular-nums">
                <span>{won(product.price)} / 1개</span>
                <b className="block text-[13.5px] tracking-[-0.02em] text-ink">
                  {product.delivery
                    ? `최대 ${CONFIG.MAX_QTY}개 · 단지 배송 가능`
                    : `최대 ${CONFIG.MAX_QTY}개 · 픽업만`}
                </b>
              </div>
            </div>
          </div>

          <div className="mt-3.5">
            <span className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink">
              수령 방식 <span className="font-extrabold text-terra">*</span>
            </span>
            <div className="mt-0.5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="수령 방식">
              <label
                className={`relative block cursor-pointer rounded-xl border px-3 py-2.5 transition-all has-[input:focus-visible]:outline-[2.5px] has-[input:focus-visible]:outline-terra has-[input:focus-visible]:outline-offset-2 ${
                  receive === 'pickup'
                    ? 'border-forest bg-forest-soft shadow-[inset_0_0_0_1px_#1F4D3A]'
                    : 'border-line-2 bg-[#FFFDFA]'
                }`}
              >
                <input
                  type="radio"
                  name="receive"
                  value="pickup"
                  checked={receive === 'pickup'}
                  onChange={() => handleReceiveChange('pickup')}
                  className="sr-only"
                />
                <span
                  className={`block text-[13.5px] font-extrabold tracking-[-0.02em] ${
                    receive === 'pickup' ? 'text-forest' : 'text-ink'
                  }`}
                >
                  매장 픽업
                </span>
                <small className="mt-0.5 block text-[11.5px] font-semibold text-muted">
                  무료 · {product.pickup.place}
                </small>
              </label>

              <label
                title={product.delivery ? '' : '이 상품은 매장 픽업만 가능합니다'}
                className={`relative block rounded-xl border px-3 py-2.5 transition-all has-[input:focus-visible]:outline-[2.5px] has-[input:focus-visible]:outline-terra has-[input:focus-visible]:outline-offset-2 ${
                  !product.delivery
                    ? 'cursor-not-allowed border-line-2 bg-[#FFFDFA] opacity-45'
                    : receive === 'delivery'
                      ? 'cursor-pointer border-forest bg-forest-soft shadow-[inset_0_0_0_1px_#1F4D3A]'
                      : 'cursor-pointer border-line-2 bg-[#FFFDFA]'
                }`}
              >
                <input
                  type="radio"
                  name="receive"
                  value="delivery"
                  disabled={!product.delivery}
                  checked={receive === 'delivery'}
                  onChange={() => handleReceiveChange('delivery')}
                  className="sr-only"
                />
                <span
                  className={`block text-[13.5px] font-extrabold tracking-[-0.02em] ${
                    receive === 'delivery' ? 'text-forest' : 'text-ink'
                  }`}
                >
                  단지 배송
                </span>
                <small className="mt-0.5 block text-[11.5px] font-semibold text-muted">
                  +{CONFIG.DELIVERY_FEE.toLocaleString('ko-KR')}원 · 5개 동
                </small>
              </label>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11.5px] leading-[1.5] text-muted">
                픽업: <b className="text-ink-2">{product.pickup.place}</b> · {product.pickup.time}
              </p>
              {!isDelivery && (
                <button
                  type="button"
                  onClick={() => setShowPickupMap((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-forest underline decoration-line-2 underline-offset-3 hover:text-terra-2 cursor-pointer"
                >
                  <PinIcon className="h-3 w-3" />
                  {showPickupMap ? '지도 접기' : '픽업 위치 지도 보기'}
                </button>
              )}
            </div>

            {!isDelivery && showPickupMap && (() => {
              const primaryHub = getPickupHubForProduct(product.id);
              const inspectedHub: PickupHub =
                PICKUP_HUBS.find((h) => h.id === inspectedHubId) ?? primaryHub;
              const isCurrentProductHub = inspectedHub.id === primaryHub.id;

              return (
                <div className="mt-2.5">
                  <SejongPickupMap
                    compact
                    primaryHubId={primaryHub.id}
                    selectedHubId={inspectedHub.id}
                    onSelectHub={(hub) => setInspectedHubId(hub.id)}
                  />
                  <div className="mt-2 rounded-xl border border-line bg-cream px-3 py-2.5 text-[11.5px] leading-[1.5]">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <b className="text-[12.5px] font-extrabold text-ink">
                        {inspectedHub.dong} · {inspectedHub.name}
                      </b>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isCurrentProductHub
                            ? 'bg-terra-soft text-terra-2'
                            : 'bg-cream-2 text-ink-2'
                        }`}
                      >
                        {isCurrentProductHub ? '이 상품 픽업 지점' : '다른 동 거점'}
                      </span>
                    </div>
                    <p className="mt-1 text-ink-2">{inspectedHub.addressHint}</p>
                    <p className="mt-0.5 text-muted">
                      {inspectedHub.landmark} · {inspectedHub.parkingNote}
                    </p>
                    {!isCurrentProductHub && (
                      <button
                        type="button"
                        onClick={() => setInspectedHubId(primaryHub.id)}
                        className="mt-1.5 text-[11px] font-bold text-terra-2 underline underline-offset-2 cursor-pointer"
                      >
                        현재 상품 픽업 지점({primaryHub.shortName})으로 돌아가기
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {isDelivery && (
            <div className="mt-3.5">
              <label
                htmlFor="join-addr"
                className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
              >
                배송지 (단지·동·호수) <span className="font-extrabold text-terra">*</span>
              </label>
              <input
                ref={addrRef}
                id="join-addr"
                type="text"
                value={addr}
                onChange={(e) => {
                  setAddr(e.target.value);
                  setErrors((prev) => ({ ...prev, addr: undefined }));
                }}
                placeholder="예: 호려울마을 7단지 101동 1203호"
                autoComplete="street-address"
                className={`${inputBaseClass} ${
                  errors.addr ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
                }`}
              />
              {errors.addr && (
                <p className="mt-1.5 text-[11.5px] font-bold text-danger">{errors.addr}</p>
              )}
            </div>
          )}

          <div className="grid min-[520px]:grid-cols-2 min-[520px]:gap-x-3">
            <div className="mt-3.5">
              <label
                htmlFor="join-name"
                className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
              >
                성함 <span className="font-extrabold text-terra">*</span>
              </label>
              <input
                ref={nameRef}
                id="join-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: false }));
                }}
                placeholder="홍길동"
                autoComplete="name"
                maxLength={20}
                className={`${inputBaseClass} ${
                  errors.name ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
                }`}
              />
              {errors.name && (
                <p className="mt-1.5 text-[11.5px] font-bold text-danger">
                  성함을 2자 이상 입력해 주세요.
                </p>
              )}
            </div>

            <div className="mt-3.5">
              <label
                htmlFor="join-phone"
                className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
              >
                연락처 <span className="font-extrabold text-terra">*</span>
              </label>
              <input
                ref={phoneRef}
                id="join-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(formatPhone(e.target.value));
                  setErrors((prev) => ({ ...prev, phone: false }));
                }}
                placeholder="010-0000-0000"
                autoComplete="tel"
                inputMode="tel"
                maxLength={13}
                className={`${inputBaseClass} ${
                  errors.phone ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
                }`}
              />
              {errors.phone && (
                <p className="mt-1.5 text-[11.5px] font-bold text-danger">
                  연락처를 정확히 입력해 주세요.
                </p>
              )}
            </div>
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="join-dong"
              className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
            >
              거주 동네 <span className="font-extrabold text-terra">*</span>
            </label>
            <div className="relative">
              <select
                ref={dongRef}
                id="join-dong"
                value={dong}
                onChange={(e) => handleDongChange(e.target.value)}
                className={`${inputBaseClass} appearance-none pr-9 cursor-pointer ${
                  errors.dong ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
                }`}
              >
                <option value="">동네를 선택해 주세요</option>
                {SEJONG_DONG_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.items.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value="기타">기타</option>
              </select>
              <svg
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
            {errors.dong && (
              <p className="mt-1.5 text-[11.5px] font-bold text-danger">
                거주 동네를 선택해 주세요.
              </p>
            )}
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="join-memo"
              className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
            >
              요청사항 <span className="font-semibold text-muted">(선택)</span>
            </label>
            <textarea
              id="join-memo"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="예: 픽업 시간 늦게 도착할 것 같아요 / 포장은 따로 부탁드려요"
              maxLength={200}
              className="min-h-[74px] w-full resize-y rounded-xl border border-line-2 bg-[#FFFDFA] px-3.5 py-2.5 text-[14.5px] leading-[1.55] text-ink placeholder:text-[#B0A599] focus:border-forest-2 focus:bg-white focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none"
            />
          </div>

          <div className="mt-3.5 rounded-[14px] bg-cream px-3.5 py-3" aria-live="polite">
            <div className="flex items-center justify-between gap-2.5 py-0.5 text-[12.5px] text-ink-2 tabular-nums">
              <span>상품 금액</span>
              <b className="font-bold text-ink">{won(goodsTotal)}</b>
            </div>
            {shippingFee > 0 && (
              <div className="flex items-center justify-between gap-2.5 py-0.5 text-[12.5px] text-ink-2 tabular-nums">
                <span>단지 배송비</span>
                <b className="font-bold text-ink">{won(shippingFee)}</b>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between gap-2.5 border-t border-dashed border-line-2 pt-2.5 tabular-nums">
              <span className="text-[13px] font-extrabold tracking-[-0.02em] text-ink">
                총 결제 예정 금액
              </span>
              <b className="text-[20px] font-extrabold tracking-[-0.04em] text-terra-2">
                {won(grandTotal)}
              </b>
            </div>
            <p className="mt-2 text-[11px] leading-[1.5] text-muted">
              결제는 공구 성사 후 수령할 때 현장에서 합니다. 지금은 카드 정보를 받지 않아요.
            </p>
          </div>

          <label
            className={`mt-3.5 flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.5] ${
              errors.consent ? 'text-danger' : 'text-ink-2'
            }`}
          >
            <input
              ref={consentRef}
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setErrors((prev) => ({ ...prev, consent: false }));
              }}
              className={`relative mt-0.5 h-5 w-5 flex-none appearance-none rounded-[6px] border-[1.5px] bg-white transition-colors checked:border-forest checked:bg-forest checked:after:absolute checked:after:top-[3px] checked:after:left-[4px] checked:after:h-[6px] checked:after:w-[10px] checked:after:-rotate-45 checked:after:border-b-2 checked:after:border-l-2 checked:after:border-white checked:after:content-[''] ${
                errors.consent ? 'border-danger' : 'border-line-2'
              }`}
            />
            <span>
              개인정보 수집·이용에 동의합니다. <span className="font-extrabold text-terra">(필수)</span>
            </span>
          </label>

          <details className="mt-2 text-[11.5px] text-muted">
            <summary className="inline-block cursor-pointer font-semibold text-ink-2 underline decoration-line-2 underline-offset-3">
              수집 항목과 이용 목적 보기
            </summary>
            <p className="mt-2 rounded-[10px] bg-cream px-3 py-2 leading-[1.6]">
              수집 항목: 성함, 연락처, 거주 동네, (단지 배송 선택 시) 배송지, 요청사항
              <br />
              이용 목적: 공구 참여 확인, 마감·픽업 안내 문자 발송
              <br />
              보유 기간: 공구 종료 후 30일 (이후 파기)
              <br />
              동의를 거부하실 수 있으나, 이 경우 참여 신청이 어렵습니다.
            </p>
          </details>

          {formError && (
            <div
              role="alert"
              className="mt-3.5 rounded-[11px] border border-[#F3C8BE] bg-[#FDECE8] px-3 py-2.5 text-[12.5px] leading-[1.55] text-[#9B3524]"
            >
              {formError}
            </div>
          )}

          <div className="sticky bottom-0 mt-1.5 bg-white pt-3 shadow-[0_-14px_22px_-20px_rgba(35,32,28,0.55)]">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-[50px] w-full items-center justify-center rounded-[13px] bg-terra text-[15px] font-bold tracking-[-0.02em] text-white shadow-terra transition-[background,transform] hover:bg-terra-2 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
            >
              {submitting ? '보내는 중…' : '참여 신청하기'}
            </button>
            <p className="mt-2.5 text-center text-[11px] leading-[1.5] text-muted">
              신청 후 마감·픽업 안내를 문자로 보내드려요.
            </p>
          </div>
        </form>
      ) : (
        <div className="px-5 pt-6.5 pb-6 text-center sm:px-6">
          <div className="mx-auto grid h-[62px] w-[62px] place-items-center rounded-full bg-forest-soft text-forest">
            <CheckIcon className="h-7.5 w-7.5" />
          </div>
          <h3 className="mt-4 text-[20px] font-extrabold tracking-[-0.04em] text-ink">
            참여 신청이 접수됐어요
          </h3>
          <p className="mt-2 text-[13px] leading-[1.65] text-ink-2">
            마감일에 목표 인원이 모이면
            <br />
            문자로 픽업 안내를 보내드릴게요.
          </p>
          <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-dashed border-line-2 bg-cream px-3.5 py-1.5 text-[12.5px] text-ink-2">
            접수번호 <b className="text-[13px] tracking-[0.04em] text-ink">{success.receipt}</b>
          </div>

          <div className="mt-4 grid gap-1.5 rounded-[14px] bg-cream px-3.5 py-3 text-left text-[12.5px] text-ink-2">
            {success.recap.map(([label, val]) => (
              <div key={label} className="flex justify-between gap-3">
                <span>{label}</span>
                <b className="text-right font-bold text-ink">{val}</b>
              </div>
            ))}
          </div>

          {(success.result.unconfirmed || success.result.demo) && (
            <p className="mt-2.5 rounded-[10px] border border-[#F3C8BE] bg-[#FDECE8] px-3 py-2 text-left text-[11.5px] leading-[1.55] text-[#9B3524]">
              {success.result.demo
                ? '지금은 데모 모드예요. 접수 화면만 보여드렸고 실제로 전송되지는 않았습니다.'
                : `전송은 했지만 서버 응답을 확인하지 못했어요. 안내 문자를 받지 못하시면 ${CONFIG.PHONE} 로 연락 주세요.`}
            </p>
          )}

          <div className="mt-3.5 rounded-2xl border border-line bg-cream px-3.5 py-3 text-left">
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-xl ${
                  notificationPermission === 'granted'
                    ? 'bg-forest-soft text-forest'
                    : 'bg-terra-soft text-terra-2'
                }`}
                aria-hidden="true"
              >
                <BellIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <b className="block text-[12.5px] font-extrabold text-ink">
                  {notificationPermission === 'granted'
                    ? '데스크탑 알림이 켜져 있어요'
                    : '공구 성사·픽업 준비 알림 받기'}
                </b>
                <p className="mt-0.5 text-[11px] leading-[1.45] text-ink-2">
                  {notificationPermission === 'granted'
                    ? '공구가 성사되거나 픽업이 준비되면 바로 알려드릴게요.'
                    : notificationPermission === 'denied'
                      ? '브라우저 알림이 차단되어 있어요. 상단 알림 버튼에서 상태를 확인할 수 있어요.'
                      : '브라우저 알림을 켜두면 공구 성사 및 픽업 준비 시 바로 알림을 받을 수 있어요.'}
                </p>
                {notificationPermission === 'default' && (
                  <button
                    type="button"
                    onClick={onRequestNotificationPermission}
                    className="mt-2 inline-flex h-8.5 items-center justify-center rounded-lg bg-forest px-3 text-[12px] font-bold text-white transition-colors hover:bg-[#173F2F] cursor-pointer"
                  >
                    데스크탑 알림 허용하기
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11.5px] leading-[1.6] text-muted">
            공구가 성사되지 않으면 결제 없이 자동으로 마감돼요.
            <br />
            문의: <span>{CONFIG.PHONE}</span>
          </p>

          <button
            ref={doneBtnRef}
            type="button"
            onClick={onClose}
            className="mt-4.5 inline-flex h-[48px] w-full items-center justify-center rounded-xl bg-forest text-[14.5px] font-bold tracking-[-0.02em] text-white shadow-forest transition-colors hover:bg-[#173F2F] cursor-pointer"
          >
            확인
          </button>
        </div>
      )}
    </ModalShell>
  );
}
