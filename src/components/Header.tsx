import { useEffect, useState } from 'react';
import { CONFIG } from '../data/config';
import { BellIcon, HeartIcon } from './Icons';

interface HeaderProps {
  scrolled: boolean;
  wishlistCount: number;
  unreadCount: number;
  categoryUnreadCount?: number;
  participationCount: number;
  onOpenWishlist: () => void;
  onOpenNotifications: () => void;
}

const NAV_ITEMS = [
  { href: '#offers', label: '이번 주 공구' },
  { href: '#pickup-map', label: '픽업 지도' },
  { href: '#reviews', label: '이웃 후기' },
  { href: '#pickup-gallery', label: '픽업 인증' },
  { href: '#ads', label: '동네 혜택' },
  { href: '#how', label: '진행 안내' },
  { href: '#partner', label: '입점·광고' },
] as const;

export function Header({
  scrolled,
  wishlistCount,
  unreadCount,
  categoryUnreadCount = 0,
  participationCount,
  onOpenWishlist,
  onOpenNotifications,
}: HeaderProps) {
  const [activeNav, setActiveNav] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.hash : '',
  );

  useEffect(() => {
    const syncHash = () => setActiveNav(window.location.hash);
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-gradient-to-r from-[#EAF2EB]/92 via-[#FAF7F2]/92 to-[#FCECE0]/92 backdrop-blur-md backdrop-saturate-150 border-b transition-[border-color,box-shadow] duration-200 ${
        scrolled
          ? 'border-line shadow-[0_6px_18px_-14px_rgba(35,32,28,0.35)]'
          : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-3 px-5 md:px-8">
        <a
          href="#"
          onClick={() => setActiveNav('')}
          className="flex min-w-0 flex-1 items-center gap-2.5"
          aria-label={`${CONFIG.BRAND_NAME} 홈`}
        >
          <span
            className="h-10 w-10 flex-none overflow-hidden rounded-[11px] border border-line/80 bg-[#FAF7F2] shadow-[0_6px_14px_-10px_rgba(31,77,58,0.45)]"
            aria-hidden="true"
          >
            <img
              src="/assets/aistudio/_____e57b2638.png"
              alt=""
              width={40}
              height={40}
              className="h-full w-full scale-110 object-cover"
            />
          </span>
          <span className="flex min-w-0 flex-col leading-[1.12]">
            <b className="text-[17px] font-extrabold tracking-[-0.04em] text-ink">{CONFIG.BRAND_NAME}</b>
            <span className="truncate text-[11px] tracking-[-0.01em] text-muted">{CONFIG.BRAND_SUB}</span>
          </span>
        </a>

        <nav className="hidden items-center gap-0.5 min-[960px]:flex xl:gap-1" aria-label="주요 메뉴">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setActiveNav(item.href)}
                aria-current={isActive ? 'location' : undefined}
                className={`whitespace-nowrap rounded-[10px] px-2.5 py-2 text-[13.5px] transition-colors active:bg-terra active:text-white xl:px-3 xl:text-[14px] ${
                  isActive
                    ? 'bg-terra-soft font-bold text-terra-2 ring-1 ring-terra/25'
                    : 'font-semibold text-ink-2 hover:bg-cream-2/80 hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex flex-none items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`내 공구 알림 보기 (${
              unreadCount > 0
                ? `새 알림 ${unreadCount}건${categoryUnreadCount > 0 ? `, 취향 추천 ${categoryUnreadCount}건` : ''}`
                : `참여 ${participationCount}건`
            })`}
            className="relative inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-[11px] border border-line-2 bg-white/85 px-2 text-[13px] font-bold tracking-[-0.02em] text-ink transition-[background,border-color,transform] hover:bg-cream-2 active:translate-y-px sm:px-3 cursor-pointer"
          >
            <BellIcon
              className={`h-[17px] w-[17px] ${
                unreadCount > 0
                  ? 'text-terra'
                  : participationCount > 0
                    ? 'text-forest'
                    : 'text-ink-2'
              }`}
            />
            <span className="hidden md:inline">알림</span>
            <span
              className={`inline-grid min-w-[20px] h-5 place-items-center rounded-full px-1.5 text-[11.5px] font-extrabold tabular-nums ${
                unreadCount > 0
                  ? 'bg-terra text-white'
                  : participationCount > 0
                    ? 'bg-forest text-white'
                    : 'bg-cream-2 text-ink-2'
              }`}
            >
              {unreadCount > 0 ? unreadCount : participationCount}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`관심 목록 보기 (${wishlistCount}개)`}
            className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-[11px] border border-line-2 bg-white/85 px-2 text-[13px] font-bold tracking-[-0.02em] text-ink transition-[background,border-color,transform] hover:bg-cream-2 active:translate-y-px sm:px-3 cursor-pointer"
          >
            <HeartIcon
              filled={wishlistCount > 0}
              className={`h-[17px] w-[17px] ${wishlistCount > 0 ? 'text-danger' : 'text-ink-2'}`}
            />
            <span className="hidden md:inline">관심</span>
            <span
              className={`inline-grid min-w-[20px] h-5 place-items-center rounded-full px-1.5 text-[11.5px] font-extrabold tabular-nums ${
                wishlistCount > 0
                  ? 'bg-terra text-white'
                  : 'bg-cream-2 text-ink-2'
              }`}
            >
              {wishlistCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
