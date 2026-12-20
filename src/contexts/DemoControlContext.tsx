import React, { createContext, useContext, useState } from 'react';
import {
  DSM_PRESETS,
  DsmLayoutState,
  DsmPlacements,
  DsmPresetId,
  HomepageSectionId,
} from '../config/dsmLayoutConfig';
import { clearAllVnaSimStorage, readStorage, STORAGE_KEYS, writeStorage } from '../services/storageService';
import { UXMode } from '../types';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export type VersionTier = 'OLD' | 'NEW_V1' | 'NEW_V2' | 'CUSTOM';

interface DemoControlContextValue {
  uxMode: UXMode;
  setUxMode: (mode: UXMode) => void;
  dsmLayout: DsmLayoutState;
  versionTier: VersionTier;
  selectVersionTier: (tier: 'OLD' | 'NEW_V1' | 'NEW_V2') => void;
  isNewOptimizedVersion: boolean;
  toggleOldNewVersion: (enableNew: boolean) => void;
  simulatedSessionExpired: boolean;
  setSimulatedSessionExpired: (expired: boolean) => void;
  applyDsmPreset: (presetId: Exclude<DsmPresetId, 'CUSTOM'>) => void;
  updatePlacement: <K extends keyof DsmPlacements>(key: K, value: DsmPlacements[K]) => void;
  moveHomepageSection: (id: HomepageSectionId, direction: 'UP' | 'DOWN') => void;
  toggleHomepageSection: (id: HomepageSectionId) => void;
  toggleSidebarCollapsed: () => void;
  isDemoDrawerOpen: boolean;
  setDemoDrawerOpen: (open: boolean) => void;
  isLoginModalOpen: boolean;
  openLoginModal: (returnPath?: string) => void;
  closeLoginModal: () => void;
  loginReturnPath: string | null;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  readNotificationIds: Record<string, boolean>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (ids: string[]) => void;
  resetAllDemo: () => void;
}

const DemoControlContext = createContext<DemoControlContextValue | null>(null);

function normalizeDsmLayoutState(saved: DsmLayoutState): DsmLayoutState {
  const mergedPlacements: DsmPlacements = {
    ...DSM_PRESETS.VNA_CURRENT.placements,
    ...(saved.placements || {}),
  };

  if (
    mergedPlacements.sidebarPlacementMode !== 'HIDDEN_L3' &&
    mergedPlacements.sidebarPlacementMode !== 'LOTUSMILES_SUBMENU' &&
    mergedPlacements.sidebarPlacementMode !== 'BELOW_LOTUSMILES'
  ) {
    mergedPlacements.sidebarPlacementMode = mergedPlacements.lotuSocietyInSidebar
      ? 'BELOW_LOTUSMILES'
      : 'HIDDEN_L3';
  }

  const validPreset =
    saved.activePreset === 'VNA_CURRENT' ||
    saved.activePreset === 'DSM_OPTIMIZED_NEW' ||
    saved.activePreset === 'DSM_OPTIMIZED_V2' ||
    saved.activePreset === 'DSM_PROPOSAL_A' ||
    saved.activePreset === 'DSM_PROPOSAL_B' ||
    saved.activePreset === 'CUSTOM'
      ? saved.activePreset
      : 'VNA_CURRENT';

  const existing = Array.isArray(saved.homepageSections) ? [...saved.homepageSections] : [];
  const existingIds = new Set(existing.map((s) => s.id));
  const defaults = DSM_PRESETS.VNA_CURRENT.homepageSections;

  const missing = defaults.filter((d) => !existingIds.has(d.id));
  for (const item of missing) {
    if (item.id === 'popular_flights') {
      const flashIdx = existing.findIndex((s) => s.id === 'flash_news');
      if (flashIdx >= 0) {
        existing.splice(flashIdx + 1, 0, { ...item });
      } else {
        existing.push({ ...item });
      }
    } else {
      existing.push({ ...item });
    }
  }

  return {
    ...saved,
    activePreset: validPreset,
    placements: mergedPlacements,
    homepageSections: existing,
  };
}

export const DemoControlProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Mặc định mở ở VNA_CURRENT để giống y hệt website VNA 1:1 cho DSM so sánh
  const [dsmLayout, setDsmLayout] = useState<DsmLayoutState>(() =>
    normalizeDsmLayoutState(
      readStorage<DsmLayoutState>(STORAGE_KEYS.DSM_LAYOUT, DSM_PRESETS.VNA_CURRENT)
    )
  );
  const [simulatedSessionExpired, setSimulatedSessionExpired] = useState(false);
  const [isDemoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [loginReturnPath, setLoginReturnPath] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.READ_NOTIFICATIONS, {})
  );

  const markNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      writeStorage(STORAGE_KEYS.READ_NOTIFICATIONS, next);
      return next;
    });
  };

  const markAllNotificationsRead = (ids: string[]) => {
    setReadNotificationIds((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = true;
      });
      writeStorage(STORAGE_KEYS.READ_NOTIFICATIONS, next);
      return next;
    });
  };

  const persistLayout = (next: DsmLayoutState) => {
    setDsmLayout(next);
    writeStorage(STORAGE_KEYS.DSM_LAYOUT, next);
  };

  const versionTier: VersionTier =
    dsmLayout.activePreset === 'VNA_CURRENT'
      ? 'OLD'
      : dsmLayout.activePreset === 'DSM_OPTIMIZED_NEW'
        ? 'NEW_V1'
        : dsmLayout.activePreset === 'DSM_OPTIMIZED_V2'
          ? 'NEW_V2'
          : 'CUSTOM';

  const selectVersionTier = (tier: 'OLD' | 'NEW_V1' | 'NEW_V2') => {
    if (tier === 'OLD') applyDsmPreset('VNA_CURRENT');
    else if (tier === 'NEW_V1') applyDsmPreset('DSM_OPTIMIZED_NEW');
    else applyDsmPreset('DSM_OPTIMIZED_V2');
  };

  const isNewOptimizedVersion = dsmLayout.activePreset !== 'VNA_CURRENT';
  const uxMode: UXMode = dsmLayout.placements.lotuSocietyInlineToggle ? 'ENHANCED' : 'ORIGINAL';

  const setUxMode = (mode: UXMode) => {
    persistLayout({
      ...dsmLayout,
      activePreset: 'CUSTOM',
      placements: {
        ...dsmLayout.placements,
        lotuSocietyInlineToggle: mode === 'ENHANCED',
      },
    });
  };

  const applyDsmPreset = (presetId: Exclude<DsmPresetId, 'CUSTOM'>) => {
    const preset = DSM_PRESETS[presetId];
    persistLayout({
      ...preset,
      sidebarCollapsed: dsmLayout.sidebarCollapsed,
      placements: { ...preset.placements },
      homepageSections: preset.homepageSections.map((s) => ({ ...s })),
    });
  };

  const toggleOldNewVersion = (enableNew: boolean) => {
    applyDsmPreset(enableNew ? 'DSM_OPTIMIZED_NEW' : 'VNA_CURRENT');
  };

  const updatePlacement = <K extends keyof DsmPlacements>(key: K, value: DsmPlacements[K]) => {
    persistLayout({
      ...dsmLayout,
      activePreset: 'CUSTOM',
      placements: {
        ...dsmLayout.placements,
        [key]: value,
      },
    });
  };

  const moveHomepageSection = (id: HomepageSectionId, direction: 'UP' | 'DOWN') => {
    const list = [...dsmLayout.homepageSections];
    const idx = list.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const targetIdx = direction === 'UP' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const [item] = list.splice(idx, 1);
    list.splice(targetIdx, 0, item);
    persistLayout({
      ...dsmLayout,
      activePreset: 'CUSTOM',
      homepageSections: list,
    });
  };

  const toggleHomepageSection = (id: HomepageSectionId) => {
    persistLayout({
      ...dsmLayout,
      activePreset: 'CUSTOM',
      homepageSections: dsmLayout.homepageSections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    });
  };

  const toggleSidebarCollapsed = () => {
    persistLayout({
      ...dsmLayout,
      sidebarCollapsed: !dsmLayout.sidebarCollapsed,
    });
  };

  const openLoginModal = (returnPath?: string) => {
    setLoginReturnPath(returnPath || null);
    setLoginModalOpen(true);
  };

  const closeLoginModal = () => {
    setLoginModalOpen(false);
    setLoginReturnPath(null);
  };

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const resetAllDemo = () => {
    clearAllVnaSimStorage();
    window.location.href = '/';
  };

  return (
    <DemoControlContext.Provider
      value={{
        uxMode,
        setUxMode,
        dsmLayout,
        versionTier,
        selectVersionTier,
        isNewOptimizedVersion,
        toggleOldNewVersion,
        simulatedSessionExpired,
        setSimulatedSessionExpired,
        applyDsmPreset,
        updatePlacement,
        moveHomepageSection,
        toggleHomepageSection,
        toggleSidebarCollapsed,
        isDemoDrawerOpen,
        setDemoDrawerOpen,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal,
        loginReturnPath,
        toasts,
        pushToast,
        dismissToast,
        readNotificationIds,
        markNotificationRead,
        markAllNotificationsRead,
        resetAllDemo,
      }}
    >
      {children}
    </DemoControlContext.Provider>
  );
};

export function useDemoControl() {
  const ctx = useContext(DemoControlContext);
  if (!ctx) throw new Error('useDemoControl must be used inside DemoControlProvider');
  return ctx;
}
