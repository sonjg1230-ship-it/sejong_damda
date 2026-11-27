import { CONFIG, type AdTone, type PartnerAd } from '../data/config';
import { AdCategoryIcon, InfoIcon } from './Icons';

interface PartnerAdsSectionProps {
  onOpenAd: (ad: PartnerAd) => void;
  onOpenPartner: (type?: string) => void;
}

const TONE_MAP: Record<
  AdTone,
  { visualBg: string; tagColor: string; icoColor: string }
> = {
  rose: {
    visualBg: 'bg-gradient-to-br from-[#FCE9EE] to-[#F2D0DC]',
    tagColor: 'text-[#8C2F4C]',
    icoColor: 'text-[#8C2F4C]',
  },
  amber: {
    visualBg: 'bg-gradient-to-br from-[#FCF1DC] to-[#F2DDB4]',
    tagColor: 'text-[#8A5A12]',
    icoColor: 'text-[#8A5A12]',
  },
  forest: {
    visualBg: 'bg-gradient-to-br from-[#E9F1EB] to-[#CFE2D6]',
    tagColor: 'text-[#1F5B41]',
    icoColor: 'text-[#1F5B41]',
  },
  sky: {
    visualBg: 'bg-gradient-to-br from-[#EAF1F8] to-[#CEDFEE]',
    tagColor: 'text-[#1F4A6B]',
    icoColor: 'text-[#1F4A6B]',
  },
};

export function PartnerAdsSection({ onOpenAd, onOpenPartner }: PartnerAdsSectionProps) {
  const ads = CONFIG.PARTNER_ADS;

  return (
    <section
      id="ads"
      aria-labelledby="ads-title"
      className="scroll-mt-[76px] pt-12.5 pb-2.5"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="mb-4.5 flex flex-wrap items-start justify-between gap-x-4.5 gap-y-2.5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-extrabold tracking-[0.02em] text-ink-2">
              <b className="text-terra-2">AD</b> · 제휴 · 샘플
            </span>
            <h2
              id="ads-title"
              className="mt-2.5 text-[clamp(21px,3.4vw,27px)] font-extrabold leading-[1.25] tracking-[-0.04em] text-ink"
            >
              세종담다 제휴 · 우리 동네 혜택{' '}
              <span className="ml-1.5 inline-grid h-6.5 min-w-[30px] place-items-center rounded-full bg-forest px-2.5 align-[3px] text-[13px] tracking-normal text-white tabular-nums">
                {ads.length}
              </span>
            </h2>
            <p className="mt-1 max-w-[56ch] text-[13px] leading-[1.6] text-muted">
              보람·나성·아름·도담동 제휴업체가 세종담다 회원에게만 준비한 혜택이에요. 쿠폰 번호를 매장에 보여 주세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPartner('동네 배너·카드 광고')}
            className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-[11px] border border-line-2 bg-transparent px-3.5 py-2 text-[13.5px] font-bold tracking-[-0.02em] text-ink transition-colors hover:bg-cream-2 cursor-pointer"
          >
            우리 가게도 광고하기
          </button>
        </div>

        <div className="mt-4.5 grid gap-4 sm:grid-cols-2 sm:gap-4.5 min-[1120px]:grid-cols-4 min-[1120px]:gap-3.5">
          {ads.map((ad) => {
            const tone = TONE_MAP[ad.tone];
            return (
              <article
                key={ad.id}
                className="flex flex-col overflow-hidden rounded-[22px] border border-line bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-line-2 hover:shadow-card-hover"
              >
                <div
                  className={`relative flex min-h-[116px] flex-col justify-between px-3.5 pt-3 pb-2.5 ${tone.visualBg}`}
                >
                  <span className="self-start rounded-full bg-ink/82 px-2.5 py-1 text-[10px] font-extrabold tracking-[0.03em] text-white">
                    AD · 제휴
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-white/82 px-2 py-0.5 text-[9.5px] font-extrabold tracking-[-0.01em] text-ink-2">
                    샘플
                  </span>
                  <span
                    className={`absolute top-10.5 right-3 grid h-10.5 w-10.5 place-items-center rounded-[13px] bg-white/72 ${tone.icoColor}`}
                    aria-hidden="true"
                  >
                    <AdCategoryIcon icon={ad.icon} />
                  </span>
                  <span className={`text-[11.5px] font-extrabold tracking-[-0.01em] ${tone.tagColor}`}>
                    {ad.dong} · {ad.cat}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-3.5 pt-3">
                  <h3 className="text-[15.5px] font-extrabold leading-[1.32] tracking-[-0.035em] text-ink">
                    {ad.brand}
                  </h3>
                  <p className="mt-1 text-[12px] leading-[1.5] text-muted sm:min-h-[3em]">{ad.desc}</p>

                  <div className="mt-2.5 rounded-xl border border-dashed border-[#F0C7A6] bg-[#FFF5EC] px-2.5 py-2.5">
                    <span className="block text-[10px] font-extrabold tracking-[0.04em] text-terra-2">
                      회원 혜택
                    </span>
                    <b className="mt-0.5 block text-[13px] font-extrabold leading-[1.45] tracking-[-0.035em] text-[#7A3A12]">
                      {ad.benefit}
                    </b>
                    <span className="mt-0.5 block text-[10.5px] leading-[1.4] text-[#95705A]">
                      {ad.benefitSub}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold text-muted">
                    <span>쿠폰</span>
                    <b className="whitespace-nowrap rounded-md border border-line bg-cream px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.02em] text-ink-2">
                      {ad.coupon}
                    </b>
                  </div>

                  <div className="mt-auto flex flex-col gap-[7px] pt-3">
                    <button
                      type="button"
                      onClick={() => onOpenAd(ad)}
                      className="inline-flex min-h-[40px] w-full items-center justify-center whitespace-nowrap rounded-[11px] bg-forest px-2.5 py-2 text-[12.5px] font-bold tracking-[-0.02em] text-white shadow-forest transition-[background,transform] hover:bg-[#173F2F] active:translate-y-px cursor-pointer"
                    >
                      혜택 쿠폰 받기
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAd(ad)}
                      className="inline-flex min-h-[40px] w-full items-center justify-center whitespace-nowrap rounded-[11px] border border-line-2 bg-transparent px-2.5 py-2 text-[12.5px] font-bold tracking-[-0.02em] text-ink transition-colors hover:bg-cream-2 cursor-pointer"
                    >
                      제휴 상세 보기
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-3.5 flex items-start gap-2 text-[11.5px] leading-[1.6] text-muted">
          <InfoIcon className="mt-0.5 h-[15px] w-[15px] flex-none text-terra-2" />
          <span>
            지금 보이는 4곳은 화면 확인용 <b className="text-ink-2">[샘플]</b> 광고입니다. 실제 업체·혜택·쿠폰은 협의 후 게시되고, 광고비는 노출 기간과 동네에 따라 정해집니다.
          </span>
        </p>
      </div>
    </section>
  );
}
