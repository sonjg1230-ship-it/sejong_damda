import type { ParticipationStatus } from '../data/config';

export type NotificationPermissionState = NotificationPermission | 'unsupported';

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestDesktopNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendDesktopNotification(
  title: string,
  body: string,
  tag?: string,
): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }
  try {
    new Notification(title, {
      body,
      icon: '/assets/aistudio/_____e57b2638.png',
      tag,
    });
    return true;
  } catch {
    return false;
  }
}

export function getStatusDisplay(
  status: ParticipationStatus,
  receive: 'pickup' | 'delivery',
): {
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (status) {
    case 'waiting':
      return {
        label: '모집 중',
        shortLabel: '모집 중',
        description: '목표 인원이 모이면 공구 성사 알림을 보내드려요.',
        badgeClass: 'border-line-2 bg-cream-2 text-ink-2',
        dotClass: 'bg-muted',
      };
    case 'confirmed':
      return {
        label: '공구 성사',
        shortLabel: '공구 성사',
        description: '목표 인원이 달성되었어요! 업체에서 상품을 준비 중입니다.',
        badgeClass: 'border-forest/25 bg-forest-soft text-forest',
        dotClass: 'bg-forest',
      };
    case 'ready':
      return {
        label: receive === 'delivery' ? '배송 준비 완료' : '픽업 준비 완료',
        shortLabel: receive === 'delivery' ? '배송 준비' : '픽업 준비',
        description:
          receive === 'delivery'
            ? '단지 배송 출발이 준비되었습니다.'
            : '지정 픽업 장소에서 지금 수령하실 수 있어요.',
        badgeClass: 'border-terra/30 bg-terra-soft text-terra-2',
        dotClass: 'bg-terra',
      };
  }
}

export function getNextStatus(status: ParticipationStatus): ParticipationStatus {
  if (status === 'waiting') return 'confirmed';
  if (status === 'confirmed') return 'ready';
  return 'waiting';
}
