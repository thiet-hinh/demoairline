import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldX,
  Upload,
} from 'lucide-react';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { LotusRegistration } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';

interface VerificationStatusCardProps {
  registration: LotusRegistration;
  onBuyTicket: () => void;
  onReupload: () => void;
}

export const VerificationStatusCard: React.FC<VerificationStatusCardProps> = ({
  registration,
  onBuyTicket,
  onReupload,
}) => {
  const program = LOTUS_PROGRAMS[registration.programCode];

  if (registration.status === 'PENDING') {
    return (
      <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <Clock className="h-6 w-6 text-amber-600 shrink-0 animate-pulse" />
          <div>
            <div className="text-sm font-extrabold text-amber-950">
              Hồ sơ {program.name} đang được xử lý xác minh (PENDING)
            </div>
            <p className="text-xs text-amber-900 mt-1 leading-relaxed">
              Ảnh giấy tờ đạt chuẩn sẽ được AI OCR xác thực tự động trong ~3 giây (mô phỏng 1 phút thực tế).
              Nếu cần kiểm tra thủ công, thời gian xử lý tối đa 24 giờ.{' '}
              <strong>Quyền lợi ưu đãi tạm khóa cho đến khi hồ sơ được duyệt.</strong>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (registration.status === 'UPLOAD_UNKNOWN') {
    return (
      <div className="rounded-2xl bg-orange-50 border border-orange-300 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-orange-600 shrink-0" />
          <div>
            <div className="text-sm font-extrabold text-orange-950">
              Giấy tờ chưa hợp lệ hoặc AI không nhận diện được (UPLOAD_UNKNOWN)
            </div>
            <p className="text-xs text-orange-900 mt-1">
              {registration.rejectionReason ||
                'Giấy tờ bị mờ, lóa sáng hoặc mất góc. Vui lòng tải lại ảnh chụp sắc nét hơn hoặc gửi yêu cầu CSKH.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReupload}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 px-4 py-2 text-xs font-bold text-white"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>TẢI LẠI GIẤY TỜ</span>
        </button>
      </div>
    );
  }

  if (registration.status === 'REJECTED') {
    return (
      <div className="rounded-2xl bg-rose-50 border border-rose-300 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldX className="h-6 w-6 text-rose-600 shrink-0" />
          <div>
            <div className="text-sm font-extrabold text-rose-950">
              Hồ sơ chưa đủ điều kiện tham gia {program.name} (REJECTED)
            </div>
            <p className="text-xs text-rose-900 mt-1">
              {registration.rejectionReason ||
                'Hồ sơ chưa đáp ứng điều kiện về độ tuổi hoặc loại giấy tờ quy định.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReupload}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Cập nhật lại hồ sơ</span>
        </button>
      </div>
    );
  }

  if (registration.status === 'EXPIRED') {
    return (
      <div className="rounded-2xl bg-slate-100 border border-slate-300 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-slate-600 shrink-0" />
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              Hồ sơ ưu đãi {program.name} đã hết hạn (EXPIRED)
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Hiệu lực xác minh đã kết thúc. Vui lòng cập nhật giấy tờ mới hoặc xác thực lại OTP doanh nghiệp để tiếp tục hưởng ưu đãi.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReupload}
          className="inline-flex items-center gap-2 rounded-xl bg-vna-500 hover:bg-vna-600 px-4 py-2 text-xs font-bold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Gia hạn xác thực</span>
        </button>
      </div>
    );
  }

  // VERIFIED
  return (
    <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-extrabold text-emerald-950">
              Quý hội viên đang sử dụng ưu đãi {program.name} (ĐÃ XÁC MINH)
            </div>
            <div className="text-xs text-emerald-800 mt-0.5">
              Ngày hết hạn ưu đãi: <strong>{formatDateVN(registration.expiresAt)}</strong>
              {registration.corporateInfo && (
                <span> • Doanh nghiệp: <strong>{registration.corporateInfo.organizationName}</strong></span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onReupload}
          className="text-xs font-semibold text-vna-700 hover:underline"
        >
          Cập nhật hồ sơ
        </button>
      </div>

      {/* Bảng Ưu đãi khả dụng theo đúng giao diện cổng VNA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-xl p-3.5 border border-emerald-200 text-xs">
        <div>
          <span className="text-slate-500">Số lượng vé còn lại:</span>
          <div className="font-extrabold text-vna-800 text-sm mt-0.5">
            {registration.quota.unlimited
              ? 'Không giới hạn'
              : `${registration.quota.remainingTickets} / ${registration.quota.maxAnnualTickets} vé`}
          </div>
        </div>
        <div>
          <span className="text-slate-500">Số lượng vé đã sử dụng:</span>
          <div className="font-extrabold text-vna-800 text-sm mt-0.5">
            {registration.quota.usedTickets} vé
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBuyTicket}
          className="inline-flex items-center gap-2 rounded-xl bg-gold-500 hover:bg-gold-600 px-5 py-2.5 text-xs font-extrabold text-vna-950 shadow-xs transition"
        >
          <span>MUA VÉ VỚI ƯU ĐÃI {program.name.toUpperCase()}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
