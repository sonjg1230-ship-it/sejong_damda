import type {
  CategoryRecommendationAlert,
  ParticipationRecord,
  ParticipationStatus,
  Product,
} from '../data/config';
import { discountPct, won } from '../utils/helpers';
import {
  getNextStatus,
  getStatusDisplay,
  type NotificationPermissionState,
} from '../utils/notifications';
import { BellIcon, CheckIcon, ClockIcon, HeartIcon, PinIcon, TagIcon } from './Icons';
import { ModalShell } from './ModalShell';

interface NotificationsModalProps {
  open: boolean;
  participations: ParticipationRecord[];
  categoryAlerts: CategoryRecommendationAlert[];
  categoryAlertsEnabled: boolean;
  wishlistCount: number;
  permission: NotificationPermissionState;
  onClose: () => void;
  onRequestPermission: () => Promise<NotificationPermissionState>;
  onSendTestNotification: () => void;
  onToggleCategoryAlerts: () => void;
  onTriggerCategoryAlertDemo: () => void;
  onMarkCategoryAlertRead: (alertId: string) => void;
  onJoinRecommendedProduct: (product: Product, alertId: string) => void;
  onUpdateStatus: (receipt: string, nextStatus: ParticipationStatus) => void;
  onMarkAllRead: () => void;
}

export function NotificationsModal({
  open,
  participations,
  categoryAlerts,
  categoryAlertsEnabled,
  wishlistCount,
  permission,
  onClose,
  onRequestPermission,
  onSendTestNotification,
  onToggleCategoryAlerts,
  onTriggerCategoryAlertDemo,
  onMarkCategoryAlertRead,
  onJoinRecommendedProduct,
  onUpdateStatus,
  onMarkAllRead,
}: NotificationsModalProps) {
  const participationUnread = participations.filter((item) => item.unread).length;
  const categoryUnread = categoryAlerts.filter((item) => item.unread).length;
  const unreadCount = participationUnread + categoryUnread;
  const totalCount = participations.length + categoryAlerts.length;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      kicker="공구 진행 · 맞춤 추천 알림"
      title={`내 공구 알림 (${totalCount})`}
      titleId="notifications-title"
      descId="notifications-desc"
      scrollKey={`notif-${participations.length}-${categoryAlerts.length}`}
    >
      <div className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
        <p className="sr-only" id="notifications-desc">
          참여한 공구의 성사·픽업 상태와 찜한 상품 기반의 신규 공구 알림을 확인할 수 있습니다.
        </p>

        {/* 데스크탑 푸시 알림 & 찜 기반 알림 설정 카드 */}
        <div className="rounded-2xl border border-line bg-cream p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-xl ${
                  permission === 'granted'
                    ? 'bg-forest-soft text-forest'
                    : 'bg-terra-soft text-terra-2'
                }`}
                aria-hidden="true"
              >
                {permission === 'granted' ? (
                  <CheckIcon className="h-4.5 w-4.5" />
                ) : (
                  <BellIcon className="h-4.5 w-4.5" />
                )}
              </span>
              <div>
                <b className="block text-[13.5px] font-extrabold tracking-[-0.02em] text-ink">
                  데스크탑 푸시 · 맞춤 추천 알림
                </b>
                <p className="mt-0.5 text-[11.5px] leading-[1.5] text-ink-2">
                  {permission === 'granted' &&
                    '공구 성사·픽업 준비와 찜한 카테고리 새 공구 오픈 소식을 바로 알려드려요.'}
                  {permission === 'default' &&
                    '알림 권한을 허용하면 공구 성사, 픽업 준비, 찜 취향 새 공구 소식을 바로 받을 수 있어요.'}
                  {permission === 'denied' &&
                    '브라우저 설정에서 알림이 차단되어 있어요. 화면 내 배지로 소식을 알려드릴게요.'}
                  {permission === 'unsupported' &&
                    '현재 환경에서는 브라우저 푸시를 지원하지 않아 화면 내 상태 배지로 알려드려요.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {permission === 'default' && (
              <button
                type="button"
                onClick={onRequestPermission}
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-[10px] bg-forest px-3.5 text-[12.5px] font-bold text-white shadow-forest transition-colors hover:bg-[#173F2F] cursor-pointer"
              >
                데스크탑 알림 켜기
              </button>
            )}
            {permission === 'granted' && (
              <button
                type="button"
                onClick={onSendTestNotification}
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-[10px] border border-line-2 bg-white px-3.5 text-[12.5px] font-bold text-ink transition-colors hover:bg-cream-2 cursor-pointer"
              >
                테스트 알림 보내기
              </button>
            )}
            <button
              type="button"
              aria-pressed={categoryAlertsEnabled}
              onClick={onToggleCategoryAlerts}
              className={`inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3 text-[12px] font-bold transition-colors cursor-pointer ${
                categoryAlertsEnabled
                  ? 'border-forest/25 bg-forest-soft text-forest'
                  : 'border-line-2 bg-white text-muted'
              }`}
            >
              <HeartIcon filled={categoryAlertsEnabled} className="h-3.5 w-3.5" />
              찜 취향 알림 {categoryAlertsEnabled ? 'ON' : 'OFF'}
            </button>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-[10px] border border-line-2 bg-white px-3.5 text-[12.5px] font-bold text-ink-2 transition-colors hover:bg-cream-2 cursor-pointer"
              >
                모두 읽음 처리 ({unreadCount})
              </button>
            )}
          </div>
        </div>

        {/* 1) 찜한 상품 기반 유사 카테고리 신규 공구 알림 */}
        <div className="mt-4.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-extrabold tracking-[-0.02em] text-ink">
                찜 취향 신규 공구 알림
              </h3>
              {categoryUnread > 0 && (
                <span className="rounded-full bg-terra px-2 py-0.5 text-[10.5px] font-extrabold text-white tabular-nums">
                  {categoryUnread}건 새 알림
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onTriggerCategoryAlertDemo}
              className="inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-terra/30 bg-terra-soft/75 px-2.5 text-[11.5px] font-bold text-terra-2 transition-colors hover:bg-terra-soft cursor-pointer"
            >
              <TagIcon className="h-3.5 w-3.5" />
              유사 새 공구 알림 테스트
            </button>
          </div>

          {categoryAlerts.length > 0 ? (
            <div className="mt-2.5 grid gap-2.5">
              {categoryAlerts.map((alert) => {
                const p = alert.product;
                return (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      alert.unread
                        ? 'border-terra/40 bg-[#FFF9F4]'
                        : 'border-line bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={p.img}
                        alt={p.name}
                        width={56}
                        height={56}
                        className="h-14 w-14 flex-none rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-terra-soft px-2.5 py-0.5 text-[11px] font-extrabold text-terra-2">
                            <TagIcon className="h-3 w-3" />
                            찜한 &lsquo;{alert.matchedCategory}&rsquo; 추천
                          </span>
                          <div className="flex items-center gap-1.5">
                            {alert.unread && (
                              <span className="rounded-full bg-terra px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                                NEW
                              </span>
                            )}
                            <span className="rounded-full bg-forest-soft px-2 py-0.5 text-[10.5px] font-extrabold text-forest">
                              신규오픈
                            </span>
                          </div>
                        </div>

                        <b className="mt-1 block truncate text-[14.5px] font-extrabold tracking-[-0.03em] text-ink">
                          {p.name}
                        </b>
                        <p className="mt-0.5 text-[11.5px] leading-[1.45] text-ink-2">
                          {alert.reason}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5 text-[12.5px] tabular-nums">
                            <strong className="font-extrabold text-ink">{won(p.price)}</strong>
                            <span className="text-[11.5px] font-extrabold text-terra">
                              {discountPct(p)}%
                            </span>
                            <span className="text-[11px] text-muted">
                              · {p.dong} · {p.deadline} 마감
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {alert.unread && (
                              <button
                                type="button"
                                onClick={() => onMarkCategoryAlertRead(alert.id)}
                                className="inline-flex h-8 items-center justify-center rounded-lg border border-line-2 bg-white px-2.5 text-[11px] font-bold text-ink-2 hover:bg-cream-2 cursor-pointer"
                              >
                                확인
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onJoinRecommendedProduct(p, alert.id)}
                              className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-lg bg-forest px-3 text-[11.5px] font-bold text-white transition-colors hover:bg-[#173F2F] cursor-pointer"
                            >
                              바로 참여하기
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-2.5 rounded-2xl border border-dashed border-line-2 bg-cream px-4 py-4 text-center">
              <p className="text-[12px] leading-[1.6] text-ink-2">
                {wishlistCount > 0
                  ? '찜한 카테고리의 신규 공구가 열리면 이곳과 헤더 알림 배지로 바로 알려드려요. 위 테스트 버튼으로 미리 체험해 볼 수 있습니다.'
                  : '관심 있는 상품의 하트(♥) 버튼을 누르면, 선호 카테고리를 분석해 비슷한 새 공구가 열릴 때 알림을 보내드려요.'}
              </p>
            </div>
          )}
        </div>

        {/* 2) 참여 공구 상태 목록 */}
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-[14px] font-extrabold tracking-[-0.02em] text-ink">
            참여 중인 공구 상태 ({participations.length})
          </h3>

          {participations.length > 0 ? (
            <div className="mt-2.5 grid gap-3">
              {participations.map((item) => {
                const statusMeta = getStatusDisplay(item.status, item.receive);
                const nextStatus = getNextStatus(item.status);
                const nextMeta = getStatusDisplay(nextStatus, item.receive);

                return (
                  <div
                    key={item.receipt}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      item.unread
                        ? 'border-terra/40 bg-[#FFF9F4]'
                        : 'border-line bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={item.img}
                        alt={item.productName}
                        width={56}
                        height={56}
                        className="h-14 w-14 flex-none rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-muted">
                            {item.receipt}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {item.unread && (
                              <span className="rounded-full bg-terra px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                                NEW
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${statusMeta.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                                aria-hidden="true"
                              />
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>

                        <b className="mt-1 block truncate text-[14.5px] font-extrabold tracking-[-0.03em] text-ink">
                          {item.productName}
                        </b>
                        <p className="mt-0.5 text-[11.5px] text-ink-2">
                          {item.qty}개 · {item.total} ·{' '}
                          {item.receive === 'delivery' ? '단지 배송' : '매장 픽업'}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 rounded-xl bg-cream px-3 py-2 text-[11.5px] leading-[1.5] text-ink-2">
                      {statusMeta.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="inline-flex items-center gap-1">
                          <PinIcon className="h-3 w-3 text-forest-2" />
                          {item.pickupPlace}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ClockIcon className="h-3 w-3 text-forest-2" />
                          {item.pickupTime}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onUpdateStatus(item.receipt, nextStatus)}
                        className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-lg border border-line-2 bg-cream px-2.5 text-[11px] font-bold text-ink transition-colors hover:bg-cream-2 cursor-pointer"
                      >
                        {nextStatus === 'waiting'
                          ? '모집 중으로 초기화'
                          : `${nextMeta.label} 알림 테스트`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-2.5 rounded-2xl border border-dashed border-line-2 bg-white px-5 py-7 text-center">
              <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-cream text-forest">
                <BellIcon className="h-5 w-5" />
              </div>
              <h4 className="mt-2.5 text-[14.5px] font-extrabold tracking-[-0.03em] text-ink">
                아직 참여한 공구가 없어요
              </h4>
              <p className="mt-1 text-[12px] leading-[1.6] text-muted">
                공구 참여 신청을 남기시면 이곳에서 성사·픽업 준비 상태 배지를 확인할 수 있어요.
              </p>
              <a
                href="#offers"
                onClick={onClose}
                className="mt-3.5 inline-flex h-9 items-center justify-center rounded-xl bg-forest px-4 text-[12.5px] font-bold text-white shadow-forest transition-colors hover:bg-[#173F2F]"
              >
                공구 참여하러 가기
              </a>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
