import type { AdTone, PartnerAd } from '../data/config';
import { copyText } from '../utils/helpers';
import { AdCategoryIcon, InfoIcon } from './Icons';
import { ModalShell } from './ModalShell';

interface AdCouponModalProps {
  ad: PartnerAd | null;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  onOpenPartnerFromAd: () => void;
}

const HERO_TONE_CLASS: Record<AdTone, { bg: string; iconColor: string }> = {
  rose: { bg: 'bg-[#FCE9EE]', iconColor: 'text-[#8C2F4C]' },
  amber: { bg: 'bg-[#FCF1DC]', iconColor: 'text-[#8A5A12]' },
  forest: { bg: 'bg-[#E9F1EB]', iconColor: 'text-[#1F5B41]' },
  sky: { bg: 'bg-[#EAF1F8]', iconColor: 'text-[#1F4A6B]' },
};

export function AdCouponModal({
  ad,
  onClose,
  onShowToast,
  onOpenPartnerFromAd,
}: AdCouponModalProps) {
  if (!ad) return null;

  const toneStyle = HERO_TONE_CLASS[ad.tone];

  const handleCopy = async () => {
    const ok = await copyText(ad.coupon);
    onShowToast(
      ok
        ? `쿠폰 번호 ${ad.coupon} 를 복사했어요`
        : '쿠폰 번호를 길게 눌러 복사해 주세요',
    );
  };

  return (
    <ModalShell
      open={Boolean(ad)}
      onClose={onClose}
      kicker="AD · 제휴 혜택 · 샘플"
      title={ad.brand}
      titleId="ad-title"
      descId="ad-desc-m"
      scrollKey={ad.id}
    >
      <div className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
        <div className={`flex items-center gap-3.5 rounded-2xl p-3.5 ${toneStyle.bg}`}>
          <span
            className={`grid h-11.5 w-11.5 flex-none place-items-center rounded-[14px] bg-white/75 ${toneStyle.iconColor}`}
            aria-hidden="true"
          >
            <AdCategoryIcon icon={ad.icon} className="h-6 w-6" />
          </span>
          <div>
            <span className="text-[11px] font-extrabold tracking-[-0.01em] text-ink-2">
              {ad.dong} · {ad.cat}
            </span>
            <p className="mt-0.5 text-[14px] font-extrabold leading-[1.42] tracking-[-0.035em] text-ink">
              {ad.benefit}
            </p>
          </div>
        </div>

        <div className="mt-3.5 rounded-2xl border-[1.5px] border-dashed border-line-2 bg-[#FDFBF7] px-3.5 pt-3 pb-3.5">
          <div className="flex items-baseline justify-between gap-2.5 text-[11px] font-extrabold text-muted">
            <span>세종담다 회원 쿠폰</span>
            <span>{ad.valid}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2.5">
            <b className="font-mono text-[19px] font-extrabold tracking-[0.05em] text-forest">
              {ad.coupon}
            </b>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-[10px] border border-line-2 bg-transparent px-3.5 py-2 text-[12.5px] font-bold tracking-[-0.02em] text-ink transition-colors hover:bg-cream-2 cursor-pointer"
            >
              쿠폰 번호 복사
            </button>
          </div>
          <p className="mt-2 text-[11.5px] leading-[1.55] text-ink-2">
            매장에서 이 번호를 보여 주시면 혜택이 적용됩니다. 복사가 안 되면 번호를 길게 눌러 직접 복사해 주세요.
          </p>
        </div>

        <dl className="mt-3.5 grid gap-2 text-[12.5px]">
          <div className="grid grid-cols-[58px_1fr] items-start gap-2.5">
            <dt className="pt-px text-[11.5px] font-extrabold text-muted">방문 안내</dt>
            <dd className="m-0 leading-[1.5] text-ink">{ad.place}</dd>
          </div>
          <div className="grid grid-cols-[58px_1fr] items-start gap-2.5">
            <dt className="pt-px text-[11.5px] font-extrabold text-muted">영업시간</dt>
            <dd className="m-0 leading-[1.5] text-ink">{ad.hours}</dd>
          </div>
          <div className="grid grid-cols-[58px_1fr] items-start gap-2.5">
            <dt className="pt-px text-[11.5px] font-extrabold text-muted">이용 조건</dt>
            <dd className="m-0 leading-[1.5] text-ink">{ad.terms}</dd>
          </div>
        </dl>

        <p
          id="ad-desc-m"
          className="mt-3.5 flex gap-2 rounded-[11px] bg-forest-soft px-3 py-2.5 text-[11px] leading-[1.55] text-[#1C4A37]"
        >
          <InfoIcon className="mt-0.5 h-3.5 w-3.5 flex-none" />
          <span>샘플 광고입니다. 실제 쿠폰·혜택·주소는 업체와 협의한 뒤 게시됩니다.</span>
        </p>

        <div className="mt-3.5">
          <button
            type="button"
            onClick={onOpenPartnerFromAd}
            className="inline-flex h-[48px] w-full items-center justify-center rounded-xl bg-terra text-[14px] font-bold tracking-[-0.02em] text-white shadow-terra transition-[background,transform] hover:bg-terra-2 active:translate-y-px cursor-pointer"
          >
            우리 가게도 이 자리에 광고 올리기
          </button>
          <p className="mt-2 text-center text-[10.5px] leading-[1.5] text-muted">
            광고 문의를 남겨 주시면 노출 위치·기간·비용을 안내드려요.
          </p>
        </div>
      </div>
    </ModalShell>
  );
}
