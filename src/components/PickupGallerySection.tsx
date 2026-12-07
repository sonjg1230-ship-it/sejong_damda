import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  COMPLETED_OFFERS,
  INITIAL_PICKUP_POSTS,
  PICKUP_HUBS,
  PRODUCTS,
  SEJONG_DONG_GROUPS,
  type PickupVerificationPost,
} from '../data/config';
import { CameraIcon, CloseIcon, HeartIcon, PinIcon } from './Icons';
import { PickupLightboxModal } from './PickupLightboxModal';

interface PickupGallerySectionProps {
  onShowToast: (msg: string) => void;
}

interface PickupSelectableProduct {
  id: string;
  name: string;
  pickupPlace: string;
  dong: string;
}

const POSTS_STORAGE_KEY = 'sejongdamda_pickup_posts';
const LIKES_STORAGE_KEY = 'sejongdamda_pickup_likes';

const SELECTABLE_PRODUCTS: PickupSelectableProduct[] = [
  ...PRODUCTS.map((p) => ({
    id: p.id,
    name: p.name,
    pickupPlace: p.pickup.place,
    dong: p.dong,
  })),
  ...COMPLETED_OFFERS.map((o) => ({
    id: o.id,
    name: o.name,
    pickupPlace:
      PICKUP_HUBS.find((h) => h.dong === o.dong)?.name ?? `${o.dong} ${o.vendor}`,
    dong: o.dong,
  })),
];

function loadUserPosts(): PickupVerificationPost[] {
  try {
    const raw = window.localStorage.getItem(POSTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PickupVerificationPost =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.productName === 'string' &&
        typeof item.imageUrl === 'string' &&
        typeof item.caption === 'string',
    );
  } catch {
    return [];
  }
}

function loadLikedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

async function compressImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('이미지 읽기에 실패했습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('이미지 읽기에 실패했습니다.'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function PickupGallerySection({ onShowToast }: PickupGallerySectionProps) {
  const [userPosts, setUserPosts] = useState<PickupVerificationPost[]>(loadUserPosts);
  const [likedIds, setLikedIds] = useState<string[]>(loadLikedIds);
  const [activeFilter, setActiveFilter] = useState<string>('전체');
  const [composerOpen, setComposerOpen] = useState<boolean>(false);
  const [inspectedPostId, setInspectedPostId] = useState<string | null>(null);

  // 업로드 폼 상태
  const [selectedProductId, setSelectedProductId] = useState<string>(
    SELECTABLE_PRODUCTS[0].id,
  );
  const [pickupPlace, setPickupPlace] = useState<string>(
    SELECTABLE_PRODUCTS[0].pickupPlace,
  );
  const [dong, setDong] = useState<string>('보람동');
  const [author, setAuthor] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [processingImage, setProcessingImage] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(userPosts));
    } catch {
      onShowToast('저장 공간이 부족해 일부 사진이 임시로만 표시될 수 있어요');
    }
  }, [userPosts, onShowToast]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [likedIds]);

  const allPosts = useMemo(
    () => [...userPosts, ...INITIAL_PICKUP_POSTS],
    [userPosts],
  );

  const filterTabs = useMemo(() => {
    const base = ['전체', '보람동', '나성동', '도담동', '새롬동', '조치원읍'];
    if (userPosts.length > 0) {
      return [...base, '내가 올린 인증'];
    }
    return base;
  }, [userPosts.length]);

  const visiblePosts = useMemo(() => {
    if (activeFilter === '전체') return allPosts;
    if (activeFilter === '내가 올린 인증') {
      return allPosts.filter((p) => p.isUserCreated);
    }
    return allPosts.filter(
      (p) => p.dong === activeFilter || p.pickupPlace.includes(activeFilter),
    );
  }, [allPosts, activeFilter]);

  const handleProductSelect = (productId: string) => {
    setSelectedProductId(productId);
    const found = SELECTABLE_PRODUCTS.find((p) => p.id === productId);
    if (found) {
      setPickupPlace(found.pickupPlace);
    }
  };

  const processSelectedFile = async (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('JPG, PNG, WEBP 등 이미지 파일만 업로드할 수 있어요.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFormError('15MB 이하의 사진을 선택해 주세요.');
      return;
    }

    setFormError('');
    setProcessingImage(true);
    try {
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed);
      setFileName(file.name);
    } catch {
      setFormError('사진을 불러오는 중 문제가 생겼어요. 다른 사진을 시도해 주세요.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void processSelectedFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void processSelectedFile(e.dataTransfer.files?.[0]);
  };

  const resetComposer = () => {
    setPreviewUrl('');
    setFileName('');
    setCaption('');
    setAuthor('');
    setFormError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setFormError('픽업 인증 사진을 먼저 올려 주세요.');
      return;
    }
    const trimmedCaption = caption.trim();
    if (trimmedCaption.length < 3) {
      setFormError('간단한 픽업 소감을 3글자 이상 적어 주세요.');
      return;
    }

    const selectedProduct =
      SELECTABLE_PRODUCTS.find((p) => p.id === selectedProductId) ??
      SELECTABLE_PRODUCTS[0];

    const newPost: PickupVerificationPost = {
      id: `pick-user-${Date.now().toString(36)}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      pickupPlace: pickupPlace.trim() || selectedProduct.pickupPlace,
      dong: dong || '세종시',
      author: author.trim() || '세종 이웃',
      caption: trimmedCaption,
      imageUrl: previewUrl,
      dateLabel: '방금 전',
      likes: 0,
      isUserCreated: true,
    };

    setUserPosts((prev) => [newPost, ...prev]);
    resetComposer();
    setComposerOpen(false);
    setActiveFilter('전체');
    onShowToast('픽업 인증 사진이 갤러리에 공유됐어요!');
  };

  const handleToggleLike = (postId: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(postId);
      return exists ? prev.filter((id) => id !== postId) : [...prev, postId];
    });
  };

  const handleDeletePost = (postId: string) => {
    setUserPosts((prev) => prev.filter((p) => p.id !== postId));
    setLikedIds((prev) => prev.filter((id) => id !== postId));
    if (inspectedPostId === postId) {
      setInspectedPostId(null);
    }
    if (activeFilter === '내가 올린 인증' && userPosts.length <= 1) {
      setActiveFilter('전체');
    }
    onShowToast('올리신 픽업 인증을 삭제했어요');
  };

  const getLikeCount = (post: PickupVerificationPost) =>
    post.likes + (likedIds.includes(post.id) ? 1 : 0);

  return (
    <section
      id="pickup-gallery"
      aria-labelledby="pickup-gallery-title"
      className="scroll-mt-[76px] pt-13 pb-2"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold text-forest-2">
              <span className="inline-flex items-center gap-1.5">
                <CameraIcon className="h-4 w-4 text-terra" />
                픽업 인증 갤러리
              </span>
              <span aria-hidden="true" className="text-line-2">
                ·
              </span>
              <span className="text-muted tabular-nums">
                이웃 인증 {allPosts.length}장
              </span>
            </div>
            <h2
              id="pickup-gallery-title"
              className="mt-1.5 text-[clamp(21px,3.4vw,27px)] font-extrabold leading-[1.25] tracking-[-0.04em] text-ink"
            >
              방금 받아온 우리 동네 픽업 인증
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              픽업 거점에서 수령한 상품 사진을 올리고 이웃들과 신선한 후기를 나눠 보세요.
            </p>
          </div>

          <button
            type="button"
            aria-expanded={composerOpen}
            onClick={() => setComposerOpen((prev) => !prev)}
            className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-[13.5px] font-bold tracking-[-0.02em] transition-all cursor-pointer ${
              composerOpen
                ? 'border border-line-2 bg-white text-ink hover:bg-cream-2'
                : 'bg-terra text-white shadow-terra hover:bg-terra-2 active:translate-y-px'
            }`}
          >
            {composerOpen ? (
              <>
                <CloseIcon className="h-4 w-4" />
                업로드 창 닫기
              </>
            ) : (
              <>
                <CameraIcon className="h-4 w-4" />
                인증 사진 올리기
              </>
            )}
          </button>
        </div>

        {/* 픽업 인증 사진 업로드 패널 */}
        {composerOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-4.5 rounded-[24px] border border-line bg-white p-4.5 shadow-card sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-ink">
                  내 픽업 인증 사진 올리기
                </h3>
                <p className="mt-0.5 text-[12px] text-muted">
                  사진을 선택하면 자동으로 가볍게 최적화되어 이웃 갤러리에 바로 공유됩니다.
                </p>
              </div>
              {previewUrl && (
                <button
                  type="button"
                  onClick={resetComposer}
                  className="text-[12px] font-bold text-muted underline-offset-2 hover:text-ink hover:underline cursor-pointer"
                >
                  초기화
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-5 md:grid-cols-[0.92fr_1.08fr] md:items-start">
              {/* 사진 드래그 & 선택 영역 */}
              <div>
                <input
                  ref={fileInputRef}
                  id="pickup-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {previewUrl ? (
                  <div className="relative overflow-hidden rounded-2xl border border-line bg-cream-3">
                    <img
                      src={previewUrl}
                      alt="업로드할 픽업 인증 사진 미리보기"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-2 border-t border-line bg-cream px-3 py-2 text-[11.5px] text-ink-2">
                      <span className="truncate font-semibold">
                        {fileName || '선택한 인증 사진'}
                      </span>
                      <label
                        htmlFor="pickup-photo-input"
                        className="flex-none font-bold text-forest underline-offset-2 hover:underline cursor-pointer"
                      >
                        다른 사진 선택
                      </label>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="pickup-photo-input"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'border-terra bg-terra-soft/40'
                        : 'border-line-2 bg-cream hover:border-forest-2 hover:bg-cream-2/70'
                    }`}
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-forest shadow-card">
                      <CameraIcon className="h-6 w-6" />
                    </span>
                    <b className="mt-3 text-[14px] font-extrabold tracking-[-0.02em] text-ink">
                      {processingImage
                        ? '사진을 정리하고 있어요...'
                        : '여기를 눌러 픽업 사진을 선택하세요'}
                    </b>
                    <span className="mt-1 text-[12px] text-muted">
                      또는 사진을 끌어다 놓으세요 (JPG · PNG · WEBP)
                    </span>
                  </label>
                )}
              </div>

              {/* 인증 정보 입력 필드 */}
              <div className="grid gap-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="pickup-product-select"
                      className="mb-1 block text-[12px] font-bold text-ink-2"
                    >
                      픽업한 상품
                    </label>
                    <select
                      id="pickup-product-select"
                      value={selectedProductId}
                      onChange={(e) => handleProductSelect(e.target.value)}
                      className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2.5 text-[13px] font-semibold text-ink focus:border-forest-2 focus:outline-none cursor-pointer"
                    >
                      {SELECTABLE_PRODUCTS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pickup-place-input"
                      className="mb-1 block text-[12px] font-bold text-ink-2"
                    >
                      수령 거점
                    </label>
                    <input
                      id="pickup-place-input"
                      type="text"
                      maxLength={32}
                      value={pickupPlace}
                      onChange={(e) => setPickupPlace(e.target.value)}
                      placeholder="예: 보람동 상생장터"
                      className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2.5 text-[13px] text-ink focus:border-forest-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="pickup-dong-select"
                      className="mb-1 block text-[12px] font-bold text-ink-2"
                    >
                      거주 동네
                    </label>
                    <select
                      id="pickup-dong-select"
                      value={dong}
                      onChange={(e) => setDong(e.target.value)}
                      className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2.5 text-[13px] text-ink focus:border-forest-2 focus:outline-none cursor-pointer"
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
                      htmlFor="pickup-author-input"
                      className="mb-1 block text-[12px] font-bold text-ink-2"
                    >
                      닉네임 (선택)
                    </label>
                    <input
                      id="pickup-author-input"
                      type="text"
                      maxLength={12}
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="예: 도담이웃"
                      className="w-full rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2.5 text-[13px] text-ink placeholder:text-[#A79C90] focus:border-forest-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label
                      htmlFor="pickup-caption-input"
                      className="text-[12px] font-bold text-ink-2"
                    >
                      픽업 한 마디 <span className="text-terra">*</span>
                    </label>
                    <span className="text-[11px] font-semibold text-muted tabular-nums">
                      {caption.length}/120
                    </span>
                  </div>
                  <textarea
                    id="pickup-caption-input"
                    rows={3}
                    maxLength={120}
                    value={caption}
                    onChange={(e) => {
                      setCaption(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="포장 상태나 픽업 동선, 받아본 소감을 이웃들과 공유해 주세요."
                    className="w-full resize-none rounded-xl border-[1.5px] border-line-2 bg-white px-3 py-2.5 text-[13px] leading-[1.55] text-ink placeholder:text-[#A79C90] focus:border-forest-2 focus:outline-none"
                  />
                </div>

                {formError && (
                  <p className="text-[12px] font-bold text-danger" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-line-2 bg-white px-4 text-[13px] font-bold text-ink-2 transition-colors hover:bg-cream-2 cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    disabled={processingImage}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-forest px-5 text-[13.5px] font-bold text-white shadow-forest transition-[background,transform] hover:bg-[#173F2F] active:translate-y-px disabled:opacity-60 cursor-pointer"
                  >
                    픽업 인증 등록하기
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* 동네별 / 내 인증 필터 */}
        <div
          className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="픽업 인증 동네 필터"
        >
          {filterTabs.map((tab) => {
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(tab)}
                className={`flex-none whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'border-forest bg-forest text-white shadow-[0_8px_16px_-12px_rgba(31,77,58,0.9)]'
                    : 'border-line bg-white text-ink-2 hover:border-line-2 hover:text-ink'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* 픽업 인증 사진 그리드 */}
        {visiblePosts.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post) => {
              const liked = likedIds.includes(post.id);
              const likeCount = getLikeCount(post);

              return (
                <article
                  key={post.id}
                  className={`group flex flex-col overflow-hidden rounded-[22px] border shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover ${
                    post.isUserCreated
                      ? 'border-terra/35 bg-[#FFF9F4]'
                      : 'border-line bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setInspectedPostId(post.id)}
                    aria-label={`${post.productName} 픽업 인증 사진 크게 보기`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-cream-3 text-left cursor-pointer"
                  >
                    <img
                      src={post.imageUrl}
                      alt={`${post.dong} ${post.author}님의 ${post.productName} 픽업 인증 사진`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                    />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-white drop-shadow">
                      <PinIcon className="h-3.5 w-3.5" />
                      {post.pickupPlace}
                    </span>
                    <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-bold text-white opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100">
                      크게 보기
                    </span>
                    {post.isUserCreated && (
                      <span className="absolute top-3 right-3 rounded-full bg-terra px-2.5 py-0.5 text-[10.5px] font-extrabold text-white shadow-card">
                        내 인증
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted">
                        <span className="font-bold text-forest-2">
                          {post.dong} · {post.author}
                        </span>
                        <span>{post.dateLabel}</span>
                      </div>
                      <h3 className="mt-1 truncate text-[15px] font-extrabold tracking-[-0.03em] text-ink">
                        {post.productName}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-[1.55] text-ink-2">
                        {post.caption}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-line/80 pt-2.5">
                      <button
                        type="button"
                        aria-pressed={liked}
                        onClick={() => handleToggleLike(post.id)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-bold transition-colors cursor-pointer ${
                          liked
                            ? 'border-[#F3C8BE] bg-[#FFF5F3] text-danger'
                            : 'border-line bg-cream text-ink-2 hover:border-line-2 hover:text-ink'
                        }`}
                      >
                        <HeartIcon filled={liked} className="h-3.5 w-3.5" />
                        <span className="tabular-nums">응원 {likeCount}</span>
                      </button>

                      <div className="flex items-center gap-2.5 text-[12px]">
                        <button
                          type="button"
                          onClick={() => setInspectedPostId(post.id)}
                          className="font-bold text-forest-2 underline-offset-2 hover:underline cursor-pointer"
                        >
                          사진 확대
                        </button>
                        {post.isUserCreated && (
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            className="font-bold text-danger underline-offset-2 hover:underline cursor-pointer"
                          >
                            삭제
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-[22px] border border-dashed border-line-2 bg-white px-5 py-10 text-center">
            <p className="text-[13.5px] font-bold text-ink">
              선택한 동네의 픽업 인증 사진이 아직 없어요.
            </p>
            <p className="mt-1 text-[12.5px] text-muted">
              첫 번째 픽업 인증 사진을 올려 이웃들에게 생생한 후기를 전해 보세요!
            </p>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="mt-3.5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-terra px-4 text-[13px] font-bold text-white shadow-terra hover:bg-terra-2 cursor-pointer"
            >
              <CameraIcon className="h-4 w-4" />
              첫 인증 사진 올리기
            </button>
          </div>
        )}
      </div>

      <PickupLightboxModal
        posts={visiblePosts}
        activePostId={inspectedPostId}
        likedIds={likedIds}
        onClose={() => setInspectedPostId(null)}
        onSelectPost={setInspectedPostId}
        onToggleLike={handleToggleLike}
        onDeletePost={handleDeletePost}
      />
    </section>
  );
}
