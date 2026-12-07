import { useEffect, useRef, useState } from 'react';
import type { PickupVerificationPost } from '../data/config';
import { CloseIcon, HeartIcon, PinIcon } from './Icons';

interface PickupLightboxModalProps {
  posts: PickupVerificationPost[];
  activePostId: string | null;
  likedIds: string[];
  onClose: () => void;
  onSelectPost: (postId: string) => void;
  onToggleLike: (postId: string) => void;
  onDeletePost: (postId: string) => void;
}

export function PickupLightboxModal({
  posts,
  activePostId,
  likedIds,
  onClose,
  onSelectPost,
  onToggleLike,
  onDeletePost,
}: PickupLightboxModalProps) {
  const [zoomed, setZoomed] = useState<boolean>(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const activeIndex = activePostId
    ? posts.findIndex((item) => item.id === activePostId)
    : -1;
  const activePost = activeIndex >= 0 ? posts[activeIndex] : null;
  const isOpen = Boolean(activePost);

  useEffect(() => {
    setZoomed(false);
  }, [activePostId]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add('overflow-hidden');
    document.body.classList.add('overflow-hidden');

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.documentElement.classList.remove('overflow-hidden');
      document.body.classList.remove('overflow-hidden');
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft' && posts.length > 1) {
        e.preventDefault();
        const prevIdx = (activeIndex - 1 + posts.length) % posts.length;
        onSelectPost(posts[prevIdx].id);
        return;
      }
      if (e.key === 'ArrowRight' && posts.length > 1) {
        e.preventDefault();
        const nextIdx = (activeIndex + 1) % posts.length;
        onSelectPost(posts[nextIdx].id);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, posts, onClose, onSelectPost]);

  if (!activePost) return null;

  const liked = likedIds.includes(activePost.id);
  const likeCount = activePost.likes + (liked ? 1 : 0);
  const hasMultiple = posts.length > 1;

  const handlePrev = () => {
    const prevIdx = (activeIndex - 1 + posts.length) % posts.length;
    onSelectPost(posts[prevIdx].id);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % posts.length;
    onSelectPost(posts[nextIdx].id);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-2.5 sm:p-5">
      {/* 어두운 라이트박스 배경 */}
      <div
        className="animate-modal-fade absolute inset-0 bg-[#101412]/88 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pickup-lightbox-title"
        aria-describedby="pickup-lightbox-desc"
        className="animate-modal-pop relative flex max-h-[94dvh] w-full max-w-[1060px] flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#171C19] text-white shadow-[0_32px_80px_-20px_rgba(0,0,0,0.8)]"
      >
        <p className="sr-only" id="pickup-lightbox-desc">
          이웃이 업로드한 픽업 인증 사진 라이트박스 뷰어입니다. 좌우 화살표 키로 다른 사진을 볼 수 있고 ESC 키로 닫을 수 있습니다.
        </p>

        {/* 상단 컨트롤 바 */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex flex-none items-center rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-extrabold tabular-nums text-[#F4EDE3]">
              {activeIndex + 1} / {posts.length}
            </span>
            <div className="min-w-0">
              <h2
                id="pickup-lightbox-title"
                className="truncate text-[14.5px] font-extrabold tracking-[-0.02em] text-white sm:text-[16px]"
              >
                {activePost.productName}
              </h2>
              <span className="flex items-center gap-1 truncate text-[11.5px] text-white/70">
                <PinIcon className="h-3 w-3 flex-none text-[#F0C9AC]" />
                {activePost.dong} · {activePost.pickupPlace}
              </span>
            </div>
          </div>

          <div className="flex flex-none items-center gap-2">
            <button
              type="button"
              aria-pressed={zoomed}
              onClick={() => setZoomed((prev) => !prev)}
              className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-[12px] font-bold transition-colors cursor-pointer ${
                zoomed
                  ? 'border-terra bg-terra text-white'
                  : 'border-white/18 bg-white/8 text-white/90 hover:bg-white/15'
              }`}
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
                {zoomed ? (
                  <path d="M8.5 11h5" />
                ) : (
                  <>
                    <path d="M11 8.5v5" />
                    <path d="M8.5 11h5" />
                  </>
                )}
              </svg>
              <span>{zoomed ? '원본 크기' : '확대'}</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="라이트박스 닫기"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/18 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 본문: 좌측 큰 이미지 뷰포트 + 우측 상세 정보 */}
        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1fr_320px]">
          {/* 대형 이미지 스테이지 */}
          <div className="relative flex min-h-[300px] items-center justify-center overflow-auto bg-[#0D100E] p-3 sm:min-h-[440px] sm:p-5">
            <img
              src={activePost.imageUrl}
              alt={`${activePost.dong} ${activePost.author}님의 ${activePost.productName} 픽업 인증 확대 사진`}
              onClick={() => setZoomed((prev) => !prev)}
              className={`rounded-xl object-contain transition-transform duration-300 cursor-zoom-in ${
                zoomed
                  ? 'max-h-none w-full scale-[1.35] cursor-zoom-out sm:scale-[1.45]'
                  : 'max-h-[58dvh] w-auto max-w-full lg:max-h-[68dvh]'
              }`}
            />

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="이전 픽업 인증 사진"
                  className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-xs transition-all hover:scale-105 hover:bg-black/80 cursor-pointer sm:h-11 sm:w-11"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="다음 픽업 인증 사진"
                  className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-xs transition-all hover:scale-105 hover:bg-black/80 cursor-pointer sm:h-11 sm:w-11"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* 우측/하단 상세 카드 */}
          <div className="flex flex-col justify-between border-t border-white/10 bg-[#1B211E] p-4 sm:p-5 lg:border-t-0 lg:border-l">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold text-[#95C5AD]">
                  {activePost.dong} · {activePost.author}
                </span>
                <span className="text-[11.5px] text-white/60">
                  {activePost.dateLabel}
                </span>
              </div>

              <div className="mt-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5">
                <p className="text-[13.5px] leading-[1.65] text-[#F4EDE3]">
                  {activePost.caption}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-2 text-[12px] text-white/75">
                <PinIcon className="h-3.5 w-3.5 flex-none text-[#F0C9AC]" />
                <span>수령 장소: {activePost.pickupPlace}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
              <button
                type="button"
                aria-pressed={liked}
                onClick={() => onToggleLike(activePost.id)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-bold transition-colors cursor-pointer ${
                  liked
                    ? 'border-[#F3C8BE]/45 bg-[#3A221E] text-[#FF8C7A]'
                    : 'border-white/18 bg-white/8 text-white hover:bg-white/15'
                }`}
              >
                <HeartIcon filled={liked} className="h-4 w-4" />
                <span className="tabular-nums">응원 {likeCount}</span>
              </button>

              {activePost.isUserCreated && (
                <button
                  type="button"
                  onClick={() => onDeletePost(activePost.id)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-3.5 text-[12.5px] font-bold text-[#FF9B8E] transition-colors hover:bg-white/10 cursor-pointer"
                >
                  인증 삭제
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 하단 썸네일 스트립 */}
        {hasMultiple && (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-white/10 bg-[#121614] px-4 py-2.5">
            {posts.map((item) => {
              const selected = item.id === activePost.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPost(item.id)}
                  aria-label={`${item.productName} (${item.author}) 사진 보기`}
                  aria-current={selected ? 'true' : undefined}
                  className={`relative h-12 w-16 flex-none overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                    selected
                      ? 'border-terra opacity-100 ring-2 ring-terra/40'
                      : 'border-transparent opacity-55 hover:opacity-90'
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
