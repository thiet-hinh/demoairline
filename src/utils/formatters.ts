export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} ₫`;
}

export function formatShortMillionVND(amount: number): string {
  const tr = amount / 1_000_000;
  return `${tr.toFixed(1).replace('.0', '')}Tr`;
}

export function formatDurationVN(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}p`;
  return m === 0 ? `${h}g` : `${h}g ${m}p`;
}

export function normalizePassengerName(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z\s]/g, '')
    .toUpperCase();
}

export function maskCardNumber(card: string): string {
  if (card.length <= 4) return card;
  return `${card.slice(0, 2)}****${card.slice(-4)}`;
}

export function generatePNR(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'VN';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateETicketNumber(): string {
  const num = Math.floor(1000000000 + Math.random() * 8999999999);
  return `738-${num}`;
}
