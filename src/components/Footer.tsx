import { CONFIG } from '../data/config';

export function Footer() {
  const telHref = `tel:${CONFIG.PHONE.replace(/[^\d+]/g, '')}`;
  const mailHref = `mailto:${CONFIG.EMAIL}`;

  return (
    <footer className="mt-14 border-t border-line bg-[#F6F1E9] pt-8.5 pb-10">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="grid gap-5.5 md:grid-cols-[1.2fr_0.8fr_0.8fr] md:gap-9">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="h-9 w-9 flex-none overflow-hidden rounded-[10px] border border-line/80 bg-[#FAF7F2] shadow-[0_6px_14px_-10px_rgba(31,77,58,0.4)]"
                aria-hidden="true"
              >
                <img
                  src="/assets/aistudio/_____e57b2638.png"
                  alt=""
                  width={36}
                  height={36}
                  className="h-full w-full scale-110 object-cover"
                />
              </span>
              <b className="text-[16px] font-extrabold tracking-[-0.03em] text-ink">
                {CONFIG.BRAND_NAME}
              </b>
            </div>
            <p className="mt-3 max-w-[38ch] text-[12.5px] leading-[1.7] text-ink-2">
              세종의 좋은 것을 이웃과 나누는 로컬 공동구매. 특산물·떡·빵·공예를 함께 사고, 동네에서 받아요.
            </p>
          </div>

          <div>
            <h3 className="text-[12px] font-extrabold tracking-[0.06em] text-muted">이용 안내</h3>
            <ul className="mt-2.5 grid gap-1.5 text-[12.5px] text-ink-2">
              <li>
                <a href="#offers" className="underline-offset-3 hover:text-forest hover:underline">
                  이번 주 공구
                </a>
              </li>
              <li>
                <a href="#pickup-map" className="underline-offset-3 hover:text-forest hover:underline">
                  동네별 픽업 지도
                </a>
              </li>
              <li>
                <a href="#reviews" className="underline-offset-3 hover:text-forest hover:underline">
                  이웃 후기
                </a>
              </li>
              <li>
                <a href="#pickup-gallery" className="underline-offset-3 hover:text-forest hover:underline">
                  픽업 인증
                </a>
              </li>
              <li>
                <a href="#ads" className="underline-offset-3 hover:text-forest hover:underline">
                  동네 제휴 혜택
                </a>
              </li>
              <li>
                <a href="#how" className="underline-offset-3 hover:text-forest hover:underline">
                  공구 진행 방식
                </a>
              </li>
              <li>
                <a href="#partner" className="underline-offset-3 hover:text-forest hover:underline">
                  입점·광고 문의
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-extrabold tracking-[0.06em] text-muted">문의</h3>
            <ul className="mt-2.5 grid gap-1.5 text-[12.5px] text-ink-2">
              <li>
                <a href={telHref} className="underline-offset-3 hover:text-forest hover:underline">
                  {CONFIG.PHONE}
                </a>
              </li>
              <li>
                <a href={mailHref} className="underline-offset-3 hover:text-forest hover:underline">
                  {CONFIG.EMAIL}
                </a>
              </li>
              <li>평일 10:00~18:00</li>
            </ul>
          </div>
        </div>

        <div className="mt-6.5 flex flex-wrap justify-between gap-x-3.5 gap-y-1.5 border-t border-line pt-4 text-[11px] leading-[1.7] text-muted">
          <span>© 2026 {CONFIG.BRAND_NAME}. 세종시 보람동 · 사업자등록 준비 중</span>
          <span className="font-bold text-terra-2">
            MVP 시연용 페이지입니다. 예시 상품·업체 정보이며 실제 결제는 이루어지지 않습니다.
          </span>
        </div>
      </div>
    </footer>
  );
}
