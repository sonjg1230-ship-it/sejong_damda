/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AdCouponModal } from './components/AdCouponModal';
import { FloatingActions } from './components/FloatingActions';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorksSection } from './components/HowItWorksSection';
import { JoinModal } from './components/JoinModal';
import { NeighborReviewsSection } from './components/NeighborReviewsSection';
import { NotificationsModal } from './components/NotificationsModal';
import { OffersSection } from './components/OffersSection';
import { PartnerAdsSection } from './components/PartnerAdsSection';
import { PartnerBannerSection } from './components/PartnerBannerSection';
import { PartnerModal } from './components/PartnerModal';
import { PickupGallerySection } from './components/PickupGallerySection';
import { PickupMapSection } from './components/PickupMapSection';
import { Toast } from './components/Toast';
import { WishlistModal } from './components/WishlistModal';
import {
  CONFIG,
  PRODUCTS,
  UPCOMING_CATEGORY_OFFERS,
  type CategoryRecommendationAlert,
  type ParticipationRecord,
  type ParticipationStatus,
  type PartnerAd,
  type Product,
} from './data/config';
import { isDemoMode } from './utils/helpers';
import {
  getNotificationPermission,
  getStatusDisplay,
  requestDesktopNotificationPermission,
  sendDesktopNotification,
  type NotificationPermissionState,
} from './utils/notifications';
import { buildCategoryRecommendationAlert } from './utils/recommendations';

const WISHLIST_STORAGE_KEY = 'sejongdamda_wishlist';
const PARTICIPATIONS_STORAGE_KEY = 'sejongdamda_participations';
const CATEGORY_ALERTS_STORAGE_KEY = 'sejongdamda_category_alerts';
const CATEGORY_ALERTS_ENABLED_KEY = 'sejongdamda_category_alerts_enabled';

function loadWishlistFromStorage(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set([
      ...PRODUCTS.map((p) => p.id),
      ...UPCOMING_CATEGORY_OFFERS.map((p) => p.id),
    ]);
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

function loadParticipationsFromStorage(): ParticipationRecord[] {
  try {
    const raw = window.localStorage.getItem(PARTICIPATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ParticipationRecord =>
        Boolean(item) &&
        typeof item.receipt === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.productName === 'string',
    );
  } catch {
    return [];
  }
}

function loadCategoryAlertsFromStorage(): CategoryRecommendationAlert[] {
  try {
    const raw = window.localStorage.getItem(CATEGORY_ALERTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CategoryRecommendationAlert =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.matchedCategory === 'string' &&
        Boolean(item.product) &&
        typeof item.product.id === 'string',
    );
  } catch {
    return [];
  }
}

function loadCategoryAlertsEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(CATEGORY_ALERTS_ENABLED_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [partnerModalState, setPartnerModalState] = useState<{ open: boolean; type: string }>({
    open: false,
    type: '',
  });
  const [selectedAd, setSelectedAd] = useState<PartnerAd | null>(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(loadWishlistFromStorage);
  const [participations, setParticipations] = useState<ParticipationRecord[]>(
    loadParticipationsFromStorage,
  );
  const [categoryAlerts, setCategoryAlerts] = useState<CategoryRecommendationAlert[]>(
    loadCategoryAlertsFromStorage,
  );
  const [categoryAlertsEnabled, setCategoryAlertsEnabled] = useState<boolean>(
    loadCategoryAlertsEnabled,
  );
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>(getNotificationPermission);
  const [toastState, setToastState] = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  });

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastState({ message, visible: true });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastState((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PARTICIPATIONS_STORAGE_KEY, JSON.stringify(participations));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [participations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CATEGORY_ALERTS_STORAGE_KEY, JSON.stringify(categoryAlerts));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [categoryAlerts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CATEGORY_ALERTS_ENABLED_KEY,
        String(categoryAlertsEnabled),
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [categoryAlertsEnabled]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists
        ? wishlistIds.filter((id) => id !== productId)
        : [...wishlistIds, productId];
      setWishlistIds(next);

      if (exists) {
        showToast('관심 목록에서 뺐어요');
        return;
      }

      if (categoryAlertsEnabled) {
        const newAlert = buildCategoryRecommendationAlert(
          next,
          categoryAlerts.map((a) => a.product.id),
        );
        if (newAlert) {
          setCategoryAlerts((prev) => [newAlert, ...prev]);
          sendDesktopNotification(
            `[${CONFIG.BRAND_NAME}] 찜한 '${newAlert.matchedCategory}' 새 공구 오픈`,
            `${newAlert.product.name} · ${newAlert.reason}`,
            newAlert.id,
          );
          showToast(
            `관심 목록 저장 · '${newAlert.matchedCategory}' 새 공구 알림 도착!`,
          );
          return;
        }
      }

      showToast('관심 목록에 저장했어요');
    },
    [wishlistIds, categoryAlertsEnabled, categoryAlerts, showToast],
  );

  const handleRequestNotificationPermission = useCallback(async () => {
    const result = await requestDesktopNotificationPermission();
    setNotificationPermission(result);
    if (result === 'granted') {
      sendDesktopNotification(
        `${CONFIG.BRAND_NAME} 알림 설정 완료`,
        '이제 공구 성사와 픽업 준비 소식을 데스크탑 알림으로 바로 받아보실 수 있어요.',
        'sejongdamda-welcome',
      );
      showToast('데스크탑 알림이 켜졌어요');
    } else if (result === 'denied') {
      showToast('알림이 차단되어 있어 화면 내 배지로 알려드릴게요');
    }
    return result;
  }, [showToast]);

  const handleParticipationCreated = useCallback((record: ParticipationRecord) => {
    setParticipations((prev) => [record, ...prev]);
  }, []);

  const handleUpdateParticipationStatus = useCallback(
    (receipt: string, nextStatus: ParticipationStatus) => {
      const target = participations.find((item) => item.receipt === receipt);
      if (!target) return;

      setParticipations((prev) =>
        prev.map((item) =>
          item.receipt === receipt
            ? {
                ...item,
                status: nextStatus,
                unread: nextStatus !== 'waiting',
                updatedAt: Date.now(),
              }
            : item,
        ),
      );

      const meta = getStatusDisplay(nextStatus, target.receive);
      if (nextStatus === 'waiting') {
        showToast(`${target.productName} 상태를 모집 중으로 초기화했어요`);
      } else {
        const title = `[${CONFIG.BRAND_NAME}] ${target.productName} ${meta.label}`;
        const body =
          nextStatus === 'ready'
            ? `${target.pickupPlace} (${target.pickupTime})에서 수령하실 수 있어요.`
            : '목표 인원이 달성되어 공구가 성사되었어요!';
        sendDesktopNotification(title, body, `sejong-${target.receipt}-${nextStatus}`);
        showToast(`${target.productName} · ${meta.label}`);
      }
    },
    [participations, showToast],
  );

  const handleSendTestNotification = useCallback(() => {
    const sent = sendDesktopNotification(
      `[${CONFIG.BRAND_NAME}] 픽업 준비 완료 예시 알림`,
      '보람동 상생장터에서 설향 딸기 2kg 픽업 준비가 완료되었습니다.',
      `sejong-test-${Date.now()}`,
    );
    showToast(
      sent
        ? '테스트 데스크탑 알림을 보냈어요'
        : '브라우저 알림 권한을 먼저 허용해 주세요',
    );
  }, [showToast]);

  const handleMarkAllRead = useCallback(() => {
    setParticipations((prev) => prev.map((item) => ({ ...item, unread: false })));
    setCategoryAlerts((prev) => prev.map((item) => ({ ...item, unread: false })));
    showToast('모든 알림을 확인했어요');
  }, [showToast]);

  const handleToggleCategoryAlerts = useCallback(() => {
    const nextEnabled = !categoryAlertsEnabled;
    setCategoryAlertsEnabled(nextEnabled);

    if (nextEnabled && wishlistIds.length > 0) {
      const pendingAlert = buildCategoryRecommendationAlert(
        wishlistIds,
        categoryAlerts.map((a) => a.product.id),
      );
      if (pendingAlert) {
        setCategoryAlerts((prev) => [pendingAlert, ...prev]);
        sendDesktopNotification(
          `[${CONFIG.BRAND_NAME}] 찜한 '${pendingAlert.matchedCategory}' 새 공구 오픈`,
          pendingAlert.reason,
          pendingAlert.id,
        );
        showToast(`찜 취향 알림 ON · '${pendingAlert.matchedCategory}' 새 공구 알림 도착!`);
        return;
      }
    }

    showToast(
      nextEnabled
        ? '찜 기반 유사 카테고리 새 공구 알림을 켰어요'
        : '찜 기반 새 공구 알림을 껐어요',
    );
  }, [categoryAlertsEnabled, wishlistIds, categoryAlerts, showToast]);

  const handleTriggerCategoryAlertDemo = useCallback(() => {
    if (wishlistIds.length === 0) {
      showToast('먼저 상품 카드의 하트(♥)를 눌러 관심 상품을 1개 이상 찜해 주세요');
      return;
    }

    const alert = buildCategoryRecommendationAlert(
      wishlistIds,
      categoryAlerts.map((a) => a.product.id),
      { allowRepeat: true },
    );

    if (!alert) {
      showToast('찜하신 상품군과 매칭할 수 있는 신규 공구를 찾지 못했어요');
      return;
    }

    setCategoryAlerts((prev) => [
      alert,
      ...prev.filter((item) => item.product.id !== alert.product.id),
    ]);
    sendDesktopNotification(
      `[${CONFIG.BRAND_NAME}] 찜한 '${alert.matchedCategory}' 새 공구 오픈!`,
      `${alert.product.name} · ${alert.reason}`,
      alert.id,
    );
    showToast(`'${alert.matchedCategory}' 신규 추천 공구 알림을 보냈어요`);
  }, [wishlistIds, categoryAlerts, showToast]);

  const handleMarkCategoryAlertRead = useCallback((alertId: string) => {
    setCategoryAlerts((prev) =>
      prev.map((item) => (item.id === alertId ? { ...item, unread: false } : item)),
    );
  }, []);

  const handleJoinRecommendedProduct = useCallback(
    (product: Product, alertId: string) => {
      handleMarkCategoryAlertRead(alertId);
      setNotificationsOpen(false);
      setSelectedProduct(product);
    },
    [handleMarkCategoryAlertRead],
  );

  useEffect(() => {
    document.title = `${CONFIG.BRAND_NAME} — ${CONFIG.BRAND_SUB}`;
    if (isDemoMode) {
      console.info('[세종담다] 폼 주소가 설정되지 않아 데모 모드로 동작합니다.');
    }

    const onScroll = () => {
      setScrolled(window.scrollY > 6);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const openPartner = useCallback((type = '') => {
    setPartnerModalState({ open: true, type });
  }, []);

  const closePartner = useCallback(() => {
    setPartnerModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const participationUnread = participations.filter((p) => p.unread).length;
  const categoryUnreadCount = categoryAlerts.filter((a) => a.unread).length;
  const unreadCount = participationUnread + categoryUnreadCount;

  return (
    <>
      <a
        href="#offers"
        className="fixed -top-16 left-3 z-[200] rounded-[10px] bg-forest px-4 py-2.5 text-sm font-bold text-white transition-[top] duration-200 focus:top-3"
      >
        공구 목록으로 바로가기
      </a>

      <Header
        scrolled={scrolled}
        wishlistCount={wishlistIds.length}
        unreadCount={unreadCount}
        categoryUnreadCount={categoryUnreadCount}
        participationCount={participations.length}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />

      <main id="main">
        <Hero onOpenPartner={openPartner} />
        <OffersSection
          wishlistIds={wishlistIds}
          participations={participations}
          categoryAlerts={categoryAlerts}
          onToggleWishlist={toggleWishlist}
          onJoinProduct={setSelectedProduct}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onShowToast={showToast}
        />
        <PickupMapSection onJoinProduct={setSelectedProduct} />
        <PartnerAdsSection onOpenAd={setSelectedAd} onOpenPartner={openPartner} />
        <NeighborReviewsSection onShowToast={showToast} />
        <PickupGallerySection onShowToast={showToast} />
        <HowItWorksSection />
        <PartnerBannerSection onOpenPartner={openPartner} />
      </main>

      <Footer />

      <JoinModal
        product={selectedProduct}
        notificationPermission={notificationPermission}
        onRequestNotificationPermission={handleRequestNotificationPermission}
        onParticipationCreated={handleParticipationCreated}
        onClose={() => setSelectedProduct(null)}
        onShowToast={showToast}
      />

      <PartnerModal
        open={partnerModalState.open}
        initialType={partnerModalState.type}
        onClose={closePartner}
        onShowToast={showToast}
      />

      <AdCouponModal
        ad={selectedAd}
        onClose={() => setSelectedAd(null)}
        onShowToast={showToast}
        onOpenPartnerFromAd={() => {
          setSelectedAd(null);
          openPartner('동네 배너·카드 광고');
        }}
      />

      <WishlistModal
        open={wishlistOpen}
        wishlistIds={wishlistIds}
        categoryAlertsEnabled={categoryAlertsEnabled}
        categoryUnreadCount={categoryUnreadCount}
        onClose={() => setWishlistOpen(false)}
        onToggleWishlist={toggleWishlist}
        onToggleCategoryAlerts={handleToggleCategoryAlerts}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onJoinProduct={setSelectedProduct}
      />

      <NotificationsModal
        open={notificationsOpen}
        participations={participations}
        categoryAlerts={categoryAlerts}
        categoryAlertsEnabled={categoryAlertsEnabled}
        wishlistCount={wishlistIds.length}
        permission={notificationPermission}
        onClose={() => setNotificationsOpen(false)}
        onRequestPermission={handleRequestNotificationPermission}
        onSendTestNotification={handleSendTestNotification}
        onToggleCategoryAlerts={handleToggleCategoryAlerts}
        onTriggerCategoryAlertDemo={handleTriggerCategoryAlertDemo}
        onMarkCategoryAlertRead={handleMarkCategoryAlertRead}
        onJoinRecommendedProduct={handleJoinRecommendedProduct}
        onUpdateStatus={handleUpdateParticipationStatus}
        onMarkAllRead={handleMarkAllRead}
      />

      <FloatingActions onOpenPartner={openPartner} />

      <Toast message={toastState.message} visible={toastState.visible} />
    </>
  );
}
