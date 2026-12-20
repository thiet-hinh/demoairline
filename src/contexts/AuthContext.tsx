import React, { createContext, useContext, useState } from 'react';
import { SEED_ACCOUNTS, SEED_USERS } from '../mocks/personas';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../services/storageService';
import { Account, User } from '../types';
import { normalizePassengerName } from '../utils/formatters';

interface RegisterPayload {
  title: 'MR' | 'MRS' | 'MS';
  lastName: string;
  firstName: string;
  dateOfBirth: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  password: string;
}

interface AuthContextValue {
  users: User[];
  accounts: Account[];
  currentUser: User | null;
  currentAccount: Account | null;
  isAuthenticated: boolean;
  login: (method: 'CARD' | 'EMAIL' | 'PHONE', identifier: string, password: string) => { ok: boolean; error?: string };
  quickLoginPersona: (userId: string) => void;
  registerNewMember: (payload: RegisterPayload) => { ok: boolean; error?: string; cardNumber?: string };
  updateUserProfile: (updates: Partial<Pick<User, 'email' | 'phoneNumber' | 'phoneCountryCode' | 'identityNumber'>>) => void;
  addBonusMiles: (accountId: string, miles: number) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mergeSeedUsers(saved: User[], seeds: User[]): User[] {
  const safeSaved = Array.isArray(saved) ? saved : [];
  const savedMap = new Map(safeSaved.map((u) => [u.id, u]));
  const seedIds = new Set(seeds.map((s) => s.id));
  const orderedSeeds = seeds.map((s) => {
    const existing = savedMap.get(s.id);
    if (!existing) return s;
    return {
      ...existing,
      personaLabel: s.personaLabel,
      personaDescription: s.personaDescription,
      personaGroup: s.personaGroup,
    };
  });
  const customUsers = safeSaved.filter((u) => !seedIds.has(u.id));
  return [...orderedSeeds, ...customUsers];
}

function mergeSeedAccounts(saved: Account[], seeds: Account[]): Account[] {
  const safeSaved = Array.isArray(saved) ? saved : [];
  const savedMap = new Map(safeSaved.map((a) => [a.id, a]));
  const seedIds = new Set(seeds.map((s) => s.id));
  const orderedSeeds = seeds.map((s) => savedMap.get(s.id) || s);
  const customAccounts = safeSaved.filter((a) => !seedIds.has(a.id));
  return [...orderedSeeds, ...customAccounts];
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() =>
    mergeSeedUsers(readStorage<User[]>(STORAGE_KEYS.USERS, SEED_USERS), SEED_USERS)
  );
  const [accounts, setAccounts] = useState<Account[]>(() =>
    mergeSeedAccounts(readStorage<Account[]>(STORAGE_KEYS.ACCOUNTS, SEED_ACCOUNTS), SEED_ACCOUNTS)
  );
  const [activeUserId, setActiveUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.SESSION_USER_ID, null)
  );

  const currentUser = users.find((u) => u.id === activeUserId) || null;
  const currentAccount = currentUser
    ? accounts.find((a) => a.userId === currentUser.id) || null
    : null;

  const login = (
    method: 'CARD' | 'EMAIL' | 'PHONE',
    identifier: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId || !password) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ thông tin đăng nhập và mật khẩu.' };
    }

    let matchedUser: User | undefined;
    if (method === 'CARD') {
      const acc = accounts.find((a) => a.cardNumber === cleanId);
      if (acc) matchedUser = users.find((u) => u.id === acc.userId);
    } else if (method === 'EMAIL') {
      matchedUser = users.find((u) => u.email.toLowerCase() === cleanId);
    } else {
      const digits = cleanId.replace(/\D/g, '').replace(/^0/, '');
      matchedUser = users.find((u) => u.phoneNumber.replace(/^0/, '') === digits);
    }

    if (!matchedUser) {
      return {
        ok: false,
        error: 'Không tìm thấy tài khoản hội viên. Bạn có thể đăng ký mới hoặc chuyển tài khoản trong mục Tùy chỉnh.',
      };
    }

    if (matchedUser.passwordDemo !== password) {
      return { ok: false, error: 'Mật khẩu chưa chính xác (Mật khẩu mẫu mặc định: Demo@123).' };
    }

    setActiveUserId(matchedUser.id);
    writeStorage(STORAGE_KEYS.SESSION_USER_ID, matchedUser.id);
    return { ok: true };
  };

  const quickLoginPersona = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (!found) return;
    setActiveUserId(found.id);
    writeStorage(STORAGE_KEYS.SESSION_USER_ID, found.id);
  };

  const registerNewMember = (
    payload: RegisterPayload
  ): { ok: boolean; error?: string; cardNumber?: string } => {
    const emailExists = users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (emailExists) {
      return { ok: false, error: 'Email này đã được sử dụng cho một tài khoản Lotusmiles khác.' };
    }

    const lastNameNorm = normalizePassengerName(payload.lastName);
    const firstNameNorm = normalizePassengerName(payload.firstName);
    const newUserId = `usr_custom_${Date.now()}`;
    const cardNumber = `90${Math.floor(10000000 + Math.random() * 89999999)}`;

    const newUser: User = {
      id: newUserId,
      title: payload.title,
      lastName: lastNameNorm,
      firstName: firstNameNorm,
      fullNameDisplay: `${lastNameNorm} ${firstNameNorm}`,
      dateOfBirth: payload.dateOfBirth,
      email: payload.email.trim(),
      phoneCountryCode: payload.phoneCountryCode,
      phoneNumber: payload.phoneNumber.replace(/^0/, ''),
      nationality: 'VN',
      identityNumber: 'Chưa cập nhật',
      passwordDemo: payload.password,
      personaLabel: `Tài khoản mới (${lastNameNorm} ${firstNameNorm})`,
      personaDescription: 'Tài khoản vừa đăng ký trực tiếp trên bản Demo.',
    };

    const newAccount: Account = {
      id: `acc_${cardNumber}`,
      userId: newUserId,
      cardNumber,
      tier: 'REGISTER',
      bonusMiles: 1000, // Tặng 1.000 dặm thưởng đăng ký mới theo đúng thông điệp VNA
      qualifyingMiles: 0,
      qualifyingSegments: 0,
      joinedAt: new Date().toISOString(),
      status: 'ACTIVE',
    };

    const nextUsers = [...users, newUser];
    const nextAccounts = [...accounts, newAccount];
    setUsers(nextUsers);
    setAccounts(nextAccounts);
    setActiveUserId(newUserId);

    writeStorage(STORAGE_KEYS.USERS, nextUsers);
    writeStorage(STORAGE_KEYS.ACCOUNTS, nextAccounts);
    writeStorage(STORAGE_KEYS.SESSION_USER_ID, newUserId);

    return { ok: true, cardNumber };
  };

  const updateUserProfile: AuthContextValue['updateUserProfile'] = (updates) => {
    if (!currentUser) return;
    const nextUsers = users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u));
    setUsers(nextUsers);
    writeStorage(STORAGE_KEYS.USERS, nextUsers);
  };

  const addBonusMiles = (accountId: string, miles: number) => {
    if (miles <= 0) return;
    const nextAccounts = accounts.map((acc) =>
      acc.id === accountId
        ? {
            ...acc,
            bonusMiles: acc.bonusMiles + miles,
            qualifyingMiles: acc.qualifyingMiles + miles,
            qualifyingSegments: acc.qualifyingSegments + 1,
          }
        : acc
    );
    setAccounts(nextAccounts);
    writeStorage(STORAGE_KEYS.ACCOUNTS, nextAccounts);
  };

  const logout = () => {
    setActiveUserId(null);
    removeStorage(STORAGE_KEYS.SESSION_USER_ID);
  };

  return (
    <AuthContext.Provider
      value={{
        users,
        accounts,
        currentUser,
        currentAccount,
        isAuthenticated: !!currentUser,
        login,
        quickLoginPersona,
        registerNewMember,
        updateUserProfile,
        addBonusMiles,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
