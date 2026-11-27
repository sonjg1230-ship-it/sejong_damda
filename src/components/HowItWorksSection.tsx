import { InfoIcon } from './Icons';

export function HowItWorksSection() {
  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="scroll-mt-[76px] pt-13 pb-2.5"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="rounded-[28px] border border-line bg-white px-5 py-6.5 shadow-card md:px-8.5 md:pt-8.5 md:pb-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="how-title"
              className="text-[clamp(20px,3.2vw,25px)] font-extrabold tracking-[-0.04em] text-ink"
            >
              공구는 이렇게 진행돼요
            </h2>
            <p className="text-[13px] text-muted">참여 신청은 1분이면 끝나요</p>
          </div>

          <div className="mt-5.5 grid gap-3.5 md:grid-cols-3 md:gap-4.5">
            <div className="relative rounded-2xl border border-[#F0E7DA] bg-cream p-4 pt-4.5">
              <span className="grid h-7.5 w-7.5 place-items-center rounded-[10px] bg-forest text-[13px] font-extrabold text-white">
                1
              </span>
              <h3 className="mt-2.5 text-[15.5px] font-extrabold tracking-[-0.03em] text-ink">
                참여 신청
              </h3>
              <p className="mt-1 text-[12.5px] leading-[1.6] text-ink-2">
                원하는 상품과 수량, 받으실 동네를 적어 주세요. 이 단계에서는 결제하지 않아요.
              </p>
              <span
                className="pointer-events-none absolute top-4 right-3.5 h-8.5 w-8.5 text-forest opacity-16"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-full w-full">
                  <path d="M9 11l3 3 8-8" />
                  <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
                </svg>
              </span>
            </div>

            <div className="relative rounded-2xl border border-[#F0E7DA] bg-cream p-4 pt-4.5">
              <span className="grid h-7.5 w-7.5 place-items-center rounded-[10px] bg-forest text-[13px] font-extrabold text-white">
                2
              </span>
              <h3 className="mt-2.5 text-[15.5px] font-extrabold tracking-[-0.03em] text-ink">
                목표 인원 달성
              </h3>
              <p className="mt-1 text-[12.5px] leading-[1.6] text-ink-2">
                마감일에 목표 인원이 모이면 공구가 성사돼요. 성사되면 문자로 알려드려요.
              </p>
              <span
                className="pointer-events-none absolute top-4 right-3.5 h-8.5 w-8.5 text-forest opacity-16"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-full w-full">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
            </div>

            <div className="relative rounded-2xl border border-[#F0E7DA] bg-cream p-4 pt-4.5">
              <span className="grid h-7.5 w-7.5 place-items-center rounded-[10px] bg-forest text-[13px] font-extrabold text-white">
                3
              </span>
              <h3 className="mt-2.5 text-[15.5px] font-extrabold tracking-[-0.03em] text-ink">
                동네에서 픽업
              </h3>
              <p className="mt-1 text-[12.5px] leading-[1.6] text-ink-2">
                안내된 장소·시간에 받으시고, 현장에서 결제하시면 끝. 단지 배송도 선택할 수 있어요.
              </p>
              <span
                className="pointer-events-none absolute top-4 right-3.5 h-8.5 w-8.5 text-forest opacity-16"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-full w-full">
                  <path d="M3 10.5 12 3l9 7.5" />
                  <path d="M5 9.5V21h14V9.5" />
                  <path d="M9 21v-6h6v6" />
                </svg>
              </span>
            </div>
          </div>

          <div className="mt-4.5 flex items-start gap-2.5 rounded-xl bg-forest-soft px-3.5 py-3 text-[12.5px] leading-[1.55] text-[#1C4A37]">
            <InfoIcon className="mt-0.5 h-4 w-4 flex-none" />
            <span>공구가 성사되지 않으면 결제도, 픽업도 없습니다. 부담 없이 참여 신청만 해 두세요.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
