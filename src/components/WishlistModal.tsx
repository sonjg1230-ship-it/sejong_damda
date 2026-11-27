import { useMemo } from 'react';
import {
  PRODUCTS,
  UPCOMING_CATEGORY_OFFERS,
  type Product,
} from '../data/config';
import { discountPct, won } from '../utils/helpers';
import {
  analyzeWishlistPreferences,
  getSimilarRecommendations,
} from '../utils/recommendations';
import { BellIcon, HeartIcon, TagIcon } from './Icons';
import { ModalShell } from './ModalShell';

interface WishlistModalProps {
  open: boolean;
  wishlistIds: string[];
  categoryAlertsEnabled: boolean;
  categoryUnreadCount: number;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCategoryAlerts: () => void;
  onOpenNotifications: () => void;
  onJoinProduct: (product: Product) => void;
}

export function WishlistModal({
  open,
  wishlistIds,
  categoryAlertsEnabled,
  categoryUnreadCount,
  onClose,
  onToggleWishlist,
  onToggleCategoryAlerts,
  onOpenNotifications,
  onJoinProduct,
}: WishlistModalProps) {
  const allCatalog = useMemo(
    () => [...PRODUCTS, ...UPCOMING_CATEGORY_OFFERS],
    [],
  );

  const prefSummary = useMemo(
    () => analyzeWishlistPreferences(wishlistIds, allCatalog),
    [wishlistIds, allCatalog],
  );

  const recommendations = useMemo(
    () => getSimilarRecommendations(wishlistIds, allCatalog, 3),
    [wishlistIds, allCatalog],
  );

  const savedProducts = prefSummary.savedProducts;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      kicker="관심 목록 · 취향 분석"
      title={`찜한 공구 상품 (${savedProducts.length})`}
      titleId="wishlist-title"
      descId="wishlist-desc"
      scrollKey={`wish-${savedProducts.length}-${recommendations.length}`}
    >
      <div className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
        <p className="sr-only" id="wishlist-desc">
          관심 목록에 저장한 상품과 찜한 카테고리 기반의 추천 공동구매 목록입니다.
        </p>

        {savedProducts.length > 0 ? (
          <>
            {/* 찜한 상품군 분석 & 유사 카테고리 알림 설정 */}
            <div className="mb-4 rounded-2xl border border-line bg-cream p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-forest-2">
                    <TagIcon className="h-3.5 w-3.5" />
                    내 찜 취향 분석
                  </span>
                  <p className="mt-1 text-[13px] font-bold text-ink">
                    주로{' '}
                    <span className="text-terra-2">
                      {prefSummary.topCategory}
                    </span>{' '}
                    공구에 관심이 많으시네요
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={categoryAlertsEnabled}
                    onClick={onToggleCategoryAlerts}
                    className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[11.5px] font-bold transition-colors cursor-pointer ${
                      categoryAlertsEnabled
                        ? 'border-forest/25 bg-forest-soft text-forest'
                        : 'border-line-2 bg-white text-muted'
                    }`}
                  >
                    <BellIcon className="h-3.5 w-3.5" />
                    {categoryAlertsEnabled ? '새 공구 알림 ON' : '새 공구 알림 OFF'}
                  </button>
                  {categoryUnreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenNotifications();
                      }}
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-terra px-2.5 text-[11.5px] font-bold text-white transition-colors hover:bg-terra-2 cursor-pointer"
                    >
                      새 추천 {categoryUnreadCount}건
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2 text-[11.5px] font-bold text-ink-2 tabular-nums">
                {prefSummary.categoryCounts.map((item, idx) => (
                  <span
                    key={item.category}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                      idx === 0
                        ? 'border-terra/30 bg-white text-ink'
                        : 'border-line bg-white/75 text-ink-2'
                    }`}
                  >
                    <span>{item.category}</span>
                    <b className="text-terra-2">{item.count}개</b>
                    <span className="text-[11px] font-semibold text-muted">
                      ({item.pct}%)
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* 찜한 상품 목록 */}
            <div className="grid gap-3">
              {savedProducts.map((p) => {
                const pct = Math.min(100, Math.round((p.people / p.target) * 100));
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-cream p-3"
                  >
                    <img
                      src={p.img}
                      alt={p.name}
                      width={68}
                      height={68}
                      className="h-17 w-17 flex-none rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold text-forest-2">
                        {p.cat} · {p.dong} · {p.vendor}
                      </span>
                      <b className="mt-0.5 block truncate text-[14.5px] font-extrabold tracking-[-0.03em] text-ink">
                        {p.name}
                      </b>
                      <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5 text-[13px] tabular-nums">
                        <strong className="font-extrabold text-ink">{won(p.price)}</strong>
                        <span className="text-[11.5px] font-extrabold text-terra">
                          {discountPct(p)}%
                        </span>
                        <span className="text-[11px] text-muted">
                          · 달성 {pct}% ({p.deadline})
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-none items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(p.id)}
                        aria-label={`${p.name} 관심 목록에서 빼기`}
                        className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-danger transition-colors hover:bg-[#FFF5F3] cursor-pointer"
                      >
                        <HeartIcon filled className="h-4.5 w-4.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJoinProduct(p);
                        }}
                        className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-[10px] bg-forest px-3 text-[12.5px] font-bold text-white transition-colors hover:bg-[#173F2F] cursor-pointer"
                      >
                        참여하기
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 유사 카테고리 추천 공구 */}
            {recommendations.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-extrabold tracking-[-0.02em] text-ink">
                    찜한 취향과 비슷한 추천 공구
                  </h3>
                  <span className="text-[11.5px] font-semibold text-muted">
                    카테고리 분석 기반
                  </span>
                </div>

                <div className="mt-2.5 grid gap-2.5">
                  {recommendations.map((rec) => (
                    <div
                      key={rec.product.id}
                      className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition-colors hover:border-line-2"
                    >
                      <img
                        src={rec.product.img}
                        alt={rec.product.name}
                        width={56}
                        height={56}
                        className="h-14 w-14 flex-none rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                              rec.matchType === 'exact-category'
                                ? 'bg-terra-soft text-terra-2'
                                : 'bg-forest-soft text-forest'
                            }`}
                          >
                            {rec.badgeLabel}
                          </span>
                          {rec.product.flag === '신규오픈' && (
                            <span className="rounded-full bg-forest px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                              신규오픈
                            </span>
                          )}
                        </div>
                        <b className="mt-1 block truncate text-[13.5px] font-extrabold tracking-[-0.02em] text-ink">
                          {rec.product.name}
                        </b>
                        <p className="mt-0.5 truncate text-[11.5px] text-muted">
                          {won(rec.product.price)} · {rec.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJoinProduct(rec.product);
                        }}
                        className="inline-flex h-9 flex-none items-center justify-center whitespace-nowrap rounded-[10px] border border-forest/30 bg-forest-soft px-3 text-[12px] font-bold text-forest transition-colors hover:bg-forest hover:text-white cursor-pointer"
                      >
                        참여하기
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-2 bg-cream px-5 py-10 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-terra shadow-card">
              <HeartIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[16px] font-extrabold tracking-[-0.03em] text-ink">
              아직 찜한 공구가 없어요
            </h3>
            <p className="mt-1 text-[12.5px] leading-[1.6] text-muted">
              마음에 드는 상품 카드의 하트 버튼을 누르면
              <br />
              선호 카테고리를 분석해 비슷한 새 공구 오픈 시 알려드려요.
            </p>
            <a
              href="#offers"
              onClick={onClose}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-forest px-4.5 text-[13.5px] font-bold text-white shadow-forest transition-colors hover:bg-[#173F2F]"
            >
              이번 주 공구 둘러보기
            </a>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
