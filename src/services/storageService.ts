export const STORAGE_KEYS = {
  SESSION_USER_ID: 'vna_sim_v1_session_user_id',
  USERS: 'vna_sim_v1_users',
  ACCOUNTS: 'vna_sim_v1_accounts',
  REGISTRATIONS: 'vna_sim_v1_registrations',
  BOOKINGS: 'vna_sim_v1_bookings',
  BOOKING_DRAFT: 'vna_sim_v1_booking_draft',
  UX_MODE: 'vna_sim_v1_ux_mode',
  DSM_LAYOUT: 'vna_sim_v1_dsm_layout',
  READ_NOTIFICATIONS: 'vna_sim_v1_read_notifs',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage hoặc đầy bộ nhớ
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Bỏ qua
  }
}

export function clearAllVnaSimStorage(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('vna_sim_v1_')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Bỏ qua
  }
}
