import { PICKUP_HUBS, type PickupHub } from '../data/config';

interface SejongPickupMapProps {
  selectedHubId: string;
  primaryHubId?: string;
  onSelectHub: (hub: PickupHub) => void;
  compact?: boolean;
}

const CONTEXT_DONGS = [
  { name: '아름동', x: 118, y: 106 },
  { name: '고운동', x: 64, y: 122 },
  { name: '어진동', x: 244, y: 142 },
  { name: '대평동', x: 186, y: 248 },
  { name: '소담동', x: 356, y: 246 },
];

const LABEL_OFFSETS: Record<string, { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }> = {
  jochiwon: { dx: 16, dy: 4, anchor: 'start' },
  dodam: { dx: 16, dy: 4, anchor: 'start' },
  saerom: { dx: 0, dy: 24, anchor: 'middle' },
  naseong: { dx: 16, dy: 3, anchor: 'start' },
  'boram-market': { dx: -4, dy: 24, anchor: 'middle' },
  'boram-ricecake': { dx: 8, dy: -16, anchor: 'middle' },
};

export function SejongPickupMap({
  selectedHubId,
  primaryHubId,
  onSelectHub,
  compact = false,
}: SejongPickupMapProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-line bg-[#F8F3EA] ${
        compact ? 'p-2' : 'p-3'
      }`}
    >
      <svg
        viewBox="0 0 420 292"
        className={`block h-auto w-full select-none ${compact ? 'max-h-[215px]' : ''}`}
        role="img"
        aria-label="세종시 동네별 공구 픽업 거점 지도"
      >
        <defs>
          <linearGradient id="sejong-river" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#CBE1EC" />
            <stop offset="50%" stopColor="#D7EAF3" />
            <stop offset="100%" stopColor="#CBE1EC" />
          </linearGradient>
          <filter id="pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#23201C" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* 배경 격자 및 세종시 지형 실루엣 */}
        <rect x="0" y="0" width="420" height="292" rx="14" fill="#FAF6EE" />
        <path
          d="M 150 16 L 268 20 L 296 74 L 352 108 L 386 194 L 364 268 L 236 278 L 116 266 L 44 214 L 40 120 L 106 78 Z"
          fill="#F3ECDF"
          stroke="#E4D7C3"
          strokeWidth="1.5"
        />

        {/* 북부 조치원 연결 도로 (1번 국도/BRT 축) */}
        <path
          d="M 210 44 C 208 72, 206 90, 204 114"
          fill="none"
          stroke="#D7C8B2"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M 210 44 C 208 72, 206 90, 204 114"
          fill="none"
          stroke="#FAF7F2"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />

        {/* 행복도시 환상형 BRT 순환도로 */}
        <ellipse
          cx="212"
          cy="176"
          rx="102"
          ry="66"
          fill="none"
          stroke="#DFD1BC"
          strokeWidth="6"
        />
        <ellipse
          cx="212"
          cy="176"
          rx="102"
          ry="66"
          fill="none"
          stroke="#2C6A50"
          strokeOpacity="0.28"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />

        {/* 금강 (Geumgang River) */}
        <path
          d="M 12 222 C 88 214, 152 204, 212 205 C 272 206, 336 196, 408 210"
          fill="none"
          stroke="url(#sejong-river)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M 12 222 C 88 214, 152 204, 212 205 C 272 206, 336 196, 408 210"
          fill="none"
          stroke="#B5D4E3"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />

        {/* 금강 교량 (학나래교·한두리교) */}
        <line x1="176" y1="196" x2="176" y2="215" stroke="#FAF6EE" strokeWidth="4" strokeLinecap="round" />
        <line x1="252" y1="196" x2="252" y2="215" stroke="#FAF6EE" strokeWidth="4" strokeLinecap="round" />

        {/* 지형 워터마크 라벨 */}
        <text
          x="366"
          y="202"
          textAnchor="end"
          fontSize="10"
          fontWeight="700"
          fill="#5D879C"
          letterSpacing="-0.02em"
        >
          금강
        </text>
        <text
          x="212"
          y="162"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill="#9B8E7F"
          opacity="0.7"
        >
          BRT 순환축
        </text>

        {/* 주변 생활권 동네 라벨 */}
        {CONTEXT_DONGS.map((d) => (
          <g key={d.name} opacity="0.72">
            <circle cx={d.x} cy={d.y} r="2.2" fill="#A89B8B" />
            <text
              x={d.x}
              y={d.y - 6}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#8B8177"
            >
              {d.name}
            </text>
          </g>
        ))}

        {/* 픽업 거점 마커 */}
        {PICKUP_HUBS.map((hub) => {
          const isSelected = hub.id === selectedHubId;
          const isPrimary = hub.id === primaryHubId;
          const labelPos = LABEL_OFFSETS[hub.id] ?? { dx: 0, dy: 22, anchor: 'middle' as const };
          const pinColor = isSelected ? '#D96B27' : '#1F4D3A';
          const pillW = hub.shortName.length * 10 + 16;
          const pillX =
            labelPos.anchor === 'middle'
              ? hub.x + labelPos.dx - pillW / 2
              : labelPos.anchor === 'start'
                ? hub.x + labelPos.dx - 6
                : hub.x + labelPos.dx - pillW + 6;
          const pillY = hub.y + labelPos.dy - 12;

          return (
            <g
              key={hub.id}
              role="button"
              tabIndex={0}
              aria-label={`${hub.dong} ${hub.name} 픽업 거점 선택`}
              aria-pressed={isSelected}
              onClick={() => onSelectHub(hub)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectHub(hub);
                }
              }}
              className="cursor-pointer outline-none"
            >
              {/* 선택 펄스 링 */}
              {isSelected && (
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r="17"
                  fill="#D96B27"
                  fillOpacity="0.18"
                  stroke="#D96B27"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
              )}

              {/* 핀 본체 */}
              <g filter="url(#pin-shadow)">
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isSelected ? 10 : 8}
                  fill={pinColor}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <circle cx={hub.x} cy={hub.y} r={isSelected ? 3.5 : 2.5} fill="#FAF7F2" />
              </g>

              {/* 라벨 칩 */}
              <g>
                <rect
                  x={pillX}
                  y={pillY}
                  width={pillW}
                  height="18"
                  rx="9"
                  fill={isSelected ? '#23201C' : '#FFFFFF'}
                  fillOpacity={isSelected ? 0.94 : 0.92}
                  stroke={isSelected ? '#23201C' : '#DCCEB9'}
                  strokeWidth="1"
                />
                <text
                  x={pillX + pillW / 2}
                  y={pillY + 12.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isSelected || isPrimary ? '800' : '700'}
                  fill={isSelected ? '#FFFFFF' : '#23201C'}
                >
                  {hub.shortName}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* 범례 */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-2">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <span className="h-2.5 w-2.5 rounded-full bg-terra" aria-hidden="true" />
            선택 거점
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-muted">
            <span className="h-2.5 w-2.5 rounded-full bg-forest" aria-hidden="true" />
            픽업 가능 거점 ({PICKUP_HUBS.length}곳)
          </span>
        </div>
        <span className="text-[10.5px] text-muted">거점을 눌러 위치를 확인하세요</span>
      </div>
    </div>
  );
}
