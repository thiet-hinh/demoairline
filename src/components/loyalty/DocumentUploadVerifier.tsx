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

const STANDARD_AUTO_DOCS = new Set([
  'STUDENT_CARD',
  'E_STUDENT_CARD',
  'CITIZEN_ID',
  'VNEID_LEVEL2',
]);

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
  const autoFillEnabled = dsmLayout.placements.enableInlinePassengerVerify;

  const initialUrlRef = (() => {
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      return ref ? ref.toUpperCase() : '';
    } catch {
      return '';
    }
  })();

  const [docType, setDocType] = useState(prog.acceptedDocuments[0].code);
  const [institutionName, setInstitutionName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [extractedDocNumber, setExtractedDocNumber] = useState<string>('');
  const [frontFile, setFrontFile] = useState<{ name: string; sizeKB: number } | null>(null);
  const [backFile, setBackFile] = useState<{ name: string; sizeKB: number } | null>(null);
  const [referralCode, setReferralCode] = useState<string>(initialUrlRef);
  const [showReferralInput, setShowReferralInput] = useState<boolean>(Boolean(initialUrlRef));
  const [qualityWarning, setQualityWarning] = useState<string | null>(null);
  const [overrideBlurry, setOverrideBlurry] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [autoFilled, setAutoFilled] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDocType(prog.acceptedDocuments[0].code);
    setFrontFile(null);
    setBackFile(null);
    setQualityWarning(null);
    setOverrideBlurry(false);
    setExtracting(false);
    setAutoFilled(false);
    setInstitutionName('');
    setExpiryDate('');
    setExtractedDocNumber('');
    setError(null);
  }, [programCode, prog.acceptedDocuments]);

  const runDocumentAutoFill = (targetDocType: string) => {
    if (!autoFillEnabled) return;
    setExtracting(true);
    setAutoFilled(false);
    setExtractedDocNumber('');

    window.setTimeout(() => {
      if (programCode === 'LOTUSTUDENTS') {
        const school =
          targetDocType === 'ADMISSION_LETTER'
            ? 'Đại học Kinh tế Quốc dân'
            : 'Đại học Bách khoa Hà Nội';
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
      setExtracting(false);
      setAutoFilled(true);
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
          'Ảnh chụp có độ phân giải thấp hoặc chưa rõ nét. Quý khách nên chọn lại ảnh rõ đủ 4 góc để hồ sơ được xét duyệt nhanh hơn.'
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
      runDocumentAutoFill(docType);
    } else {
      setBackFile({ name: file.name, sizeKB: Math.max(1, sizeKB) });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!frontFile) {
      setError('Vui lòng tải lên hình ảnh hoặc tệp PDF mặt trước giấy tờ xác nhận.');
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
        'Ảnh đang có cảnh báo chưa rõ nét. Vui lòng chọn lại ảnh khác hoặc tích chọn "Vẫn gửi hình ảnh này để xét duyệt".'
      );
      return;
    }

    if (programCode === 'LOTUSTUDENTS' && !institutionName.trim()) {
      setError('Vui lòng nhập tên trường hoặc cơ sở đào tạo.');
      return;
    }

    if (!agree) {
      setError('Vui lòng đồng ý chia sẻ hình ảnh giấy tờ theo quy định xác minh của chương trình.');
      return;
    }

    const shouldAutoApprove = STANDARD_AUTO_DOCS.has(docType) && !overrideBlurry;
    const submitMode: 'AUTO_APPROVE' | 'MANUAL_24H' = shouldAutoApprove
      ? 'AUTO_APPROVE'
      : 'MANUAL_24H';

    submitDocumentRegistration({
      programCode,
      documentType: docType,
      frontFileName: frontFile.name,
      backFileName: backFile?.name,
      fileSizeKB: frontFile.sizeKB,
      institutionName:
        programCode === 'LOTUSTUDENTS' ? institutionName.trim() : undefined,
      documentExpiryDate:
        programCode === 'LOTUSTUDENTS'
          ? expiryDate || '2027-06-30'
          : expiryDate || '2030-12-31',
      referralSourceCode: referralCode.trim().toUpperCase() || undefined,
      simulateAutoApprove: shouldAutoApprove,
      simulateUploadError: false,
    });

    pushToast({
      type: 'info',
      title: 'Đã tiếp nhận hồ sơ xác nhận',
      description: shouldAutoApprove
        ? 'Hệ thống đang kiểm tra và đối chiếu giấy tờ của Quý khách.'
        : autoFillEnabled
          ? 'Hồ sơ sẽ được kiểm tra trong tối đa 24 giờ. Quý khách vẫn có thể tiếp tục giữ chỗ 12–24 giờ.'
          : 'Hồ sơ đang chờ xét duyệt (tối đa 24 giờ). Kết quả sẽ được gửi qua Chuông thông báo và email.',
    });
    onSubmitted?.(submitMode);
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

      {/* Cảnh báo chất lượng ảnh trên trình duyệt */}
      {qualityWarning && (
        <div className="rounded-xl bg-[#fdf8e6] border border-[#ecd590] p-3 text-xs text-[#4a3b14] space-y-2">
          <div>{qualityWarning}</div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="cursor-pointer rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-3 py-1 text-[11px] font-bold">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                className="hidden"
                onChange={(e) => handleRealFileChange(e, 'FRONT')}
              />
              Chọn lại ảnh khác
            </label>
            {!blockBlurryWhenHold && (
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideBlurry}
                  onChange={(e) => setOverrideBlurry(e.target.checked)}
                  className="accent-[#006885]"
                />
                <span>Vẫn gửi hình ảnh này để xét duyệt</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Trạng thái tự động điền thông tin từ hình ảnh */}
      {autoFillEnabled && extracting && (
        <div className="rounded-xl bg-[#f8fbfc] border border-[#b8d7e0] p-3 flex items-center gap-2 text-xs text-[#005066] font-semibold">
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <span>Đang tự động điền thông tin từ hình ảnh giấy tờ...</span>
        </div>
      )}

      {autoFillEnabled && autoFilled && !extracting && (
        <div className="rounded-xl bg-[#f2f7f9] border border-[#b8d7e0] p-3 text-xs text-[#003240]">
          {programCode === 'LOTUSTUDENTS' ? (
            <span>
              Đã tự động điền thông tin từ giấy tờ. Quý khách vui lòng kiểm tra lại tên trường và ngày hết hạn trước khi gửi.
            </span>
          ) : (
            <span>
              Đã tự động điền số giấy tờ{' '}
              <span className="font-mono font-bold">{extractedDocNumber}</span>
              {expiryDate ? (
                <>
                  {' '}
                  (hiệu lực đến <strong>{expiryDate}</strong>)
                </>
              ) : null}
              . Quý khách vui lòng kiểm tra lại trước khi gửi.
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
              {autoFilled && (
                <span className="text-[10.5px] font-semibold text-[#005066] bg-[#e6eff2] px-1.5 py-0.5 rounded">
                  Tự động điền
                </span>
              )}
            </label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="Nhập tên trường / cơ sở đào tạo"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between gap-1">
              <span>Ngày hết hạn thẻ / khóa học *</span>
              {autoFilled && (
                <span className="text-[10.5px] font-semibold text-[#005066] bg-[#e6eff2] px-1.5 py-0.5 rounded">
                  Tự động điền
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
            <span>Số CCCD / Hộ chiếu</span>
            {autoFilled && (
              <span className="text-[10.5px] font-semibold text-[#005066] bg-[#e6eff2] px-1.5 py-0.5 rounded">
                Tự động điền
              </span>
            )}
          </label>
          <input
            type="text"
            value={extractedDocNumber}
            onChange={(e) => setExtractedDocNumber(e.target.value)}
            placeholder="Nhập số giấy tờ"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
          />
        </div>
      )}

      {dsmLayout.activePreset !== 'VNA_CURRENT' && (
        <div className="sm:col-span-2">
          {!showReferralInput ? (
            <button
              type="button"
              onClick={() => setShowReferralInput(true)}
              className="text-xs font-semibold text-[#006885] hover:underline"
            >
              + Nhập mã giới thiệu từ trường / đơn vị (nếu có)
            </button>
          ) : (
            <div className="rounded-xl bg-[#f8fbfc] border border-[#dbe6ea] p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#005066]">
                  Mã giới thiệu từ trường / đơn vị (Không bắt buộc)
                </label>
                {!initialUrlRef && (
                  <button
                    type="button"
                    onClick={() => {
                      setReferralCode('');
                      setShowReferralInput(false);
                    }}
                    className="text-[11px] text-slate-500 hover:text-slate-800"
                  >
                    Ẩn
                  </button>
                )}
              </div>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="Nhập mã giới thiệu"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono uppercase"
              />
            </div>
          )}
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
          Tải giấy tờ xác nhận {prog.name}
        </h3>
        <p className="text-[11.5px] text-slate-500">
          Định dạng JPG, PNG hoặc PDF (tối đa 5MB). Vui lòng chụp rõ nét, đầy đủ 4 góc giấy tờ.
        </p>
      </div>

      {/* Tải ảnh trước để hỗ trợ tự điền thông tin ở Bản Mới 2 */}
      {autoFillEnabled ? (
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
        <p className="text-[11.5px] text-slate-600 leading-relaxed">
          Lưu ý: Họ tên trên giấy tờ xác nhận cần trùng khớp với thông tin hội viên Bông Sen Vàng.
        </p>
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
        Gửi hồ sơ xác nhận
      </button>
    </form>
  );
};
