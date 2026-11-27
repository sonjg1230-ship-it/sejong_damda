interface PartnerBannerSectionProps {
  onOpenPartner: (type?: string) => void;
}

export function PartnerBannerSection({ onOpenPartner }: PartnerBannerSectionProps) {
  return (
    <section
      id="partner"
      aria-labelledby="partner-title"
      className="scroll-mt-[76px] pt-13 pb-2"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(120%_130%_at_82%_0%,#2A6650_0%,#1F4D3A_48%,#173B2C_100%)] px-5.5 py-7.5 text-[#F3EFE8] shadow-[0_30px_60px_-34px_rgba(23,59,44,0.9)] min-[860px]:grid min-[860px]:grid-cols-[1.1fr_0.9fr] min-[860px]:items-center min-[860px]:gap-10 min-[860px]:p-11">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-17.5 -right-17.5 h-[280px] w-[280px] rounded-full bg-[radial-gradient(circle,rgba(217,107,39,0.34),transparent_68%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-22.5 -left-10 h-[240px] w-[240px] rounded-full bg-[radial-gradient(circle,rgba(250,247,242,0.10),transparent_70%)]"
          />

          <div className="relative z-1">
            <span className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.02em] text-[#F0C9AC]">
              <span className="h-[1.5px] w-4 rounded-xs bg-[#F0C9AC]" aria-hidden="true" />
              세종 소상공인 · 로컬 업체
            </span>
            <h2
              id="partner-title"
              className="mt-3 text-[clamp(23px,4.4vw,33px)] font-extrabold leading-[1.28] tracking-[-0.045em] text-white"
            >
              우리 가게 상품도
              <br />
              동네 공구로 팔아 보세요
            </h2>
            <p className="mt-3 max-w-[42ch] text-[13.5px] leading-[1.7] text-[#D3DDD5]">
              회원이 모이면 광고 수익으로 확장합니다. 입점 업체에는 공구 모객과 정산, 동네 노출을 함께 지원해요.
            </p>
            <div className="mt-5.5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenPartner('')}
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-terra px-4.5 py-2.5 text-[14.5px] font-bold tracking-[-0.02em] text-white shadow-[0_12px_24px_-16px_rgba(217,107,39,1)] transition-[background,transform] hover:bg-terra-2 active:translate-y-px cursor-pointer"
              >
                입점·광고 문의하기
              </button>
              <a
                href="#offers"
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl border border-[#F3EFE8]/35 bg-transparent px-4.5 py-2.5 text-[14.5px] font-bold tracking-[-0.02em] text-[#F3EFE8] transition-colors hover:bg-white/8"
              >
                진행 중인 공구 보기
              </a>
            </div>
            <p className="mt-3.5 text-[11px] text-[#A9BBAF]">
              문의는 영업일 기준 1~2일 안에 답변드려요.
            </p>
          </div>

          <div className="relative z-1 mt-4.5 grid gap-2.5 min-[860px]:mt-0">
            <div className="flex items-start gap-3 rounded-[14px] border border-white/13 bg-white/[0.075] px-3.5 py-3">
              <span
                className="grid h-8 w-8 flex-none place-items-center rounded-[10px] bg-[#F0C9AC]/16 text-[#F0C9AC]"
                aria-hidden="true"
              >
                <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v20M17 6.5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </span>
              <div>
                <b className="block text-[13.5px] font-extrabold tracking-[-0.02em] text-white">
                  입점 수수료 0원
                </b>
                <span className="mt-0.5 block text-[11.5px] leading-[1.45] text-[#C6D2C9]">
                  첫 3개월은 판매 수수료 없이 시작해요.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[14px] border border-white/13 bg-white/[0.075] px-3.5 py-3">
              <span
                className="grid h-8 w-8 flex-none place-items-center rounded-[10px] bg-[#F0C9AC]/16 text-[#F0C9AC]"
                aria-hidden="true"
              >
                <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18" />
                  <path d="m7 14 4-4 3 3 5-6" />
                </svg>
              </span>
              <div>
                <b className="block text-[13.5px] font-extrabold tracking-[-0.02em] text-white">
                  공구 모객·정산 지원
                </b>
                <span className="mt-0.5 block text-[11.5px] leading-[1.45] text-[#C6D2C9]">
                  참여자 모집부터 픽업 명단·정산까지 함께해요.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[14px] border border-white/13 bg-white/[0.075] px-3.5 py-3">
              <span
                className="grid h-8 w-8 flex-none place-items-center rounded-[10px] bg-[#F0C9AC]/16 text-[#F0C9AC]"
                aria-hidden="true"
              >
                <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="14" rx="2" />
                  <path d="M8 21h8M12 18v3" />
                </svg>
              </span>
              <div>
                <b className="block text-[13.5px] font-extrabold tracking-[-0.02em] text-white">
                  동네 배너·카드 노출
                </b>
                <span className="mt-0.5 block text-[11.5px] leading-[1.45] text-[#C6D2C9]">
                  세종 6개 동 주민에게 가게를 알릴 수 있어요.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
