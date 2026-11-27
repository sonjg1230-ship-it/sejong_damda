import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORIES,
  CONFIG,
  FILTER_DONGS,
  PRODUCTS,
  type CategoryRecommendationAlert,
  type ParticipationRecord,
  type Product,
} from '../data/config';
import { discountPct, won } from '../utils/helpers';
import { getStatusDisplay } from '../utils/notifications';
import { getOfferRecommendationMap } from '../utils/recommendations';
import { DongParticipationChart } from './DongParticipationChart';
import { ClockIcon, HeartIcon, PinIcon, TagIcon, TruckIcon, WalletIcon } from './Icons';

interface OffersSectionProps {
  wishlistIds: string[];
  participations: ParticipationRecord[];
  categoryAlerts: CategoryRecommendationAlert[];
  onToggleWishlist: (productId: string) => void;
  onJoinProduct: (product: Product) => void;
  onOpenNotifications: () => void;
  onShowToast: (msg: string) => void;
}

export function OffersSection({
  wishlistIds,
  participations,
  categoryAlerts,
  onToggleWishlist,
  onJoinProduct,
  onOpenNotifications,
  onShowToast,
}: OffersSectionProps) {
  const [activeCat, setActiveCat] = useState<string>('전체');
  const [activeDong, setActiveDong] = useState<string>('');
  const [onlyRecommended, setOnlyRecommended] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [stuck, setStuck] = useState<boolean>(false);
  const [barsReady, setBarsReady] = useState<boolean>(false);

  const filterbarRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const allOffers = useMemo(() => {
    const baseIds = new Set(PRODUCTS.map((p) => p.id));
    const newlyOpened: Product[] = [];
    for (const alert of categoryAlerts) {
      if (!baseIds.has(alert.product.id)) {
        baseIds.add(alert.product.id);
        newlyOpened.push(alert.product);
      }
    }
    return [...newlyOpened, ...PRODUCTS];
  }, [categoryAlerts]);

  const recommendationMap = useMemo(
    () => getOfferRecommendationMap(wishlistIds, allOffers),
    [wishlistIds, allOffers],
  );

  useEffect(() => {
    if (wishlistIds.length === 0 && onlyRecommended) {
      setOnlyRecommended(false);
    }
  }, [wishlistIds.length, onlyRecommended]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allOffers.filter((p) => {
      if (onlyRecommended && !recommendationMap.has(p.id)) return false;
      if (activeCat !== '전체' && p.cat !== activeCat) return false;
      if (activeDong && p.dong !== activeDong) return false;
      if (!q) return true;
      const hay = [p.name, p.vendor, p.dong, p.cat, p.desc].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [allOffers, activeCat, activeDong, onlyRecommended, recommendationMap, query]);

  useEffect(() => {
    setBarsReady(false);
    const raf = window.requestAnimationFrame(() => {
      setBarsReady(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeCat, activeDong, onlyRecommended, query]);

  useEffect(() => {
    const onScroll = () => {
      if (!filterbarRef.current) return;
      const rect = filterbarRef.current.getBoundingClientRect();
      setStuck(rect.top <= 65);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const liveStatus = `${activeDong || '전체 동네'} · ${activeCat}${
    onlyRecommended ? ' · 찜 취향 추천' : ''
  }${query.trim() ? ` · "${query.trim()}" 검색` : ''} ${filteredProducts.length}개`;

  const handleReset = () => {
    setActiveCat('전체');
    setActiveDong('');
    setOnlyRecommended(false);
    setQuery('');
    onShowToast('전체 공구를 다시 보여드려요');
  };

  return (
    <section
      id="offers"
      aria-labelledby="offers-title"
      className="scroll-mt-[72px] pt-8.5 pb-2.5"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="mb-4.5 flex flex-wrap items-end justify-between gap-x-4.5 gap-y-2.5">
          <div>
            <h2
              id="offers-title"
              className="text-[clamp(21px,3.4vw,27px)] font-extrabold leading-[1.25] tracking-[-0.04em] text-ink"
            >
              이번 주 공구{' '}
              <span className="ml-1.5 inline-grid h-6.5 min-w-[30px] place-items-center rounded-full bg-forest px-2.5 align-[3px] text-[13px] tracking-normal text-white tabular-nums">
                {allOffers.length}
              </span>
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              매주 월요일, 새로운 공구가 열려요. 마감 전에 참여해 주세요.
            </p>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {liveStatus}
          </p>
        </div>

        <DongParticipationChart
          products={allOffers}
          activeDong={activeDong}
          onSelectDong={(dong) => {
            setActiveDong((prev) => {
              const next = prev === dong ? '' : dong;
              onShowToast(next ? `${next} 공구만 모아봐요` : '전체 동네 공구를 보여드려요');
              return next;
            });
          }}
          onJoinProduct={onJoinProduct}
        />

        <div
          ref={filterbarRef}
          className={`static z-30 -mx-5 border-b bg-[#FAF7F2]/95 px-5 pt-2.5 pb-3 backdrop-blur-md backdrop-saturate-150 transition-colors md:mx-0 md:px-0 md:pb-3.5 min-[820px]:sticky min-[820px]:top-16 ${
            stuck ? 'border-line' : 'border-transparent'
          }`}
        >
          <div className="flex flex-col items-center gap-2.5 min-[820px]:flex-row min-[820px]:justify-between">
            <div
              className="no-scrollbar flex w-full gap-[7px] overflow-x-auto p-px min-[820px]:w-auto"
              role="group"
              aria-label="카테고리 필터"
            >
              {CATEGORIES.map((cat) => {
                const count = allOffers.filter(
                  (p) => (cat === '전체' || p.cat === cat) && (!activeDong || p.dong === activeDong),
                ).length;
                const pressed = activeCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setActiveCat(cat)}
                    className={`flex-none whitespace-nowrap rounded-full border px-3.5 py-2 text-[13.5px] font-bold tracking-[-0.02em] transition-all cursor-pointer ${
                      pressed
                        ? 'border-forest bg-forest text-white shadow-[0_8px_16px_-12px_rgba(31,77,58,0.9)]'
                        : 'border-line bg-white text-ink-2 hover:border-line-2 hover:text-ink'
                    }`}
                  >
                    {cat}{' '}
                    <span className="ml-0.5 text-[12px] font-semibold opacity-60 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
              {wishlistIds.length > 0 && recommendationMap.size > 0 && (
                <button
                  type="button"
                  aria-pressed={onlyRecommended}
                  onClick={() => setOnlyRecommended((prev) => !prev)}
                  className={`inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-bold tracking-[-0.02em] transition-all cursor-pointer ${
                    onlyRecommended
                      ? 'border-terra bg-terra text-white shadow-[0_8px_16px_-12px_rgba(217,107,39,0.9)]'
                      : 'border-terra/35 bg-terra-soft/75 text-terra-2 hover:bg-terra-soft'
                  }`}
                >
                  <TagIcon className="h-3.5 w-3.5" />
                  찜 취향 추천{' '}
                  <span className="text-[11.5px] font-extrabold tabular-nums opacity-85">
                    {recommendationMap.size}
                  </span>
                </button>
              )}
            </div>

            <div className="flex w-full items-center gap-2 min-[820px]:w-auto">
              <div className="relative flex-none">
                <label className="sr-only" htmlFor="dong-filter">
                  동네 선택
                </label>
                <select
                  id="dong-filter"
                  value={activeDong}
                  onChange={(e) => setActiveDong(e.target.value)}
                  className="h-[42px] appearance-none rounded-full border border-line bg-white pr-8 pl-3.5 text-[13.5px] font-bold tracking-[-0.02em] text-ink-2 focus:border-forest-2 focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none cursor-pointer"
                >
                  <option value="">전체 동네</option>
                  {FILTER_DONGS.map((dong) => (
                    <option key={dong} value={dong}>
                      {dong}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute top-1/2 right-2.5 h-[15px] w-[15px] -translate-y-1/2 text-muted"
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

              <div className="relative min-w-0 flex-1 min-[820px]:w-[268px] min-[820px]:flex-none">
                <svg
                  className="pointer-events-none absolute top-1/2 left-3.5 h-[17px] w-[17px] -translate-y-1/2 text-muted"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <label className="sr-only" htmlFor="offers-search">
                  상품·업체·동네 검색
                </label>
                <input
                  ref={searchInputRef}
                  id="offers-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="상품·업체·동네 검색"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-[42px] w-full rounded-full border border-line bg-white pr-10 pl-10 text-[14px] tracking-[-0.02em] text-ink placeholder:text-[#A79C90] focus:border-forest-2 focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    aria-label="검색어 지우기"
                    onClick={() => {
                      setQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="absolute top-1/2 right-1.5 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-cream-2 text-[14px] leading-none text-ink-2 hover:text-ink cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-5.5">
            {filteredProducts.map((p) => {
              const pct = Math.min(100, Math.round((p.people / p.target) * 100));
              const left = Math.max(0, p.target - p.people);
              const done = p.people >= p.target;
              const isHot = p.flag === '마감임박';
              const isWished = wishlistIds.includes(p.id);
              const myParticipation = participations.find((item) => item.productId === p.id);
              const statusDisplay = myParticipation
                ? getStatusDisplay(myParticipation.status, myParticipation.receive)
                : null;
              const recInfo = recommendationMap.get(p.id);

              return (
                <article
                  key={p.id}
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-line-2 hover:shadow-card-hover"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-cream-3">
                    <img
                      src={p.img}
                      alt={`${p.name} 상품 이미지`}
                      width={880}
                      height={880}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/92 px-2.5 py-1 text-[11.5px] font-extrabold tracking-[-0.01em] text-forest backdrop-blur-xs">
                      {p.cat}
                    </span>
                    {p.flag && (
                      <span
                        className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold tracking-[-0.01em] text-white ${
                          isHot
                            ? 'bg-terra shadow-[0_6px_14px_-8px_rgba(217,107,39,0.9)]'
                            : 'bg-forest/90'
                        }`}
                      >
                        {p.flag}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-pressed={isWished}
                      aria-label={`${p.name} 관심 목록에 ${isWished ? '빼기' : '담기'}`}
                      onClick={() => onToggleWishlist(p.id)}
                      className={`absolute right-3 bottom-3 grid h-10 w-10 place-items-center rounded-full border backdrop-blur-xs shadow-card transition-all active:scale-90 cursor-pointer ${
                        isWished
                          ? 'border-[#F3C8BE] bg-white text-danger'
                          : 'border-white/70 bg-white/92 text-ink-2 hover:bg-white hover:text-danger'
                      }`}
                    >
                      <HeartIcon filled={isWished} className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4 pt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="flex items-center gap-1.5 text-[12px] font-bold tracking-[-0.01em] text-forest-2">
                        <PinIcon className="h-[13px] w-[13px] flex-none" />
                        {p.dong} · {p.vendor}
                      </span>
                      {recInfo && (
                        <span
                          title={recInfo.reason}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                            recInfo.matchType === 'exact-category'
                              ? 'bg-terra-soft text-terra-2'
                              : 'bg-forest-soft text-forest'
                          }`}
                        >
                          <TagIcon className="h-2.5 w-2.5" />
                          {recInfo.badgeLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 text-[17px] font-extrabold leading-[1.35] tracking-[-0.035em] text-ink">
                      {p.name}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-[1.5] text-muted">{p.desc}</p>

                    <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 tabular-nums">
                      <strong className="text-[21px] font-extrabold tracking-[-0.045em] text-ink">
                        {p.price.toLocaleString('ko-KR')}
                        <span className="ml-0.5 text-[14px] font-bold">원</span>
                      </strong>
                      <span className="text-[14px] font-extrabold tracking-[-0.02em] text-terra">
                        {discountPct(p)}%
                      </span>
                      <s className="text-[12px] font-medium text-[#A79C90]">{won(p.origin)}</s>
                    </div>

                    <div className="mt-3 rounded-xl bg-cream px-3 pt-2.5 pb-2.5">
                      <div className="flex items-baseline justify-between gap-2 text-[12px] font-bold text-ink-2 tabular-nums">
                        <span>
                          공구 달성 <b className="text-[12.5px] text-terra-2">{pct}%</b>
                        </span>
                        <span className="text-[11.5px] font-semibold text-muted">
                          <b className="text-[12px] text-ink">{p.people}</b> / {p.target}명
                        </span>
                      </div>
                      <div className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-cream-3">
                        <div
                          className={`h-full rounded-full transition-[width] duration-1000 ease-out ${
                            done
                              ? 'bg-gradient-to-r from-forest to-forest-2'
                              : 'bg-gradient-to-r from-terra to-amber'
                          }`}
                          style={{ width: `${barsReady ? pct : 0}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between gap-2 text-[11.5px] text-muted tabular-nums">
                        <span className="font-bold text-terra-2">
                          {done ? '목표 인원 달성!' : `${left}명 더 모이면 마감`}
                        </span>
                        <span>{p.deadline} 마감</span>
                      </div>
                    </div>

                    <div className="mt-2.5 grid gap-1 rounded-[11px] border border-dashed border-line-2 bg-[#FBF8F3] px-2.5 py-2">
                      <div className="flex items-center gap-1.5 text-[11.5px] leading-[1.45] text-ink-2">
                        <PinIcon className="h-[13px] w-[13px] flex-none text-forest-2" />
                        <span>
                          <b className="font-bold text-ink">{p.pickup.place}</b>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11.5px] leading-[1.45] text-ink-2">
                        <ClockIcon className="h-[13px] w-[13px] flex-none text-forest-2" />
                        <span>{p.pickup.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11.5px] leading-[1.45] text-ink-2">
                        <TruckIcon className="h-[13px] w-[13px] flex-none text-forest-2" />
                        {p.delivery ? (
                          <span>
                            단지 배송 가능{' '}
                            <b className="font-bold text-ink">
                              +{CONFIG.DELIVERY_FEE.toLocaleString('ko-KR')}원
                            </b>
                          </span>
                        ) : (
                          <span>
                            이 상품은 <b className="font-bold text-ink">매장 픽업만</b> 가능해요
                          </span>
                        )}
                      </div>
                    </div>

                    {myParticipation && statusDisplay && (
                      <button
                        type="button"
                        onClick={onOpenNotifications}
                        className={`mt-3 flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[11.5px] font-bold transition-opacity hover:opacity-90 cursor-pointer ${statusDisplay.badgeClass}`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`h-2 w-2 rounded-full ${statusDisplay.dotClass}`}
                            aria-hidden="true"
                          />
                          참여 상태: {statusDisplay.label}
                        </span>
                        <span className="text-[11px] underline underline-offset-2">상태 확인</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onJoinProduct(p)}
                      aria-label={`${p.name} 공구 참여하기`}
                      className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-xl bg-forest px-4.5 py-2.5 text-[14.5px] font-bold tracking-[-0.02em] text-white shadow-forest transition-[background,transform] hover:bg-[#173F2F] active:translate-y-px cursor-pointer"
                    >
                      공구 참여하기
                    </button>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
                      <WalletIcon className="h-3 w-3 flex-none text-forest-2" />
                      <span>결제는 수령할 때 현장에서</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-[22px] border border-dashed border-line-2 bg-white px-5 py-13 text-center">
            <div className="text-[30px] leading-none" aria-hidden="true">
              🍊
            </div>
            <h3 className="mt-2.5 text-[17px] font-extrabold tracking-[-0.03em] text-ink">
              찾으시는 공구가 없어요
            </h3>
            <p className="mt-1 text-[13px] text-muted">
              다른 동네나 상품 이름으로 검색해 보시거나, 전체 공구를 확인해 보세요.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-[11px] border border-line-2 bg-transparent px-3.5 py-2 text-[13.5px] font-bold tracking-[-0.02em] text-ink transition-colors hover:bg-cream-2 cursor-pointer"
            >
              전체 공구 보기
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
