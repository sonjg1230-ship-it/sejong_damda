import { useMemo, useState } from 'react';
import { PRODUCTS, type Product } from '../data/config';
import { won } from '../utils/helpers';

interface DongStat {
  dong: string;
  fillClass: string;
  swatchClass: string;
  totalPeople: number;
  totalTarget: number;
  remaining: number;
  rate: number;
  sharePct: number;
  products: Product[];
  bestProduct: Product;
}

interface DongParticipationChartProps {
  products?: Product[];
  activeDong: string;
  onSelectDong: (dong: string) => void;
  onJoinProduct: (product: Product) => void;
}

const DONG_STYLES: Record<string, { fillClass: string; swatchClass: string }> = {
  나성동: { fillClass: 'fill-terra', swatchClass: 'bg-terra' },
  아름동: { fillClass: 'fill-forest', swatchClass: 'bg-forest' },
  보람동: { fillClass: 'fill-amber', swatchClass: 'bg-amber' },
  도담동: { fillClass: 'fill-forest-2', swatchClass: 'bg-forest-2' },
  조치원읍: { fillClass: 'fill-danger', swatchClass: 'bg-danger' },
  새롬동: { fillClass: 'fill-[#7C6A58]', swatchClass: 'bg-[#7C6A58]' },
};

const FALLBACK_STYLES = [
  { fillClass: 'fill-forest', swatchClass: 'bg-forest' },
  { fillClass: 'fill-terra', swatchClass: 'bg-terra' },
  { fillClass: 'fill-amber', swatchClass: 'bg-amber' },
  { fillClass: 'fill-forest-2', swatchClass: 'bg-forest-2' },
  { fillClass: 'fill-danger', swatchClass: 'bg-danger' },
  { fillClass: 'fill-[#7C6A58]', swatchClass: 'bg-[#7C6A58]' },
];

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function createDonutSlicePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = endAngle - startAngle;
  if (sweep >= 359.99) {
    const topOuter = polarToCartesian(cx, cy, outerR, 0);
    const bottomOuter = polarToCartesian(cx, cy, outerR, 180);
    const topInner = polarToCartesian(cx, cy, innerR, 0);
    const bottomInner = polarToCartesian(cx, cy, innerR, 180);
    return [
      `M ${topOuter.x} ${topOuter.y}`,
      `A ${outerR} ${outerR} 0 1 1 ${bottomOuter.x} ${bottomOuter.y}`,
      `A ${outerR} ${outerR} 0 1 1 ${topOuter.x} ${topOuter.y}`,
      `M ${topInner.x} ${topInner.y}`,
      `A ${innerR} ${innerR} 0 1 0 ${bottomInner.x} ${bottomInner.y}`,
      `A ${innerR} ${innerR} 0 1 0 ${topInner.x} ${topInner.y}`,
      'Z',
    ].join(' ');
  }

  const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = sweep > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function DongParticipationChart({
  products = PRODUCTS,
  activeDong,
  onSelectDong,
  onJoinProduct,
}: DongParticipationChartProps) {
  const [hoveredDong, setHoveredDong] = useState<string | null>(null);

  const { stats, totalPeopleAll, totalTargetAll } = useMemo(() => {
    const grouped = new Map<string, Product[]>();
    for (const p of products) {
      const list = grouped.get(p.dong) ?? [];
      list.push(p);
      grouped.set(p.dong, list);
    }

    const totalPeopleSum = products.reduce((acc, p) => acc + p.people, 0);
    const totalTargetSum = products.reduce((acc, p) => acc + p.target, 0);

    const rows: DongStat[] = Array.from(grouped.entries())
      .map(([dong, dongProducts], idx) => {
        const totalPeople = dongProducts.reduce((acc, p) => acc + p.people, 0);
        const totalTarget = dongProducts.reduce((acc, p) => acc + p.target, 0);
        const remaining = Math.max(0, totalTarget - totalPeople);
        const rate = totalTarget > 0 ? Math.round((totalPeople / totalTarget) * 100) : 0;
        const sharePct =
          totalPeopleSum > 0 ? Math.round((totalPeople / totalPeopleSum) * 100) : 0;

        const bestProduct = [...dongProducts].sort(
          (a, b) => b.people / b.target - a.people / a.target,
        )[0];
        const palette = DONG_STYLES[dong] ?? FALLBACK_STYLES[idx % FALLBACK_STYLES.length];

        return {
          dong,
          fillClass: palette.fillClass,
          swatchClass: palette.swatchClass,
          totalPeople,
          totalTarget,
          remaining,
          rate,
          sharePct,
          products: dongProducts,
          bestProduct,
        };
      })
      .sort((a, b) => b.totalPeople - a.totalPeople);

    return {
      stats: rows,
      totalPeopleAll: totalPeopleSum,
      totalTargetAll: totalTargetSum,
    };
  }, [products]);

  const slices = useMemo(() => {
    let cursor = 0;
    return stats.map((stat) => {
      const angle = totalPeopleAll > 0 ? (stat.totalPeople / totalPeopleAll) * 360 : 0;
      const startAngle = cursor;
      const endAngle = cursor + angle;
      const midAngle = startAngle + angle / 2;
      cursor = endAngle;

      const midRad = ((midAngle - 90) * Math.PI) / 180;
      return {
        ...stat,
        startAngle,
        endAngle,
        midAngle,
        offsetX: Math.cos(midRad) * 6,
        offsetY: Math.sin(midRad) * 6,
        path: createDonutSlicePath(120, 120, 94, 55, startAngle, endAngle),
      };
    });
  }, [stats, totalPeopleAll]);

  const focusedDongName = hoveredDong ?? (activeDong || null);
  const focusedStat = useMemo(
    () => stats.find((s) => s.dong === focusedDongName) ?? null,
    [stats, focusedDongName],
  );

  // 성사 임박 TOP 추천 공구 (달성률 높은 순)
  const recommendedStat = useMemo(
    () => [...stats].sort((a, b) => b.rate - a.rate)[0] ?? stats[0],
    [stats],
  );

  const previewStat = focusedStat ?? recommendedStat;
  const overallRate =
    totalTargetAll > 0 ? Math.round((totalPeopleAll / totalTargetAll) * 100) : 0;

  return (
    <div
      className="mb-5 rounded-[22px] border border-line bg-white p-4 shadow-card sm:p-5"
      aria-label="세종시 동별 공구 참여 인원 현황"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3.5">
        <div>
          <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-ink sm:text-[17px]">
            동별 공구 참여 현황
          </h3>
          <p className="mt-0.5 text-[12.5px] text-muted">
            파이 조각이나 동네를 누르면 해당 동네 공구만 바로 모아볼 수 있어요.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[12px] font-bold text-ink-2 tabular-nums">
          <span>
            누적 참여 <b className="text-forest">{totalPeopleAll}명</b>
          </span>
          <span aria-hidden="true" className="text-line-2">
            ·
          </span>
          <span>
            전체 달성률 <b className="text-terra-2">{overallRate}%</b>
          </span>
          {activeDong && (
            <button
              type="button"
              onClick={() => onSelectDong(activeDong)}
              className="ml-1 rounded-lg border border-line-2 bg-cream px-2.5 py-1 text-[11.5px] font-bold text-ink transition-colors hover:bg-cream-2 cursor-pointer"
            >
              전체 보기
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[230px_1fr_270px] lg:items-center">
        {/* SVG 파이(도넛) 차트 */}
        <div className="relative mx-auto flex w-full max-w-[224px] flex-col items-center">
          <svg
            viewBox="0 0 240 240"
            className="h-[212px] w-[212px] overflow-visible select-none"
            role="img"
            aria-label="세종시 동별 현재 공구 참여 인원 파이 차트"
          >
            {slices.map((slice) => {
              const isSelected = activeDong === slice.dong;
              const isHovered = hoveredDong === slice.dong;
              const isDimmed = Boolean(focusedDongName && focusedDongName !== slice.dong);
              const popOut = isSelected || isHovered;

              return (
                <g
                  key={slice.dong}
                  transform={
                    popOut
                      ? `translate(${slice.offsetX.toFixed(2)}, ${slice.offsetY.toFixed(2)})`
                      : undefined
                  }
                  className="transition-transform duration-200"
                >
                  <path
                    d={slice.path}
                    fillOpacity={isDimmed ? 0.38 : 1}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${slice.dong} 참여 ${slice.totalPeople}명 (${slice.sharePct}%, 목표 달성 ${slice.rate}%)`}
                    onMouseEnter={() => setHoveredDong(slice.dong)}
                    onMouseLeave={() => setHoveredDong(null)}
                    onFocus={() => setHoveredDong(slice.dong)}
                    onBlur={() => setHoveredDong(null)}
                    onClick={() => onSelectDong(slice.dong)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectDong(slice.dong);
                      }
                    }}
                    className={`${slice.fillClass} cursor-pointer transition-opacity duration-150 focus:outline-none`}
                  />
                </g>
              );
            })}

            {/* 중앙 요약 텍스트 */}
            <g className="pointer-events-none">
              <text
                x="120"
                y="108"
                textAnchor="middle"
                className="fill-[#8B8177] text-[11px] font-bold"
              >
                {focusedStat ? `${focusedStat.dong} 참여` : '총 참여 인원'}
              </text>
              <text
                x="120"
                y="131"
                textAnchor="middle"
                className="fill-[#23201C] text-[22px] font-extrabold tabular-nums"
              >
                {focusedStat ? `${focusedStat.totalPeople}명` : `${totalPeopleAll}명`}
              </text>
              <text
                x="120"
                y="148"
                textAnchor="middle"
                className="fill-[#D96B27] text-[11px] font-bold tabular-nums"
              >
                {focusedStat
                  ? `전체 비중 ${focusedStat.sharePct}%`
                  : `${stats.length}개 동 모집 중`}
              </text>
            </g>
          </svg>
        </div>

        {/* 동별 참여 현황 인터랙티브 범례 */}
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="동별 참여 인원 목록">
          {stats.map((stat) => {
            const isSelected = activeDong === stat.dong;
            const isHovered = hoveredDong === stat.dong;
            const isHot = stat.rate >= 80;

            return (
              <button
                key={stat.dong}
                type="button"
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredDong(stat.dong)}
                onMouseLeave={() => setHoveredDong(null)}
                onClick={() => onSelectDong(stat.dong)}
                className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-terra bg-terra-soft/60 shadow-[inset_0_0_0_1px_#D96B27]'
                    : isHovered
                      ? 'border-line-2 bg-cream-2'
                      : 'border-line bg-cream hover:border-line-2 hover:bg-cream-2/70'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-3 w-3 flex-none rounded-[4px] ${stat.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <b className="truncate text-[13.5px] font-extrabold text-ink">
                        {stat.dong}
                      </b>
                      {isHot && (
                        <span className="text-[10.5px] font-extrabold text-terra-2">
                          성사임박
                        </span>
                      )}
                    </div>
                    <span className="block truncate text-[11.5px] text-muted tabular-nums">
                      달성 {stat.rate}% · {stat.remaining > 0 ? `${stat.remaining}명 남음` : '목표 달성'}
                    </span>
                  </div>
                </div>

                <div className="flex-none text-right tabular-nums">
                  <b className="block text-[14px] font-extrabold text-ink">
                    {stat.totalPeople}명
                  </b>
                  <span className="block text-[11px] font-semibold text-muted">
                    {stat.sharePct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 선택한 동네 / 성사 임박 추천 공구 바로가기 */}
        {previewStat && (
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-cream p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2 text-[11.5px] font-extrabold">
                <span className="text-forest-2">
                  {focusedStat ? `${focusedStat.dong} 참여 가능 공구` : '지금 성사 가장 빠른 공구'}
                </span>
                <span className="text-terra-2 tabular-nums">
                  {previewStat.bestProduct.deadline} 마감
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <img
                  src={previewStat.bestProduct.img}
                  alt={previewStat.bestProduct.name}
                  width={56}
                  height={56}
                  className="h-14 w-14 flex-none rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-[14px] font-extrabold tracking-[-0.02em] text-ink">
                    {previewStat.bestProduct.name}
                  </b>
                  <span className="mt-0.5 block text-[12px] text-ink-2 tabular-nums">
                    {won(previewStat.bestProduct.price)} ·{' '}
                    <b className="text-terra-2">
                      {previewStat.bestProduct.people}/{previewStat.bestProduct.target}명
                    </b>
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted tabular-nums">
                    {previewStat.bestProduct.target - previewStat.bestProduct.people > 0
                      ? `${previewStat.bestProduct.target - previewStat.bestProduct.people}명만 더 모이면 성사돼요`
                      : '목표 인원이 달성됐어요'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => onJoinProduct(previewStat.bestProduct)}
                className="inline-flex h-9 flex-1 items-center justify-center whitespace-nowrap rounded-[10px] bg-forest px-3 text-[12.5px] font-bold text-white transition-colors hover:bg-[#173F2F] cursor-pointer"
              >
                바로 참여하기
              </button>
              <button
                type="button"
                onClick={() => onSelectDong(previewStat.dong)}
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-[10px] border border-line-2 bg-white px-2.5 text-[12px] font-bold text-ink-2 transition-colors hover:bg-cream-2 hover:text-ink cursor-pointer"
              >
                {activeDong === previewStat.dong ? '필터 해제' : `${previewStat.dong}만 보기`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
