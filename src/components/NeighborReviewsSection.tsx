import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  COMPLETED_OFFERS,
  INITIAL_NEIGHBOR_REVIEWS,
  SEJONG_DONG_GROUPS,
  type CompletedOffer,
  type NeighborReview,
} from '../data/config';
import { won } from '../utils/helpers';
import { PinIcon, StarIcon } from './Icons';

interface NeighborReviewsSectionProps {
  onShowToast: (msg: string) => void;
}

const REVIEWS_STORAGE_KEY = 'sejongdamda_neighbor_reviews';

const RATING_LABELS: Record<number, string> = {
  1: '1점 · 아쉬웠어요',
  2: '2점 · 보통이에요',
  3: '3점 · 무난했어요',
  4: '4점 · 만족해요',
  5: '5점 · 아주 만족해요',
};

function loadUserReviews(): NeighborReview[] {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is NeighborReview =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.offerId === 'string' &&
        typeof item.rating === 'number' &&
        typeof item.comment === 'string',
    );
  } catch {
    return [];
  }
}

export function NeighborReviewsSection({ onShowToast }: NeighborReviewsSectionProps) {
  const [userReviews, setUserReviews] = useState<NeighborReview[]>(loadUserReviews);
  const [selectedOfferFilter, setSelectedOfferFilter] = useState<string>('all');

  // 후기 작성 폼 상태
  const [formOfferId, setFormOfferId] = useState<string>(COMPLETED_OFFERS[0].id);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [author, setAuthor] = useState<string>('');
  const [dong, setDong] = useState<string>('보람동');
  const [comment, setComment] = useState<string>('');
  const [commentError, setCommentError] = useState<string>('');

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(userReviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [userReviews]);

  const allReviews = useMemo(
    () => [...userReviews, ...INITIAL_NEIGHBOR_REVIEWS],
    [userReviews],
  );

  const offerMap = useMemo(
    () => new Map<string, CompletedOffer>(COMPLETED_OFFERS.map((o) => [o.id, o])),
    [],
  );

  const offerStatsMap = useMemo(() => {
    const map = new Map<string, { count: number; avg: number }>();
    for (const offer of COMPLETED_OFFERS) {
      const items = allReviews.filter((r) => r.offerId === offer.id);
      const count = items.length;
      const avg =
        count > 0
          ? Number((items.reduce((acc, r) => acc + r.rating, 0) / count).toFixed(1))
          : 0;
      map.set(offer.id, { count, avg });
    }
    return map;
  }, [allReviews]);

  const overallAvg = useMemo(() => {
    if (allReviews.length === 0) return '0.0';
    const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / allReviews.length).toFixed(1);
  }, [allReviews]);

  const visibleReviews = useMemo(() => {
    if (selectedOfferFilter === 'all') return allReviews;
    return allReviews.filter((r) => r.offerId === selectedOfferFilter);
  }, [allReviews, selectedOfferFilter]);

  const handleSelectOfferFilter = (offerId: string) => {
    setSelectedOfferFilter(offerId);
    if (offerId !== 'all') {
      setFormOfferId(offerId);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedComment = comment.trim();
    if (trimmedComment.length < 4) {
      setCommentError('한 줄 평을 4글자 이상 입력해 주세요.');
      return;
    }

    const newReview: NeighborReview = {
      id: `user-rev-${Date.now().toString(36)}`,
      offerId: formOfferId,
      rating,
      comment: trimmedComment,
      author: author.trim() || '세종 이웃',
      dong: dong || '세종시',
      dateLabel: '방금 전',
      isUserCreated: true,
    };

    setUserReviews((prev) => [newReview, ...prev]);
    setComment('');
    setAuthor('');
    setCommentError('');
    if (selectedOfferFilter !== 'all' && selectedOfferFilter !== formOfferId) {
      setSelectedOfferFilter(formOfferId);
    }
    onShowToast('소중한 이웃 후기를 등록했어요!');
  };

  const handleDeleteUserReview = (reviewId: string) => {
    setUserReviews((prev) => prev.filter((item) => item.id !== reviewId));
    onShowToast('작성하신 후기를 삭제했어요');
  };

  const displayRating = hoverRating ?? rating;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="scroll-mt-[76px] pt-13 pb-2"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        {/* 섹션 헤더 */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-terra-soft px-3 py-1 text-[11.5px] font-extrabold text-terra-2">
                <StarIcon filled className="h-3.5 w-3.5 text-terra" />
                지난 공구 이웃 만족도 {overallAvg} / 5.0
              </span>
              <span className="text-[12px] font-bold text-muted tabular-nums">
                누적 후기 {allReviews.length}건
              </span>
            </div>
            <h2
              id="reviews-title"
              className="mt-2.5 text-[clamp(21px,3.4vw,27px)] font-extrabold leading-[1.25] tracking-[-0.04em] text-ink"
            >
              먼저 받아본 이웃 후기
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              이미 공구가 완료된 상품에 직접 별점과 한 줄 평을 남겨 이웃과 경험을 나눠 보세요.
            </p>
          </div>
          <a
            href="#offers"
            className="text-[13px] font-bold text-forest-2 underline-offset-3 hover:underline"
          >
            이번 주 공구 보러가기 →
          </a>
        </div>

        {/* 완료 공구별 필터 */}
        <div
          className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="완료된 공구 상품별 후기 필터"
        >
          <button
            type="button"
            aria-pressed={selectedOfferFilter === 'all'}
            onClick={() => handleSelectOfferFilter('all')}
            className={`flex-none whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-bold transition-colors cursor-pointer ${
              selectedOfferFilter === 'all'
                ? 'border-forest bg-forest text-white shadow-[0_8px_16px_-12px_rgba(31,77,58,0.9)]'
                : 'border-line bg-white text-ink-2 hover:border-line-2 hover:text-ink'
            }`}
          >
            전체 완료 공구{' '}
            <span className="ml-0.5 text-[11.5px] opacity-75 tabular-nums">
              {allReviews.length}
            </span>
          </button>

          {COMPLETED_OFFERS.map((offer) => {
            const stat = offerStatsMap.get(offer.id) ?? { count: 0, avg: 0 };
            const active = selectedOfferFilter === offer.id;
            return (
              <button
                key={offer.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectOfferFilter(offer.id)}
                className={`inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'border-forest bg-forest text-white shadow-[0_8px_16px_-12px_rgba(31,77,58,0.9)]'
                    : 'border-line bg-white text-ink-2 hover:border-line-2 hover:text-ink'
                }`}
              >
                <span>{offer.name}</span>
                <span
                  className={`inline-flex items-center gap-0.5 text-[11.5px] tabular-nums ${
                    active ? 'text-[#FCE7D4]' : 'text-terra-2'
                  }`}
                >
                  ★ {stat.avg > 0 ? stat.avg.toFixed(1) : '-'}
                </span>
              </button>
            );
          })}
        </div>

        {/* 본문 2열 레이아웃: 좌측(한 줄 후기 작성 폼) + 우측(후기 카드 목록) */}
        <div className="mt-4 grid gap-5 lg:grid-cols-[360px_1fr] lg:items-start">
          {/* 후기 남기기 카드 */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[22px] border border-line bg-white p-4.5 shadow-card sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-ink">
                완료된 공구 후기 남기기
              </h3>
              <span className="text-[11px] font-bold text-forest-2">공구 완료 상품</span>
            </div>

            <div className="mt-3.5">
              <label
                htmlFor="review-offer"
                className="mb-1.5 block text-[12px] font-bold text-ink-2"
              >
                완료된 공구 상품
              </label>
              <select
                id="review-offer"
                value={formOfferId}
                onChange={(e) => setFormOfferId(e.target.value)}
                className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2.5 text-[13.5px] font-semibold text-ink focus:border-forest-2 focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)] focus:outline-none cursor-pointer"
              >
                {COMPLETED_OFFERS.map((offer) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.name} ({offer.completedRound})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3">
              <span className="mb-1.5 block text-[12px] font-bold text-ink-2">
                만족도 평점
              </span>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-cream px-3 py-2">
                <div
                  className="flex items-center gap-1"
                  role="radiogroup"
                  aria-label="별점 선택"
                  onMouseLeave={() => setHoverRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= displayRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={rating === star}
                        aria-label={`${star}점`}
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => setRating(star)}
                        className={`grid h-8 w-8 place-items-center rounded-lg transition-transform active:scale-90 cursor-pointer ${
                          active ? 'text-amber' : 'text-line-2 hover:text-amber/70'
                        }`}
                      >
                        <StarIcon filled={active} className="h-5.5 w-5.5" />
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11.5px] font-bold text-terra-2 tabular-nums">
                  {RATING_LABELS[displayRating]}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="review-dong"
                  className="mb-1 block text-[12px] font-bold text-ink-2"
                >
                  거주 동네
                </label>
                <select
                  id="review-dong"
                  value={dong}
                  onChange={(e) => setDong(e.target.value)}
                  className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-2.5 py-2 text-[13px] text-ink focus:border-forest-2 focus:outline-none cursor-pointer"
                >
                  {SEJONG_DONG_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.items.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <option value="기타">기타</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="review-author"
                  className="mb-1 block text-[12px] font-bold text-ink-2"
                >
                  닉네임 (선택)
                </label>
                <input
                  id="review-author"
                  type="text"
                  maxLength={12}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="예: 보람맘"
                  className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2 text-[13px] text-ink placeholder:text-[#A79C90] focus:border-forest-2 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="review-comment"
                  className="text-[12px] font-bold text-ink-2"
                >
                  한 줄 평 <span className="text-terra">*</span>
                </label>
                <span className="text-[11px] font-semibold text-muted tabular-nums">
                  {comment.length}/100
                </span>
              </div>
              <textarea
                id="review-comment"
                rows={2}
                maxLength={100}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (commentError) setCommentError('');
                }}
                placeholder="맛, 신선도, 픽업 편리함 등 이웃에게 전할 한 줄 평을 남겨 주세요."
                className={`w-full resize-none rounded-xl border-[1.5px] bg-white px-3 py-2.5 text-[13px] leading-[1.5] text-ink placeholder:text-[#A79C90] focus:outline-none ${
                  commentError
                    ? 'border-danger focus:border-danger'
                    : 'border-line-2 focus:border-forest-2 focus:shadow-[0_0_0_3px_rgba(44,106,80,0.13)]'
                }`}
              />
              {commentError && (
                <p className="mt-1 text-[11.5px] font-bold text-danger" role="alert">
                  {commentError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="mt-3.5 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-[14px] font-bold text-white shadow-forest transition-[background,transform] hover:bg-[#173F2F] active:translate-y-px cursor-pointer"
            >
              한 줄 후기 등록하기
            </button>
          </form>

          {/* 이웃 후기 목록 */}
          <div className="grid gap-3 sm:grid-cols-2">
            {visibleReviews.map((review) => {
              const offer = offerMap.get(review.offerId);
              return (
                <article
                  key={review.id}
                  className={`flex flex-col justify-between rounded-[20px] border p-4 shadow-card transition-colors ${
                    review.isUserCreated
                      ? 'border-terra/35 bg-[#FFF9F4]'
                      : 'border-line bg-white'
                  }`}
                >
                  <div>
                    {offer && (
                      <div className="flex items-center gap-2.5 border-b border-line/80 pb-2.5">
                        <img
                          src={offer.img}
                          alt={offer.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 flex-none rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="truncate text-[11px] font-bold text-forest-2">
                              {offer.completedRound}
                            </span>
                            {review.isUserCreated && (
                              <span className="rounded-full bg-terra px-2 py-0.5 text-[10px] font-extrabold text-white">
                                내 후기
                              </span>
                            )}
                          </div>
                          <b className="block truncate text-[13px] font-extrabold tracking-[-0.02em] text-ink">
                            {offer.name}
                          </b>
                        </div>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-0.5 text-amber"
                        aria-label={`별점 ${review.rating}점`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <StarIcon
                            key={star}
                            filled={star <= review.rating}
                            className={`h-4 w-4 ${
                              star <= review.rating ? 'text-amber' : 'text-line-2'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-[12px] font-extrabold text-ink tabular-nums">
                          {review.rating.toFixed(1)}
                        </span>
                      </div>
                      {offer && (
                        <span className="text-[11px] font-semibold text-muted tabular-nums">
                          공구가 {won(offer.price)}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[13.5px] leading-[1.6] text-ink">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[11.5px] text-muted">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-2">
                      <PinIcon className="h-3 w-3 text-forest-2" />
                      {review.dong} · {review.author}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{review.dateLabel}</span>
                      {review.isUserCreated && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUserReview(review.id)}
                          className="font-bold text-danger underline-offset-2 hover:underline cursor-pointer"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
