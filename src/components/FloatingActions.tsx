interface FloatingActionsProps {
  onOpenPartner: (type?: string) => void;
}

export function FloatingActions({ onOpenPartner }: FloatingActionsProps) {
  return (
    <div
      className="fixed right-4 bottom-5 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-7"
      role="region"
      aria-label="빠른 바로가기"
    >
      <button
        type="button"
        onClick={() => onOpenPartner('')}
        className="group inline-flex h-10.5 items-center gap-2 whitespace-nowrap rounded-full border border-line-2/90 bg-white/95 px-4 text-[13px] font-bold tracking-[-0.02em] text-ink shadow-[0_10px_24px_-10px_rgba(35,32,28,0.3)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-terra/40 hover:bg-cream hover:text-terra-2 active:translate-y-0 sm:h-11 sm:px-4.5 sm:text-[13.5px] cursor-pointer"
      >
        <span
          className="grid h-6 w-6 place-items-center rounded-full bg-terra-soft text-terra-2 transition-colors group-hover:bg-terra group-hover:text-white"
          aria-hidden="true"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9.5 5.2 4h13.6L21 9.5" />
            <path d="M3 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3-2.4" />
            <path d="M5 12v8h14v-8" />
          </svg>
        </span>
        입점 문의
      </button>

      <a
        href="#offers"
        className="group inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#276149] to-[#1A4332] px-4.5 text-[13.5px] font-extrabold tracking-[-0.02em] text-white shadow-[0_14px_28px_-10px_rgba(31,77,58,0.72)] ring-1 ring-white/15 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#2C6A50] hover:to-[#1F4D3A] hover:shadow-[0_18px_34px_-10px_rgba(31,77,58,0.82)] active:translate-y-0 sm:h-12 sm:px-5 sm:text-[14px]"
      >
        <span
          className="grid h-6 w-6 place-items-center rounded-full bg-white/15 text-white transition-transform duration-200 group-hover:scale-105"
          aria-hidden="true"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 7h12l1 12H5L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
        </span>
        공구 보기
      </a>
    </div>
  );
}
