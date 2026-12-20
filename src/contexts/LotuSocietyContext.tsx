import React, { createContext, useContext, useState } from 'react';
import { LOTUS_PROGRAMS } from '../constants/lotusPrograms';
import { ORGANIZATIONS } from '../mocks/organizations';
import { SEED_REGISTRATIONS } from '../mocks/personas';
import { readStorage, STORAGE_KEYS, writeStorage } from '../services/storageService';
import { LotusProgramCode, LotusRegistration, VerificationStatus } from '../types';
import { addDays, calculateAgeAtDate, getTodayISO } from '../utils/dateUtils';
import { useAuth } from './AuthContext';

interface SubmitDocumentInput {
  programCode: 'LOTUSTUDENTS' | 'LOTUSYOUTH';
  documentType: string;
  frontFileName: string;
  backFileName?: string;
  fileSizeKB: number;
  institutionName?: string;
  documentExpiryDate?: string;
  referralSourceCode?: string;
  simulateAutoApprove?: boolean;
  simulateUploadError?: boolean;
}

interface LotuSocietyContextValue {
  registrations: LotusRegistration[];
  getRegistrationForProgram: (programCode: LotusProgramCode) => LotusRegistration | null;
  getPrimaryActiveRegistration: () => LotusRegistration | null;
  isProgramAutoVerifying: (programCode: LotusProgramCode) => boolean;
  checkAgeEligibility: (programCode: LotusProgramCode, dateOfBirth?: string) => {
    eligible: boolean;
    age: number;
    reason: string | null;
  };
  submitDocumentRegistration: (input: SubmitDocumentInput) => LotusRegistration | null;
  verifyCorporateEmailOtp: (input: {
    organizationId: string;
    corporateEmail: string;
    otp: string;
  }) => { ok: boolean; error?: string; registration?: LotusRegistration };
  forceSetRegistrationStatus: (
    programCode: LotusProgramCode,
    status: VerificationStatus,
    rejectionReason?: string | null
  ) => void;
  consumeSociatesQuota: (accountId: string, ticketCount: number) => void;
}

const LotuSocietyContext = createContext<LotuSocietyContextValue | null>(null);

function mergeSeedRegs(saved: LotusRegistration[], seeds: LotusRegistration[]): LotusRegistration[] {
  const safeSaved = Array.isArray(saved) ? saved : [];
  const existingIds = new Set(safeSaved.map((r) => r.id));
  const missing = seeds.filter((s) => !existingIds.has(s.id));
  return missing.length > 0 ? [...safeSaved, ...missing] : safeSaved;
}

export const LotuSocietyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, currentAccount } = useAuth();
  const [registrations, setRegistrations] = useState<LotusRegistration[]>(() =>
    mergeSeedRegs(
      readStorage<LotusRegistration[]>(STORAGE_KEYS.REGISTRATIONS, SEED_REGISTRATIONS),
      SEED_REGISTRATIONS
    )
  );
  const [autoVerifyingMap, setAutoVerifyingMap] = useState<Record<string, boolean>>({});

  const isProgramAutoVerifying = (programCode: LotusProgramCode): boolean => {
    if (!currentAccount) return false;
    return !!autoVerifyingMap[`${currentAccount.id}_${programCode}`];
  };

  const persist = (next: LotusRegistration[]) => {
    setRegistrations(next);
    writeStorage(STORAGE_KEYS.REGISTRATIONS, next);
  };

  const getRegistrationForProgram = (programCode: LotusProgramCode): LotusRegistration | null => {
    if (!currentAccount) return null;
    return (
      registrations.find(
        (r) => r.accountId === currentAccount.id && r.programCode === programCode
      ) || null
    );
  };

  const getPrimaryActiveRegistration = (): LotusRegistration | null => {
    if (!currentAccount) return null;
    const priority: LotusProgramCode[] = ['LOTUSTUDENTS', 'LOTUSYOUTH', 'LOTUSOCIATES'];
    for (const code of priority) {
      const reg = registrations.find(
        (r) =>
          r.accountId === currentAccount.id &&
          r.programCode === code &&
          r.status === 'VERIFIED'
      );
      if (reg) return reg;
    }
    return null;
  };

  const checkAgeEligibility = (programCode: LotusProgramCode, dobOverride?: string) => {
    const dob = dobOverride || currentUser?.dateOfBirth || '';
    const today = getTodayISO();
    const age = calculateAgeAtDate(dob, today);
    const prog = LOTUS_PROGRAMS[programCode];

    if (age < 0) {
      return { eligible: false, age, reason: 'Chưa có thông tin ngày sinh hợp lệ.' };
    }
    if (prog.minAge !== null && age < prog.minAge) {
      return {
        eligible: false,
        age,
        reason: `Tuổi hiện tại (${age} tuổi) chưa đạt ngưỡng tối thiểu ${prog.minAge} tuổi của chương trình ${prog.name}.`,
      };
    }
    if (prog.maxAge !== null && age > prog.maxAge) {
      return {
        eligible: false,
        age,
        reason: `Tuổi hiện tại (${age} tuổi) vượt quá giới hạn tối đa ${prog.maxAge} tuổi của chương trình ${prog.name}.`,
      };
    }
    return { eligible: true, age, reason: null };
  };

  const upsertRegistration = (reg: LotusRegistration) => {
    const exists = registrations.some(
      (r) => r.accountId === reg.accountId && r.programCode === reg.programCode
    );
    const next = exists
      ? registrations.map((r) =>
          r.accountId === reg.accountId && r.programCode === reg.programCode ? reg : r
        )
      : [...registrations, reg];
    persist(next);
  };

  const submitDocumentRegistration = (input: SubmitDocumentInput): LotusRegistration | null => {
    if (!currentAccount) return null;
    const ageCheck = checkAgeEligibility(input.programCode);
    if (!ageCheck.eligible) return null;
    const now = new Date().toISOString();
    const today = getTodayISO();
    const expiresAt = input.documentExpiryDate
      ? `${input.documentExpiryDate}T23:59:59Z`
      : `${addDays(today, 540)}T23:59:59Z`;

    const initialReg: LotusRegistration = {
      id: `reg_${input.programCode.toLowerCase()}_${Date.now()}`,
      accountId: currentAccount.id,
      programCode: input.programCode,
      status: 'PENDING',
      verificationMode: 'DOCUMENT_OCR',
      documentInfo: {
        documentType: input.documentType,
        frontFileName: input.frontFileName,
        backFileName: input.backFileName,
        fileSizeKB: input.fileSizeKB,
        institutionName: input.institutionName,
        documentExpiryDate: input.documentExpiryDate,
        referralSourceCode: input.referralSourceCode,
      },
      quota: {
        unlimited: true,
        maxAnnualTickets: null,
        usedTickets: 0,
        remainingTickets: null,
      },
      submittedAt: now,
      verifiedAt: null,
      expiresAt: null,
      nearRenewAlertAt: null,
      rejectionReason: null,
    };

    upsertRegistration(initialReg);

    // Mô phỏng AI OCR 2.8 giây trên hệ thống
    if (input.simulateAutoApprove !== false) {
      const targetAccountId = currentAccount.id;
      const targetProgram = input.programCode;
      const autoKey = `${targetAccountId}_${targetProgram}`;
      setAutoVerifyingMap((prev) => ({ ...prev, [autoKey]: true }));
      window.setTimeout(() => {
        setRegistrations((prev) => {
          const updated = prev.map((r) => {
            if (r.accountId === targetAccountId && r.programCode === targetProgram && r.status === 'PENDING') {
              if (input.simulateUploadError) {
                return {
                  ...r,
                  status: 'UPLOAD_UNKNOWN' as const,
                  rejectionReason:
                    'Ảnh giấy tờ chưa rõ nét hoặc bị lóa sáng. Vui lòng chụp lại đủ 4 góc để hệ thống đọc thông tin.',
                };
              }
              return {
                ...r,
                status: 'VERIFIED' as const,
                verifiedAt: new Date().toISOString(),
                expiresAt,
                nearRenewAlertAt: `${addDays(expiresAt.split('T')[0], -15)}T00:00:00Z`,
                rejectionReason: null,
              };
            }
            return r;
          });
          writeStorage(STORAGE_KEYS.REGISTRATIONS, updated);
          return updated;
        });
        setAutoVerifyingMap((prev) => {
          const next = { ...prev };
          delete next[autoKey];
          return next;
        });
      }, 2800);
    }

    return initialReg;
  };

  const verifyCorporateEmailOtp: LotuSocietyContextValue['verifyCorporateEmailOtp'] = ({
    organizationId,
    corporateEmail,
    otp,
  }) => {
    if (!currentAccount) return { ok: false, error: 'Vui lòng đăng nhập tài khoản Lotusmiles.' };
    const org = ORGANIZATIONS.find((o) => o.id === organizationId);
    if (!org) return { ok: false, error: 'Doanh nghiệp không tồn tại trong danh sách đối tác.' };

    const cleanEmail = corporateEmail.trim().toLowerCase();
    if (!cleanEmail.endsWith(`@${org.emailDomain}`)) {
      return {
        ok: false,
        error: `Email chưa khớp tên miền đối tác (@${org.emailDomain}) của ${org.name}.`,
      };
    }

    if (otp.trim() !== '123456') {
      return { ok: false, error: 'Mã xác thực chưa chính xác. Vui lòng kiểm tra lại.' };
    }

    const today = getTodayISO();
    const expDate = addDays(today, 180); // Hiệu lực 6 tháng
    const reg: LotusRegistration = {
      id: `reg_soc_${Date.now()}`,
      accountId: currentAccount.id,
      programCode: 'LOTUSOCIATES',
      status: 'VERIFIED',
      verificationMode: 'CORPORATE_OTP',
      corporateInfo: {
        organizationId: org.id,
        organizationName: org.name,
        corporateEmail: cleanEmail,
        otpVerifiedAt: new Date().toISOString(),
      },
      quota: {
        unlimited: false,
        maxAnnualTickets: 10,
        usedTickets: 0,
        remainingTickets: 10,
      },
      submittedAt: new Date().toISOString(),
      verifiedAt: new Date().toISOString(),
      expiresAt: `${expDate}T23:59:59Z`,
      nearRenewAlertAt: `${addDays(expDate, -15)}T00:00:00Z`,
      rejectionReason: null,
    };

    upsertRegistration(reg);
    return { ok: true, registration: reg };
  };

  const forceSetRegistrationStatus = (
    programCode: LotusProgramCode,
    status: VerificationStatus,
    rejectionReason: string | null = null
  ) => {
    if (!currentAccount) return;
    const autoKey = `${currentAccount.id}_${programCode}`;
    setAutoVerifyingMap((prev) => {
      if (!prev[autoKey]) return prev;
      const next = { ...prev };
      delete next[autoKey];
      return next;
    });
    if (status === 'NOT_ENROLLED') {
      persist(
        registrations.filter(
          (r) => !(r.accountId === currentAccount.id && r.programCode === programCode)
        )
      );
      return;
    }

    const existing = getRegistrationForProgram(programCode);
    const today = getTodayISO();
    const exp = addDays(today, status === 'EXPIRED' ? -5 : 365);

    const baseReg: LotusRegistration = existing || {
      id: `reg_demo_${programCode}_${Date.now()}`,
      accountId: currentAccount.id,
      programCode,
      status,
      verificationMode: programCode === 'LOTUSOCIATES' ? 'CORPORATE_OTP' : 'DOCUMENT_OCR',
      documentInfo:
        programCode !== 'LOTUSOCIATES'
          ? {
              documentType: programCode === 'LOTUSTUDENTS' ? 'STUDENT_CARD' : 'CITIZEN_ID',
              frontFileName: 'demo_document_front.jpg',
              fileSizeKB: 640,
            }
          : undefined,
      corporateInfo:
        programCode === 'LOTUSOCIATES'
          ? {
              organizationId: 'org_fpt',
              organizationName: 'Tập đoàn FPT (FPT Corporation)',
              corporateEmail: 'demo.staff@fpt.com',
              otpVerifiedAt: new Date().toISOString(),
            }
          : undefined,
      quota:
        programCode === 'LOTUSOCIATES'
          ? { unlimited: false, maxAnnualTickets: 10, usedTickets: 2, remainingTickets: 8 }
          : { unlimited: true, maxAnnualTickets: null, usedTickets: 0, remainingTickets: null },
      submittedAt: new Date().toISOString(),
      verifiedAt: null,
      expiresAt: null,
      nearRenewAlertAt: null,
      rejectionReason: null,
    };

    const updated: LotusRegistration = {
      ...baseReg,
      status,
      verifiedAt: status === 'VERIFIED' ? new Date().toISOString() : baseReg.verifiedAt,
      expiresAt: `${exp}T23:59:59Z`,
      rejectionReason:
        rejectionReason ??
        (status === 'REJECTED'
          ? 'Giấy tờ không thể hiện thời gian khóa học chính quy ≥ 3 tháng hoặc không đúng độ tuổi quy định.'
          : status === 'UPLOAD_UNKNOWN'
            ? 'Ảnh chụp bị mờ/lóa sáng khiến hệ thống không nhận diện được thông tin.'
            : status === 'EXPIRED'
              ? 'Hồ sơ xác minh đã hết hiệu lực, vui lòng cập nhật lại giấy tờ.'
              : null),
    };

    upsertRegistration(updated);
  };

  const consumeSociatesQuota = (accountId: string, ticketCount: number) => {
    const next = registrations.map((r) => {
      if (r.accountId === accountId && r.programCode === 'LOTUSOCIATES' && !r.quota.unlimited) {
        const used = Math.min(r.quota.maxAnnualTickets ?? 10, r.quota.usedTickets + ticketCount);
        const remaining = Math.max(0, (r.quota.maxAnnualTickets ?? 10) - used);
        return {
          ...r,
          quota: {
            ...r.quota,
            usedTickets: used,
            remainingTickets: remaining,
          },
        };
      }
      return r;
    });
    persist(next);
  };

  return (
    <LotuSocietyContext.Provider
      value={{
        registrations,
        getRegistrationForProgram,
        getPrimaryActiveRegistration,
        isProgramAutoVerifying,
        checkAgeEligibility,
        submitDocumentRegistration,
        verifyCorporateEmailOtp,
        forceSetRegistrationStatus,
        consumeSociatesQuota,
      }}
    >
      {children}
    </LotuSocietyContext.Provider>
  );
};

export function useLotuSociety() {
  const ctx = useContext(LotuSocietyContext);
  if (!ctx) throw new Error('useLotuSociety must be used inside LotuSocietyProvider');
  return ctx;
}
