import {
  PRODUCTS,
  UPCOMING_CATEGORY_OFFERS,
  type CategoryRecommendationAlert,
  type Product,
} from '../data/config';

export const RELATED_CATEGORY_MAP: Record<string, string[]> = {
  '과일·농산': ['떡·다과', '빵·디저트'],
  '떡·다과': ['빵·디저트', '과일·농산'],
  '빵·디저트': ['떡·다과', '과일·농산'],
  '공예·체험': ['떡·다과'],
};

export interface CategoryBreakdownItem {
  category: string;
  count: number;
  pct: number;
}

export interface WishlistPreferenceSummary {
  totalSaved: number;
  topCategory: string | null;
  categoryCounts: CategoryBreakdownItem[];
  preferredDongs: string[];
  savedProducts: Product[];
}

export interface RecommendedOffer {
  product: Product;
  score: number;
  matchType: 'exact-category' | 'related-category' | 'same-dong';
  badgeLabel: string;
  reason: string;
}

export function analyzeWishlistPreferences(
  wishlistIds: string[],
  catalog: Product[] = [...PRODUCTS, ...UPCOMING_CATEGORY_OFFERS],
): WishlistPreferenceSummary {
  const savedSet = new Set(wishlistIds);
  const savedProducts = catalog.filter((p) => savedSet.has(p.id));

  if (savedProducts.length === 0) {
    return {
      totalSaved: 0,
      topCategory: null,
      categoryCounts: [],
      preferredDongs: [],
      savedProducts: [],
    };
  }

  const catMap = new Map<string, number>();
  const dongMap = new Map<string, number>();

  for (const item of savedProducts) {
    catMap.set(item.cat, (catMap.get(item.cat) ?? 0) + 1);
    dongMap.set(item.dong, (dongMap.get(item.dong) ?? 0) + 1);
  }

  const categoryCounts: CategoryBreakdownItem[] = Array.from(catMap.entries())
    .map(([category, count]) => ({
      category,
      count,
      pct: Math.round((count / savedProducts.length) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const preferredDongs = Array.from(dongMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([dong]) => dong);

  return {
    totalSaved: savedProducts.length,
    topCategory: categoryCounts[0]?.category ?? null,
    categoryCounts,
    preferredDongs,
    savedProducts,
  };
}

export function getSimilarRecommendations(
  wishlistIds: string[],
  catalog: Product[] = PRODUCTS,
  limit = 6,
): RecommendedOffer[] {
  const prefs = analyzeWishlistPreferences(wishlistIds, [...PRODUCTS, ...UPCOMING_CATEGORY_OFFERS]);
  if (prefs.totalSaved === 0) return [];

  const savedSet = new Set(wishlistIds);
  const exactCatCount = new Map(prefs.categoryCounts.map((c) => [c.category, c.count]));
  const preferredDongSet = new Set(prefs.preferredDongs);
  const relatedCatSources = new Map<string, string>();

  for (const { category } of prefs.categoryCounts) {
    for (const rel of RELATED_CATEGORY_MAP[category] ?? []) {
      if (!exactCatCount.has(rel) && !relatedCatSources.has(rel)) {
        relatedCatSources.set(rel, category);
      }
    }
  }

  const results: RecommendedOffer[] = [];

  for (const candidate of catalog) {
    if (savedSet.has(candidate.id)) continue;

    const exactFreq = exactCatCount.get(candidate.cat) ?? 0;
    const relatedSource = relatedCatSources.get(candidate.cat);
    const sameDong = preferredDongSet.has(candidate.dong);

    if (exactFreq === 0 && !relatedSource && !sameDong) {
      continue;
    }

    let score = 0;
    let matchType: RecommendedOffer['matchType'] = 'same-dong';
    let badgeLabel = `${candidate.dong} 동네 추천`;
    let reason = `찜한 상품과 픽업 권역(${candidate.dong})이 가까워요.`;

    if (exactFreq > 0) {
      score += 12 + exactFreq * 3;
      matchType = 'exact-category';
      badgeLabel = `찜한 '${candidate.cat}' 추천`;
      const sourceNames = prefs.savedProducts
        .filter((s) => s.cat === candidate.cat)
        .map((s) => s.name)
        .slice(0, 2);
      reason = `${sourceNames.join(', ')}과 같은 '${candidate.cat}' 공구예요.`;
    } else if (relatedSource) {
      score += 6;
      matchType = 'related-category';
      badgeLabel = '유사 취향 추천';
      reason = `찜하신 '${relatedSource}'와 함께 인기 있는 '${candidate.cat}' 공구예요.`;
    }

    if (sameDong) {
      score += 3;
    }

    if (candidate.target > 0 && candidate.people / candidate.target >= 0.75) {
      score += 2;
    }

    if (candidate.flag === '신규오픈' || candidate.flag === '신상') {
      score += 2;
    }

    results.push({
      product: candidate,
      score,
      matchType,
      badgeLabel,
      reason,
    });
  }

  return results
    .sort((a, b) => b.score - a.score || b.product.people - a.product.people)
    .slice(0, limit);
}

export function getOfferRecommendationMap(
  wishlistIds: string[],
  catalog: Product[] = PRODUCTS,
): Map<string, RecommendedOffer> {
  const list = getSimilarRecommendations(wishlistIds, catalog, catalog.length);
  return new Map(list.map((item) => [item.product.id, item]));
}

export function buildCategoryRecommendationAlert(
  wishlistIds: string[],
  existingAlertProductIds: string[],
  options?: { allowRepeat?: boolean },
): CategoryRecommendationAlert | null {
  const prefs = analyzeWishlistPreferences(wishlistIds);
  if (prefs.totalSaved === 0) return null;

  const existingSet = new Set(existingAlertProductIds);
  const savedSet = new Set(wishlistIds);

  const exactCategories = new Set(prefs.categoryCounts.map((c) => c.category));
  const relatedCategories = new Map<string, string>();
  for (const { category } of prefs.categoryCounts) {
    for (const rel of RELATED_CATEGORY_MAP[category] ?? []) {
      if (!exactCategories.has(rel) && !relatedCategories.has(rel)) {
        relatedCategories.set(rel, category);
      }
    }
  }

  const candidates = UPCOMING_CATEGORY_OFFERS.filter((offer) => {
    if (savedSet.has(offer.id)) return false;
    if (!options?.allowRepeat && existingSet.has(offer.id)) return false;
    return exactCategories.has(offer.cat) || relatedCategories.has(offer.cat);
  });

  if (candidates.length === 0) return null;

  // Prefer exact category match with highest wishlist frequency
  const catRank = new Map(prefs.categoryCounts.map((c, idx) => [c.category, idx]));
  const sorted = [...candidates].sort((a, b) => {
    const aExact = exactCategories.has(a.cat) ? 0 : 1;
    const bExact = exactCategories.has(b.cat) ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    const aRank = catRank.get(a.cat) ?? 99;
    const bRank = catRank.get(b.cat) ?? 99;
    return aRank - bRank;
  });

  const chosen = sorted[0];
  const isExact = exactCategories.has(chosen.cat);
  const sourceCategory = isExact ? chosen.cat : (relatedCategories.get(chosen.cat) ?? chosen.cat);
  const basedOn = prefs.savedProducts.filter((p) => p.cat === sourceCategory);
  const basedOnNames = basedOn.map((p) => p.name);

  const reason = isExact
    ? `찜하신 '${basedOnNames[0] ?? sourceCategory}'과(와) 같은 '${chosen.cat}' 새 공구가 열렸어요.`
    : `찜하신 '${sourceCategory}' 취향과 어울리는 '${chosen.cat}' 새 공구가 열렸어요.`;

  return {
    id: `rec-${chosen.id}-${Date.now().toString(36)}`,
    product: chosen,
    matchedCategory: chosen.cat,
    basedOnNames,
    reason,
    unread: true,
    createdAt: Date.now(),
  };
}
