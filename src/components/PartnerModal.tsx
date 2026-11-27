import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CONFIG, PARTNER_CATEGORIES, PARTNER_INQUIRY_TYPES } from '../data/config';
import { formatPhone, PHONE_RE, postToSheet, receiptNo, type SheetResult } from '../utils/helpers';
import { CheckIcon } from './Icons';
import { ModalShell } from './ModalShell';

interface PartnerModalProps {
  open: boolean;
  initialType: string;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

interface PartnerErrors {
  shop?: boolean;
  name?: boolean;
  phone?: boolean;
  type?: boolean;
  memo?: boolean;
  consent?: boolean;
}

interface PartnerSuccessState {
  receipt: string;
  result: SheetResult;
}

export function PartnerModal({ open, initialType, onClose, onShowToast }: PartnerModalProps) {
  const [shop, setShop] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [type, setType] = useState<string>('');
  const [cat, setCat] = useState<string>(PARTNER_CATEGORIES[0]);
  const [memo, setMemo] = useState<string>('');
  const [consent, setConsent] = useState<boolean>(false);
  const [errors, setErrors] = useState<PartnerErrors>({});
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<PartnerSuccessState | null>(null);

  const shopRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);
  const memoRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const doneBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setShop('');
    setName('');
    setPhone('');
    setType(initialType || '');
    setCat(PARTNER_CATEGORIES[0]);
    setMemo('');
    setConsent(false);
    setErrors({});
    setFormError('');
    setSubmitting(false);
    setSuccess(null);
  }, [open, initialType]);

  useEffect(() => {
    if (success) {
      const t = window.setTimeout(() => {
        doneBtnRef.current?.focus({ preventScroll: true });
      }, 40);
      return () => window.clearTimeout(t);
    }
  }, [success]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: PartnerErrors = {};
    let firstBadEl: HTMLElement | null = null;

    if (shop.trim().length < 2) {
      nextErrors.shop = true;
      if (!firstBadEl) firstBadEl = shopRef.current;
    }
    if (name.trim().length < 2) {
      nextErrors.name = true;
      if (!firstBadEl) firstBadEl = nameRef.current;
    }
    if (!PHONE_RE.test(phone.trim())) {
      nextErrors.phone = true;
      if (!firstBadEl) firstBadEl = phoneRef.current;
    }
    if (!type) {
      nextErrors.type = true;
      if (!firstBadEl) firstBadEl = typeRef.current;
    }
    if (memo.trim().length < 10) {
      nextErrors.memo = true;
      if (!firstBadEl) firstBadEl = memoRef.current;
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

    const rNo = receiptNo('PT');
    const payload: Record<string, string> = {
      siteName: CONFIG.PARTNER_SITE_NAME,
      page: '제휴문의',
      접수번호: rNo,
      업체명: shop.trim(),
      성함: name.trim(),
      연락처: phone.trim(),
      문의유형: type,
      업종: cat,
      문의내용: memo.trim(),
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
      window.setTimeout(() => onShowToast('문의를 보내지 못했어요. 잠시 후 다시 시도해 주세요.'), 60);
      return;
    }

    setSuccess({ receipt: rNo, result: res });
    if (res.demo) {
      onShowToast('데모 모드: 실제 전송 없이 화면만 확인했어요');
    }
  };

  const inputBaseClass =
    'h-[46px] w-full rounded-xl border bg-[#FFFDFA] px-3.5 text-[14.5px] text-ink placeholder:text-[#B0A599] focus:border-forest-2 focus:bg-white focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none transition-[border-color,box-shadow]';

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      kicker={success ? '접수 완료' : '입점 · 제휴 광고'}
      title={success ? '입점 · 제휴 광고 문의' : '우리 가게를 세종담다에 소개해 주세요'}
      titleId="partner-title-m"
      descId="partner-desc-m"
      scrollKey={success ? `done-${success.receipt}` : `form-${initialType}`}
    >
      {!success ? (
        <form onSubmit={handleSubmit} noValidate className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
          <p className="sr-only" id="partner-desc-m">
            업체 정보와 문의 내용을 남겨 주시면 1~2일 안에 연락드려요.
          </p>

          <div className="grid min-[520px]:grid-cols-2 min-[520px]:gap-x-3">
            <div className="mt-3.5">
              <label
                htmlFor="p-shop"
                className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
              >
                업체명 <span className="font-extrabold text-terra">*</span>
              </label>
              <input
                ref={shopRef}
                id="p-shop"
                type="text"
                value={shop}
                onChange={(e) => {
                  setShop(e.target.value);
                  setErrors((prev) => ({ ...prev, shop: false }));
                }}
                placeholder="예: 보람떡방"
                maxLength={40}
                className={`${inputBaseClass} ${
                  errors.shop ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
                }`}
              />
              {errors.shop && (
                <p className="mt-1.5 text-[11.5px] font-bold text-danger">업체명을 입력해 주세요.</p>
              )}
            </div>

            <div className="mt-3.5">
              <label
                htmlFor="p-name"
                className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
              >
                담당자 성함 <span className="font-extrabold text-terra">*</span>
              </label>
              <input
                ref={nameRef}
                id="p-name"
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
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="p-phone"
              className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
            >
              연락처 <span className="font-extrabold text-terra">*</span>
            </label>
            <input
              ref={phoneRef}
              id="p-phone"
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

          <div className="mt-3.5">
            <label
              htmlFor="p-type"
              className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
            >
              문의 유형 <span className="font-extrabold text-terra">*</span>
            </label>
            <div className="relative">
              <select
                ref={typeRef}
                id="p-type"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setErrors((prev) => ({ ...prev, type: false }));
                }}
                className={`${inputBaseClass} appearance-none pr-9 cursor-pointer ${
                  errors.type ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
                }`}
              >
                <option value="">문의 유형을 선택해 주세요</option>
                {PARTNER_INQUIRY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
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
            {errors.type && (
              <p className="mt-1.5 text-[11.5px] font-bold text-danger">문의 유형을 선택해 주세요.</p>
            )}
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="p-cat"
              className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
            >
              업종
            </label>
            <div className="relative">
              <select
                id="p-cat"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                className={`${inputBaseClass} appearance-none border-line-2 pr-9 cursor-pointer`}
              >
                {PARTNER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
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
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="p-memo"
              className="mb-1.5 flex items-center gap-1 text-[12.5px] font-extrabold tracking-[-0.01em] text-ink"
            >
              문의 내용 <span className="font-extrabold text-terra">*</span>
            </label>
            <textarea
              ref={memoRef}
              id="p-memo"
              value={memo}
              onChange={(e) => {
                setMemo(e.target.value);
                setErrors((prev) => ({ ...prev, memo: false }));
              }}
              placeholder="예: 주 1회 떡 공구를 열고 싶어요. 픽업은 가게 앞에서 가능합니다."
              maxLength={400}
              className={`min-h-[74px] w-full resize-y rounded-xl border bg-[#FFFDFA] px-3.5 py-2.5 text-[14.5px] leading-[1.55] text-ink placeholder:text-[#B0A599] focus:border-forest-2 focus:bg-white focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none ${
                errors.memo ? 'border-danger bg-[#FFF8F6]' : 'border-line-2'
              }`}
            />
            {errors.memo && (
              <p className="mt-1.5 text-[11.5px] font-bold text-danger">
                문의 내용을 10자 이상 적어 주세요.
              </p>
            )}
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
              수집 항목: 업체명, 담당자 성함, 연락처, 업종, 문의 내용
              <br />
              이용 목적: 입점·광고 상담 회신
              <br />
              보유 기간: 상담 종료 후 90일 (이후 파기)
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
              className="inline-flex h-[50px] w-full items-center justify-center rounded-[13px] bg-forest text-[15px] font-bold tracking-[-0.02em] text-white shadow-forest transition-[background,transform] hover:bg-[#173F2F] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
            >
              {submitting ? '보내는 중…' : '문의 남기기'}
            </button>
            <p className="mt-2.5 text-center text-[11px] leading-[1.5] text-muted">
              영업일 기준 1~2일 안에 연락드려요.
            </p>
          </div>
        </form>
      ) : (
        <div className="px-5 pt-6.5 pb-6 text-center sm:px-6">
          <div className="mx-auto grid h-[62px] w-[62px] place-items-center rounded-full bg-forest-soft text-forest">
            <CheckIcon className="h-7.5 w-7.5" />
          </div>
          <h3 className="mt-4 text-[20px] font-extrabold tracking-[-0.04em] text-ink">
            문의가 접수됐어요
          </h3>
          <p className="mt-2 text-[13px] leading-[1.65] text-ink-2">
            남겨 주신 연락처로
            <br />
            영업일 기준 1~2일 안에 연락드릴게요.
          </p>
          <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-dashed border-line-2 bg-cream px-3.5 py-1.5 text-[12.5px] text-ink-2">
            접수번호 <b className="text-[13px] tracking-[0.04em] text-ink">{success.receipt}</b>
          </div>

          {(success.result.unconfirmed || success.result.demo) && (
            <p className="mt-2.5 rounded-[10px] border border-[#F3C8BE] bg-[#FDECE8] px-3 py-2 text-left text-[11.5px] leading-[1.55] text-[#9B3524]">
              {success.result.demo
                ? '지금은 데모 모드예요. 접수 화면만 보여드렸고 실제로 전송되지는 않았습니다.'
                : `전송은 했지만 서버 응답을 확인하지 못했어요. 연락을 못 받으시면 ${CONFIG.PHONE} 로 연락 주세요.`}
            </p>
          )}

          <p className="mt-3 text-[11.5px] leading-[1.6] text-muted">
            바로 상담이 필요하시면 <span>{CONFIG.PHONE}</span>으로 연락 주세요.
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
