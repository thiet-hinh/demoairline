import { BlackoutPeriod } from '../types';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date | string, days: number): string {
  const d = typeof base === 'string' ? new Date(`${base}T00:00:00`) : new Date(base);
  d.setDate(d.getDate() + days);
  return formatDateISO(d);
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}

export function formatDateVN(isoDate: string | null | undefined): string {
  if (!isoDate) return '--/--/----';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatWeekdayVN(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  const days = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'];
  return days[d.getDay()] || '';
}

export function calculateAgeAtDate(dobISO: string, targetDateISO: string): number {
  if (!dobISO || !targetDateISO) return -1;
  const dob = new Date(`${dobISO}T00:00:00`);
  const target = new Date(`${targetDateISO}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(target.getTime())) return -1;

  let age = target.getFullYear() - dob.getFullYear();
  const monthDiff = target.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && target.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function getDynamicBlackoutPeriods(): BlackoutPeriod[] {
  const today = getTodayISO();
  return [
    {
      id: 'blk_peak_1',
      label: 'Giai đoạn Cao điểm Lễ / Tết (Không giảm giá LotuSociety)',
      from: addDays(today, 20),
      to: addDays(today, 26),
    },
    {
      id: 'blk_peak_2',
      label: 'Cao điểm Du lịch Hè (Không giảm giá LotuSociety)',
      from: addDays(today, 45),
      to: addDays(today, 52),
    },
  ];
}

export function findBlackoutPeriod(dateISO: string | null): BlackoutPeriod | null {
  if (!dateISO) return null;
  const periods = getDynamicBlackoutPeriods();
  return periods.find((p) => dateISO >= p.from && dateISO <= p.to) || null;
}

export function isBeforeDate(a: string, b: string): boolean {
  return a < b;
}

export function compareTimeMinutes(timeA: string, timeB: string): number {
  const [hA, mA] = timeA.split(':').map(Number);
  const [hB, mB] = timeB.split(':').map(Number);
  return hA * 60 + mA - (hB * 60 + mB);
}
