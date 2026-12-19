import React, { useEffect, useState } from 'react';
import { FileText, Loader2, Upload } from 'lucide-react';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';

export interface OcrExtractedPayload {
  docNumber?: string;
  institutionName?: string;
  expiryDate?: string;
}

interface DocumentUploadVerifierProps {
  programCode: 'LOTUSTUDENTS' | 'LOTUSYOUTH';
  onSubmitted?: (mode?: 'AUTO_APPROVE' | 'MANUAL_24H' | 'BLURRY_ERROR') => void;
  onOcrExtracted?: (data: OcrExtractedPayload) => void;
  compact?: boolean;
  blockBlurryWhenHold?: boolean;
}

export const DocumentUploadVerifier: React.FC<DocumentUploadVerifierProps> = ({
  programCode,
  onSubmitted,
  onOcrExtracted,
  compact = false,
  blockBlurryWhenHold = false,
}) => {
  const prog = LOTUS_PROGRAMS[programCode];
  const { submitDocumentRegistration } = useLotuSociety();
  const { dsmLayout, pushToast } = useDemoControl();

  const clientCheckEnabled = dsmLayout.placements.enableClientImageCheck;
  const ocrPrefillEnabled = dsmLayout.placements.enableInlinePassengerVerify;

  const [docType, setDocType] = useState(prog.acceptedDocuments[0].code);
  const [institutionName, setInstitutionName] = useState(
    ocrPrefillEnabled ? '' : 'Đại học Bách khoa Hà Nội'
  );
  const [expiryDate, setExpiryDate] = useState(ocrPrefillEnabled ? '' : '2027-06-30');
  const [extractedDocNumber, setExtractedDocNumber] = useState<string>('');
  const [frontFile, setFrontFile] = useState<{ name: string; sizeKB: number } | null>(null);
  const [backFile, setBackFile] = useState<{ name: string; sizeKB: number } | null>(null);
  const [referralCode, setReferralCode] = useState<string>(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      return ref ? ref.toUpperCase() : '';
    } catch {
      return '';
    }
  });
  const [simulateMode, setSimulateMode] = useState<'AUTO_APPROVE' | 'MANUAL_24H' | 'BLURRY_ERROR'>(
    'AUTO_APPROVE'
  );
  const [qualityWarning, setQualityWarning] = useState<string | null>(null);
  const [overrideBlurry, setOverrideBlurry] = useState(false);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrAutoFilled, setOcrAutoFilled] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ocrPrefillEnabled && !institutionName) {
      setInstitutionName('Đại học Bách khoa Hà Nội');
      setExpiryDate('2027-06-30');
    }
  }, [ocrPrefillEnabled, institutionName]);

  const runOcrReversePrefill = (targetDocType: string) => {
    if (!ocrPrefillEnabled) return;
    setOcrScanning(true);
    setOcrAutoFilled(false);
    setExtractedDocNumber('');

    window.setTimeout(() => {
      if (programCode === 'LOTUSTUDENTS') {
        const school =
          targetDocType === 'ADMISSION_LETTER'
            ? 'TRƯỜNG ĐẠI HỌC KINH TẾ QUỐC DÂN'
            : 'TRƯỜNG ĐẠI HỌC BÁCH KHOA HÀ NỘI';
        const exp = '2027-06-30';
        setInstitutionName(school);
        setExpiryDate(exp);
        onOcrExtracted?.({ institutionName: school, expiryDate: exp });
      } else {
        const docNo = targetDocType === 'PASSPORT' ? 'C9845120' : '001204018692';
        const exp = '2030-12-31';
        setExtractedDocNumber(docNo);
        setExpiryDate(exp);
        onOcrExtracted?.({ docNumber: docNo, expiryDate: exp });
      }
      setOcrScanning(false);
      setOcrAutoFilled(true);
    }, 850);
  };

  const inspectClientImageQuality = (file: File) => {
    if (!clientCheckEnabled || !file.type.startsWith('image/')) {
      setQualityWarning(null);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const tooSmall = img.width < 320 || img.height < 200;
      let lowContrast = false;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 64, 64);
          const data = ctx.getImageData(0, 0, 64, 64).data;
          let sum = 0;
          let sumSq = 0;
          const n = 64 * 64;
          for (let i = 0; i < data.length; i += 4) {
            const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            sum += lum;
            sumSq += lum * lum;
          }
          const mean = sum / n;
          const variance = Math.max(0, sumSq / n - mean * mean);
          if (Math.sqrt(variance) < 18) lowContrast = true;
        }
      } catch {
        // Bỏ qua nếu trình duyệt chặn đọc pixel
      }
      URL.revokeObjectURL(url);
      if (tooSmall || lowContrast) {
        setQualityWarning(
          'Kiểm tra nhanh trên trình duyệt (< 0,4 giây): Ảnh có độ phân giải thấp hoặc thiếu tương phản (có thể bị mờ/lóa). Khuyến nghị chụp lại rõ 4 góc để OCR duyệt tự động trong 1 phút.'
        );
      } else {
        setQualityWarning(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setQualityWarning(null);
    };
    img.src = url;
  };

  const handleRealFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    side: 'FRONT' | 'BACK'
  ) => {
    setError(null);
    setOverrideBlurry(false);
    const file = e.target.files?.[0];
    if (!file) return;

    const validExt = /\.(jpg|jpeg|png|pdf)$/i.test(file.name);
    if (!validExt) {
      setError('Định dạng tệp không được hỗ trợ. Chỉ chấp nhận JPG, JPEG, PNG hoặc PDF.');
      return;
    }
    const sizeKB = Math.round(file.size / 1024);
    if (file.size > 5 * 1024 * 1024) {
      setError('Dung lượng tệp vượt quá giới hạn tối đa 5MB.');
      return;
    }

    if (side === 'FRONT') {
      setFrontFile({ name: file.name, sizeKB: Math.max(1, sizeKB) });
      inspectClientImageQuality(file);
      if (simulateMode !== 'BLURRY_ERROR') {
        runOcrReversePrefill(docType);
      }
    } else {
      setBackFile({ name: file.name, sizeKB: Math.max(1, sizeKB) });
    }
  };

  const applySamplePreset = (preset: 'VALID' | 'ESTUDENT' | 'ADMISSION' | 'BLURRY') => {
    setError(null);
    setOverrideBlurry(false);
    if (preset === 'VALID') {
      const nextDoc = programCode === 'LOTUSTUDENTS' ? 'STUDENT_CARD' : 'CITIZEN_ID';
      setDocType(nextDoc);
      setFrontFile({
        name:
          programCode === 'LOTUSTUDENTS'
            ? 'the_sinh_vien_chinh_dien.jpg'
            : 'cccd_mat_truoc_ro_net.jpg',
        sizeKB: 845,
      });
      setBackFile({
        name:
          programCode === 'LOTUSTUDENTS'
            ? 'the_sinh_vien_mat_sau.jpg'
            : 'cccd_mat_sau_ro_net.jpg',
        sizeKB: 790,
      });
      setSimulateMode('AUTO_APPROVE');
      setQualityWarning(null);
      runOcrReversePrefill(nextDoc);
    } else if (preset === 'ESTUDENT') {
      const nextDoc = programCode === 'LOTUSTUDENTS' ? 'E_STUDENT_CARD' : 'VNEID_LEVEL2';
      setDocType(nextDoc);
      setFrontFile({
        name:
          programCode === 'LOTUSTUDENTS'
            ? 'the_sinh_vien_dien_tu_app_truong.jpg'
            : 'vneid_muc2_dinh_danh_vn.jpg',
        sizeKB: 640,
      });
      setBackFile(null);
      setSimulateMode('AUTO_APPROVE');
      setQualityWarning(null);
      runOcrReversePrefill(nextDoc);
    } else if (preset === 'ADMISSION') {
      const nextDoc = programCode === 'LOTUSTUDENTS' ? 'ADMISSION_LETTER' : 'PASSPORT';
      setDocType(nextDoc);
      setFrontFile({
        name:
          programCode === 'LOTUSTUDENTS'
            ? 'giay_bao_nhap_hoc_dau_do.jpg'
            : 'ho_chieu_ca_nhan.jpg',
        sizeKB: 920,
      });
      setBackFile(null);
      setSimulateMode('MANUAL_24H');
      setQualityWarning(null);
      runOcrReversePrefill(nextDoc);
    } else {
      setFrontFile({ name: 'anh_chup_bi_mo_loa_sang.jpg', sizeKB: 320 });
      setBackFile(null);
      setSimulateMode('BLURRY_ERROR');
      setOcrAutoFilled(false);
      setOcrScanning(false);
      setExtractedDocNumber('');
      if (clientCheckEnabled) {
        setQualityWarning(
          'Kiểm tra nhanh trên trình duyệt (< 0,4 giây): Ảnh có dấu hiệu bị mờ hoặc lóa sáng. Khuyến nghị chụp lại rõ 4 góc để OCR duyệt tự động trong 1 phút.'
        );
      } else {
        setQualityWarning(null);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!frontFile) {
      setError('Vui lòng tải lên mặt trước giấy tờ (hoặc chọn tệp mẫu ở dải kiểm thử phía trên).');
      return;
    }

    if (qualityWarning && blockBlurryWhenHold) {
      setError(
        'Ảnh giấy tờ chưa đủ rõ để tạo mã giữ chỗ. Vui lòng chọn lại ảnh thẻ hoặc giấy tờ rõ nét.'
      );
      return;
    }

    if (qualityWarning && !overrideBlurry) {
      setError(
        'Ảnh đang có cảnh báo mờ/lóa. Vui lòng chọn lại ảnh rõ nét hoặc tích xác nhận "Vẫn gửi ảnh này để nhân viên xem xét".'
      );
      return;
    }

    if (!agree) {
      setError('Vui lòng tích đồng ý chia sẻ giấy tờ theo quy định xác minh của chương trình.');
      return;
    }

    submitDocumentRegistration({
      programCode,
      documentType: docType,
      frontFileName: frontFile.name,
      backFileName: backFile?.name,
      fileSizeKB: frontFile.sizeKB,
      institutionName:
        programCode === 'LOTUSTUDENTS'
          ? institutionName || 'Đại học Bách khoa Hà Nội'
          : undefined,
      documentExpiryDate:
        programCode === 'LOTUSTUDENTS' ? expiryDate || '2027-06-30' : expiryDate || '2030-12-31',
      referralSourceCode: referralCode.trim().toUpperCase() || undefined,
      simulateAutoApprove: simulateMode !== 'MANUAL_24H',
      simulateUploadError: simulateMode === 'BLURRY_ERROR',
    });

    pushToast({
      type: simulateMode === 'BLURRY_ERROR' ? 'warning' : 'info',
      title: 'Đã gửi hồ sơ xác thực',
      description:
        simulateMode === 'MANUAL_24H'
          ? ocrPrefillEnabled
            ? 'Hồ sơ chuyển sang nhân viên duyệt ưu tiên — Quý khách có thể đi tiếp để giữ mã đặt chỗ 12–24 giờ.'
            : 'Hồ sơ đang ở trạng thái Chờ duyệt thủ công (≤ 24h) — đã lưu chặng bay vào Chuông thông báo.'
          : 'Hệ thống OCR đang đọc và đối chiếu giấy tờ (khoảng 3 giây)...',
    });
    onSubmitted?.(simulateMode);
  };

  const uploadBlock = (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="cursor-pointer rounded-xl border border-dashed border-[#006885]/50 hover:border-[#006885] bg-[#f8fbfc] p-3.5 flex flex-col items-center justify-center text-center transition">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="hidden"
            onChange={(e) => handleRealFileChange(e, 'FRONT')}
          />
          {frontFile ? (
            <div className="space-y-1">
              <FileText className="h-5 w-5 text-[#006885] mx-auto" />
              <div className="text-xs font-bold text-[#003240] break-all">{frontFile.name}</div>
              <div className="text-[11px] text-slate-500">{frontFile.sizeKB} KB • Mặt trước</div>
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="h-5 w-5 text-[#006885] mx-auto" />
              <div className="text-xs font-bold text-[#003240]">Tải lên mặt trước giấy tờ *</div>
              <div className="text-[11px] text-slate-500">Chụp thẳng góc, đủ 4 góc, rõ chữ</div>
            </div>
          )}
        </label>

        <label className="cursor-pointer rounded-xl border border-dashed border-slate-300 hover:border-[#006885]/60 bg-slate-50/70 p-3.5 flex flex-col items-center justify-center text-center transition">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="hidden"
            onChange={(e) => handleRealFileChange(e, 'BACK')}
          />
          {backFile ? (
            <div className="space-y-1">
              <FileText className="h-5 w-5 text-[#006885] mx-auto" />
              <div className="text-xs font-bold text-[#003240] break-all">{backFile.name}</div>
              <div className="text-[11px] text-slate-500">{backFile.sizeKB} KB • Mặt sau</div>
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="h-5 w-5 text-slate-400 mx-auto" />
              <div className="text-xs font-bold text-slate-700">Tải lên mặt sau (nếu có)</div>
              <div className="text-[11px] text-slate-500">Khuyến nghị với Thẻ SV / CCCD</div>
            </div>
          )}
        </label>
      </div>

      {/* Cảnh báo sớm chất lượng ảnh ngay trên trình duyệt */}
      {qualityWarning && (
        <div className="rounded-xl bg-[#fdf8e6] border border-[#ecd590] p-3 text-xs text-[#4a3b14] space-y-2">
          <div>{qualityWarning}</div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => applySamplePreset('VALID')}
              className="rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-3 py-1 text-[11px] font-bold"
            >
              Chọn lại ảnh rõ nét
            </button>
            {!blockBlurryWhenHold && (
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideBlurry}
                  onChange={(e) => setOverrideBlurry(e.target.checked)}
                  className="accent-[#006885]"
                />
                <span>Vẫn gửi ảnh này để nhân viên xem xét</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Trạng thái OCR trích xuất ngược tự điền */}
      {ocrPrefillEnabled && ocrScanning && (
        <div className="rounded-xl bg-[#f8fbfc] border border-[#b8d7e0] p-3 flex items-center gap-2 text-xs text-[#005066] font-semibold">
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <span>Hệ thống OCR đang đọc và đối chiếu giấy tờ để tự điền thông tin...</span>
        </div>
      )}

      {ocrPrefillEnabled && ocrAutoFilled && !ocrScanning && (
        <div className="rounded-xl bg-[#f2f7f9] border border-[#b8d7e0] p-3 text-xs text-[#003240]">
          {programCode === 'LOTUSTUDENTS' ? (
            <span>
              <strong>OCR đã tự điền &amp; đối khớp trùng Họ tên hội viên:</strong> Vui lòng rà soát tên trường và ngày hết hạn bên dưới trước khi gửi.
            </span>
          ) : (
            <span>
              <strong>OCR đã trích xuất &amp; đối khớp độ tuổi 12–25:</strong> Số giấy tờ{' '}
              <span className="font-mono font-bold">{extractedDocNumber}</span> (hiệu lực đến{' '}
              <strong>{expiryDate}</strong>). Đã tự điền vào thông tin Hành khách #1.
            </span>
          )}
        </div>
      )}
    </div>
  );

  const fieldsBlock = (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Loại tài liệu *</label>
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          {prog.acceptedDocuments.map((d) => (
            <option key={d.code} value={d.code}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {programCode === 'LOTUSTUDENTS' ? (
        <>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between gap-1">
              <span>Trường / Cơ sở đào tạo *</span>
              {ocrAutoFilled && (
                <span className="text-[10.5px] font-semibold text-[#005066] bg-[#e6eff2] px-1.5 py-0.5 rounded">
                  OCR tự điền
                </span>
              )}
            </label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder={
                ocrPrefillEnabled ? 'Sẽ tự điền sau khi tải ảnh...' : 'Nhập tên trường'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between gap-1">
              <span>Ngày hết hạn thẻ / khóa học *</span>
              {ocrAutoFilled && (
                <span className="text-[10.5px] font-semibold text-[#005066] bg-[#e6eff2] px-1.5 py-0.5 rounded">
                  OCR tự điền
                </span>
              )}
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </>
      ) : (
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between gap-1">
            <span>Số CCCD / Hộ chiếu (OCR đọc tự động)</span>
            {ocrAutoFilled && (
              <span className="text-[10.5px] font-semibold text-[#005066] bg-[#e6eff2] px-1.5 py-0.5 rounded">
                OCR tự điền
              </span>
            )}
          </label>
          <input
            type="text"
            value={extractedDocNumber}
            onChange={(e) => setExtractedDocNumber(e.target.value)}
            placeholder={
              ocrPrefillEnabled ? 'Sẽ tự điền sau khi tải ảnh...' : 'Tự trích xuất từ ảnh'
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
          />
        </div>
      )}

      {dsmLayout.activePreset !== 'VNA_CURRENT' && (
        <div className="sm:col-span-2 rounded-xl bg-[#f8fbfc] border border-[#dbe6ea] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-[#005066]">
              Mã đơn vị / Đối tác giới thiệu (Không bắt buộc)
            </label>
            <div className="flex flex-wrap gap-1.5 text-[10.5px]">
              {['SVUC2027', 'FTU2027', 'NEU2027'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setReferralCode(code)}
                  className={`rounded-full px-2 py-0.5 font-mono font-bold border transition ${
                    referralCode === code
                      ? 'bg-[#006885] text-white border-[#006885]'
                      : 'bg-white text-[#006885] border-[#b8d7e0] hover:bg-[#e6eff2]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            placeholder="Tự điền nếu truy cập từ đường dẫn giới thiệu ?ref=..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono uppercase"
          />
        </div>
      )}
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl bg-white border border-slate-200 ${compact ? 'p-4 space-y-4' : 'p-5 sm:p-6 space-y-5'}`}
    >
      <div className="border-b border-slate-100 pb-3 space-y-1">
        <h3 className={`${compact ? 'text-sm' : 'text-base'} font-bold text-[#003240]`}>
          {ocrPrefillEnabled
            ? `Tải ảnh trước — OCR tự điền thông tin ${prog.name}`
            : `Đăng ký & Tải lên tài liệu xác thực ${prog.name}`}
        </h3>
        <p className="text-[11.5px] text-slate-500">
          JPG, JPEG, PNG, PDF • Tối đa 5MB • Mẹo duyệt nhanh: chụp thẳng góc, đủ 4 góc rõ chữ
        </p>
      </div>

      {/* Dải chọn tệp mẫu kiểm thử phẳng, tách biệt khỏi form nghiệp vụ thật */}
      <div className="rounded-xl bg-[#f8fbfc] border border-slate-200 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-slate-600">Tệp mẫu kiểm thử nhanh:</span>
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              key: 'VALID' as const,
              label: programCode === 'LOTUSTUDENTS' ? 'Thẻ SV chuẩn (tự duyệt)' : 'CCCD rõ nét (tự duyệt)',
            },
            ...(dsmLayout.activePreset !== 'VNA_CURRENT'
              ? [
                  {
                    key: 'ESTUDENT' as const,
                    label:
                      programCode === 'LOTUSTUDENTS'
                        ? 'Thẻ SV điện tử (tự duyệt)'
                        : 'VNeID mức 2 (tự duyệt)',
                  },
                ]
              : []),
            {
              key: 'ADMISSION' as const,
              label:
                programCode === 'LOTUSTUDENTS'
                  ? 'Giấy báo nhập học (duyệt tay)'
                  : 'Hộ chiếu (duyệt tay)',
            },
            {
              key: 'BLURRY' as const,
              label: 'Ảnh mờ / lóa',
            },
          ].map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => applySamplePreset(preset.key)}
              className="rounded-md border border-slate-300 bg-white hover:border-[#006885] hover:text-[#006885] px-2.5 py-1 font-medium text-slate-700 transition"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tải ảnh trước để OCR tự điền khi bật chế độ xác thực 1 cửa */}
      {ocrPrefillEnabled ? (
        <>
          {uploadBlock}
          {fieldsBlock}
        </>
      ) : (
        <>
          {fieldsBlock}
          {uploadBlock}
        </>
      )}

      {dsmLayout.activePreset !== 'VNA_CURRENT' && (
        <div className="rounded-xl bg-[#f2f7f9] border border-[#b8d7e0] px-3.5 py-2.5 text-[11.5px] text-[#003240]">
          <strong>Tự đăng ký trực tuyến chính thức, hoàn toàn miễn phí.</strong> Hệ thống đối chiếu tự động thứ tự{' '}
          <strong>Họ / Đệm &amp; Tên</strong> (tránh lỗi đảo tên khi quét OCR); mỗi số giấy tờ định danh chỉ gắn duy nhất 01 tài khoản hội viên Bông Sen Vàng.
        </div>
      )}

      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 rounded accent-[#006885]"
        />
        <span>
          Tôi đồng ý chia sẻ hình ảnh giấy tờ này để phục vụ việc xác minh thông tin tham gia chương trình{' '}
          <strong>{prog.name}</strong> theo quy định.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="w-full sm:w-auto rounded-xl bg-[#006885] hover:bg-[#005066] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition"
      >
        GỬI XÁC MINH {prog.name.toUpperCase()}
      </button>
    </form>
  );
};
