import { useMemo, useState } from 'react';
import { PICKUP_HUBS, PRODUCTS, type PickupHub, type Product } from '../data/config';
import { won } from '../utils/helpers';
import { ClockIcon, PinIcon, TruckIcon } from './Icons';
import { SejongPickupMap } from './SejongPickupMap';

interface PickupMapSectionProps {
  onJoinProduct: (product: Product) => void;
}

export function PickupMapSection({ onJoinProduct }: PickupMapSectionProps) {
  const [selectedHubId, setSelectedHubId] = useState<string>(PICKUP_HUBS[0].id);

  const selectedHub: PickupHub = useMemo(
    () => PICKUP_HUBS.find((h) => h.id === selectedHubId) ?? PICKUP_HUBS[0],
    [selectedHubId],
  );

  const hubProducts = useMemo(
    () => PRODUCTS.filter((p) => selectedHub.productIds.includes(p.id)),
    [selectedHub],
  );

  return (
    <section
      id="pickup-map"
      aria-labelledby="pickup-map-title"
      className="scroll-mt-[76px] pt-11 pb-2"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="rounded-[28px] border border-line bg-white p-5 shadow-card md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3 py-1 text-[11.5px] font-extrabold text-forest">
                세종 6개 거점 픽업 지도
              </span>
              <h2
                id="pickup-map-title"
                className="mt-2.5 text-[clamp(20px,3.2vw,26px)] font-extrabold tracking-[-0.04em] text-ink"
              >
                우리 동네 가까운 픽업 거점을 확인하세요
              </h2>
              <p className="mt-1 text-[13px] text-muted">
                지도 위 거점이나 동네 버튼을 누르면 픽업 장소·주차 안내와 진행 중인 공구를 바로 볼 수 있어요.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
            <SejongPickupMap
              selectedHubId={selectedHub.id}
              onSelectHub={(hub) => setSelectedHubId(hub.id)}
            />

            <div className="flex flex-col gap-3.5">
              {/* 동네별 거점 선택 목록 */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2" role="group" aria-label="픽업 거점 선택">
                {PICKUP_HUBS.map((hub) => {
                  const active = hub.id === selectedHub.id;
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedHubId(hub.id)}
                      className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-terra bg-terra-soft/65 shadow-[inset_0_0_0_1px_#D96B27]'
                          : 'border-line bg-cream hover:border-line-2 hover:bg-cream-2'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-extrabold ${
                          active ? 'text-terra-2' : 'text-forest-2'
                        }`}
                      >
                        {hub.dong}
                      </span>
                      <b className="mt-0.5 line-clamp-1 text-[13px] font-extrabold tracking-[-0.02em] text-ink">
                        {hub.shortName}
                      </b>
                    </button>
                  );
                })}
              </div>

              {/* 선택 거점 상세 정보 */}
              <div className="rounded-2xl border border-line bg-cream p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11.5px] font-extrabold text-terra-2">
                      {selectedHub.dong} 픽업 거점
                    </span>
                    <h3 className="mt-0.5 text-[17px] font-extrabold tracking-[-0.03em] text-ink">
                      {selectedHub.name}
                    </h3>
                  </div>
                </div>

                <div className="mt-3 grid gap-1.5 text-[12.5px] leading-[1.5] text-ink-2">
                  <div className="flex items-start gap-2">
                    <PinIcon className="mt-0.5 h-3.5 w-3.5 flex-none text-forest-2" />
                    <span>
                      <b className="font-bold text-ink">{selectedHub.addressHint}</b>
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ClockIcon className="mt-0.5 h-3.5 w-3.5 flex-none text-forest-2" />
                    <span>{selectedHub.landmark}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <TruckIcon className="mt-0.5 h-3.5 w-3.5 flex-none text-forest-2" />
                    <span>{selectedHub.parkingNote}</span>
                  </div>
                </div>

                {hubProducts.length > 0 && (
                  <div className="mt-3.5 border-t border-dashed border-line-2 pt-3">
                    <span className="text-[11px] font-extrabold text-muted">
                      이 거점에서 수령하는 공구
                    </span>
                    <div className="mt-2 grid gap-2.5">
                      {hubProducts.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5"
                        >
                          <img
                            src={p.img}
                            alt={p.name}
                            width={52}
                            height={52}
                            className="h-13 w-13 flex-none rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <b className="block truncate text-[13.5px] font-extrabold tracking-[-0.02em] text-ink">
                              {p.name}
                            </b>
                            <span className="mt-0.5 block text-[11.5px] text-muted tabular-nums">
                              {won(p.price)} · {p.pickup.time}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onJoinProduct(p)}
                            className="inline-flex h-9 flex-none items-center justify-center whitespace-nowrap rounded-[10px] bg-forest px-3 text-[12.5px] font-bold text-white transition-colors hover:bg-[#173F2F] cursor-pointer"
                          >
                            참여하기
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
