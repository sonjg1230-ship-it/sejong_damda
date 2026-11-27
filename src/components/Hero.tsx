import { useEffect, useState } from 'react';
import { CONFIG, PRODUCTS } from '../data/config';

interface HeroProps {
  onOpenPartner: (type?: string) => void;
}

export function Hero({ onOpenPartner }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const totalPeople = PRODUCTS.reduce((sum, p) => sum + p.people, 0);
  const vendorCount = new Set(PRODUCTS.map((p) => p.vendor)).size;
  const adsCount = CONFIG.PARTNER_ADS.length;

  useEffect(() => {
    if (paused || PRODUCTS.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PRODUCTS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeProduct = PRODUCTS[activeIndex] ?? PRODUCTS[0];
  const nextProduct = PRODUCTS[(activeIndex + 1) % PRODUCTS.length] ?? PRODUCTS[0];
  const remaining = Math.max(0, activeProduct.target - activeProduct.people);

  return (
    <section className="pt-6.5 pb-2 min-[980px]:pt-13 min-[980px]:pb-6.5">
      <div className="mx-auto grid w-full max-w-[1180px] gap-6.5 px-5 md:px-8 min-[980px]:grid-cols-[1.02fr_0.98fr] min-[980px]:items-center min-[980px]:gap-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-ink-2 shadow-card">
            <i
              className="h-[7px] w-[7px] rounded-full bg-terra shadow-[0_0_0_4px_rgba(217,107,39,0.15)]"
              aria-hidden="true"
            />
            <span>11월 마지막 주 · 세종 6개 동</span>
          </span>

          <h1 className="mt-4.5 text-[clamp(31px,6.4vw,54px)] font-extrabold leading-[1.16] tracking-[-0.045em] text-ink">
            우리 동네에서
            <br />
            <span className="relative z-1 inline-block text-forest">
              같이 사면
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-0.5 -right-0.5 bottom-[6%] -z-1 h-[38%] -rotate-[0.6deg] rounded bg-gradient-to-r from-[#E8A33D]/50 to-[#D96B27]/35"
              />
            </span>{' '}
            더 싸니까
          </h1>

          <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.7] text-ink-2">
            세종의 특산물·떡·빵·공예를 이웃과 함께 사는 공동구매. 목표 인원이 모이면 공구가 성사되고, 집 가까운 곳에서 바로 받아요.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href="#offers"
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-forest px-5 py-3 text-[15px] font-bold tracking-[-0.02em] text-white shadow-forest transition-[background,transform] hover:bg-[#173F2F] active:translate-y-px"
            >
              진행 중인 공구 보기
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12l7 7 7-7" />
              </svg>
            </a>
            <button
              type="button"
              onClick={() => onOpenPartner('')}
              className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-xl border border-line-2 bg-transparent px-5 py-3 text-[15px] font-bold tracking-[-0.02em] text-ink transition-[background,transform] hover:bg-cream-2 active:translate-y-px cursor-pointer"
            >
              업체로 참여하기
            </button>
          </div>

          <div
            className="mt-6.5 flex flex-wrap items-center gap-x-5.5 gap-y-2 border-t border-dashed border-line-2 pt-4.5"
            aria-label="이번 주 현황"
          >
            <div className="flex items-baseline gap-1 text-[13px] text-muted">
              <b className="tabular-nums text-[17px] tracking-[-0.03em] text-ink">{PRODUCTS.length}</b>개 공구 진행
            </div>
            <div className="flex items-baseline gap-1 text-[13px] text-muted">
              <b className="tabular-nums text-[17px] tracking-[-0.03em] text-ink">{totalPeople}</b>명 참여
            </div>
            <div className="flex items-baseline gap-1 text-[13px] text-muted">
              <b className="tabular-nums text-[17px] tracking-[-0.03em] text-ink">{vendorCount}</b>곳 로컬 업체
            </div>
            <a
              href="#ads"
              className="inline-flex items-baseline gap-1 whitespace-nowrap rounded-full bg-terra-soft px-3 py-1 text-[12px] font-bold tracking-[-0.02em] text-[#7A3A12] transition-colors hover:bg-[#F7DCC7]"
            >
              <b className="tabular-nums text-[13px] text-terra-2">{adsCount}</b>곳 제휴 혜택
            </a>
          </div>
        </div>

        <div
          className="relative min-[561px]:pb-[58px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-cream-3 shadow-card-hover">
            {PRODUCTS.map((product, idx) => {
              const isActive = idx === activeIndex;
              return (
                <img
                  key={product.id}
                  src={product.img}
                  alt={`이번 주 공구 상품, ${product.name}`}
                  width={880}
                  height={880}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    isActive
                      ? 'z-1 scale-100 opacity-100'
                      : 'pointer-events-none z-0 scale-[1.03] opacity-0'
                  }`}
                />
              );
            })}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-1 bg-gradient-to-b from-black/10 via-transparent to-[#141A16]/55"
            />

            {/* 순차 슬라이드 인디케이터 */}
            <div
              className="absolute top-3.5 left-3.5 z-3 flex items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5 backdrop-blur-xs"
              role="tablist"
              aria-label="이번 주 공구 이미지 순서"
            >
              {PRODUCTS.map((product, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${idx + 1}번째 공구: ${product.name}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                    }`}
                  />
                );
              })}
              <span className="ml-1 text-[10.5px] font-bold text-white/95 tabular-nums">
                {activeIndex + 1}/{PRODUCTS.length}
              </span>
            </div>

            <div className="absolute bottom-4 left-4.5 right-auto z-2 text-left text-[13.5px] font-bold tracking-[-0.02em] text-white drop-shadow min-[561px]:left-auto min-[561px]:right-4.5 min-[561px]:max-w-[58%] min-[561px]:text-right">
              이번 주 공구
              <span className="mt-0.5 block text-[11.5px] font-medium opacity-95">
                {activeProduct.dong} · {activeProduct.vendor} / {activeProduct.name}
              </span>
            </div>
          </div>

          <div
            className="absolute bottom-0 -left-2 z-2 hidden aspect-square w-[37%] max-w-[190px] overflow-hidden rounded-[20px] border-[7px] border-cream bg-cream-3 shadow-card min-[561px]:block"
            aria-hidden="true"
          >
            <img
              key={nextProduct.id}
              src={nextProduct.img}
              alt=""
              width={880}
              height={880}
              className="h-full w-full object-cover transition-opacity duration-500"
            />
          </div>

          <div className="absolute top-2.5 right-2.5 z-3 flex items-center gap-2 rounded-[14px] bg-white/95 px-3 py-2 shadow-card-hover backdrop-blur-sm min-[561px]:top-3.5 min-[561px]:gap-2.5 min-[561px]:rounded-2xl min-[561px]:px-3.5 min-[561px]:py-2.5">
            <b className="grid h-[34px] w-[34px] flex-none place-items-center rounded-xl bg-terra-soft text-[13px] tracking-[-0.04em] text-terra-2 min-[561px]:h-10 min-[561px]:w-10 min-[561px]:text-[15px]">
              {activeProduct.deadline}
            </b>
            <span className="text-[11.5px] font-semibold leading-[1.35] text-ink-2">
              <em className="block max-w-[140px] truncate text-[12.5px] font-extrabold not-italic tracking-[-0.02em] text-ink">
                {activeProduct.name}
              </em>
              {remaining > 0 ? `${remaining}명 더 모이면 완료` : '목표 인원 달성!'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
