import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Upload } from 'lucide-react';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';

interface DocumentUploadVerifierProps {
  programCode: 'LOTUSTUDENTS' | 'LOTUSYOUTH';
  onSubmitted?: () => void;
}

export const DocumentUploadVerifier: React.FC<DocumentUploadVerifierProps> = ({
  programCode,
  onSubmitted,
}) => {
  const prog = LOTUS_PROGRAMS[programCode];
  const { submitDocumentRegistration } = useLotuSociety();
  const { pushToast } = useDemoControl();

  const [docType, setDocType] = useState(prog.acceptedDocuments[0].code);
  const [institutionName, setInstitutionName] = useState('Đại học Bách khoa Hà Nội');
  const [expiryDate, setExpiryDate] = useState('2027-06-30');
  const [frontFile, setFrontFile] = useState<{ name: string; sizeKB: number } | null>(null);
  const [backFile, setBackFile] = useState<{ name: string; sizeKB: number } | null>(null);
  const [simulateMode, setSimulateMode] = useState<'AUTO_APPROVE' | 'MANUAL_24H' | 'BLURRY_ERROR'>(
    'AUTO_APPROVE'
  );
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRealFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    side: 'FRONT' | 'BACK'
  ) => {
    setError(null);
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

    if (side === 'FRONT') setFrontFile({ name: file.name, sizeKB: Math.max(1, sizeKB) });
    else setBackFile({ name: file.name, sizeKB: Math.max(1, sizeKB) });
  };

  const applySamplePreset = (preset: 'VALID' | 'BLURRY') => {
    setError(null);
    if (preset === 'VALID') {
      setFrontFile({
        name: programCode === 'LOTUSTUDENTS' ? 'the_sinh_vien_chinh_dien.jpg' : 'cccd_mat_truoc_ro_net.jpg',
        sizeKB: 845,
      });
      setBackFile({
        name: programCode === 'LOTUSTUDENTS' ? 'the_sinh_vien_mat_sau.jpg' : 'cccd_mat_sau_ro_net.jpg',
        sizeKB: 790,
      });
      setSimulateMode('AUTO_APPROVE');
    } else {
      setFrontFile({ name: 'anh_chup_bi_mo_loa_sang.jpg', sizeKB: 320 });
      setSimulateMode('BLURRY_ERROR');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!frontFile) {
      setError('Vui lòng tải lên mặt trước giấy tờ (hoặc chọn Tệp mẫu Demo).');
      return;
    }
    if (!agree) {
      setError('Vui lòng tick đồng ý chia sẻ giấy tờ theo quy định xác minh của chương trình.');
      return;
    }

    submitDocumentRegistration({
      programCode,
      documentType: docType,
      frontFileName: frontFile.name,
      backFileName: backFile?.name,
      fileSizeKB: frontFile.sizeKB,
      institutionName: programCode === 'LOTUSTUDENTS' ? institutionName : undefined,
      documentExpiryDate: programCode === 'LOTUSTUDENTS' ? expiryDate : undefined,
      simulateAutoApprove: simulateMode !== 'MANUAL_24H',
      simulateUploadError: simulateMode === 'BLURRY_ERROR',
    });

    pushToast({
      type: 'info',
      title: 'Đã gửi hồ sơ xác thực',
      description:
        simulateMode === 'MANUAL_24H'
          ? 'Hồ sơ đang ở trạng thái Chờ duyệt thủ công (24h).'
          : 'Hệ thống AI OCR đang kiểm tra giấy tờ (khoảng 3 giây)...',
    });
    onSubmitted?.();
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-vna-900">
            Đăng ký &amp; Tải lên tài liệu xác thực {prog.name}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Định dạng JPG, JPEG, PNG, PDF • Tối đa 5MB (Không gửi dữ liệu thật ra ngoài trình duyệt)
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => applySamplePreset('VALID')}
            className="rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
          >
            + Dùng ảnh mẫu chuẩn
          </button>
          <button
            type="button"
            onClick={() => applySamplePreset('BLURRY')}
            className="rounded-lg bg-orange-50 border border-orange-200 hover:bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-800"
          >
            + Test ảnh mờ lỗi
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Loại tài liệu *</label>
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
          >
            {prog.acceptedDocuments.map((d) => (
              <option key={d.code} value={d.code}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        {programCode === 'LOTUSTUDENTS' && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Trường / Cơ sở đào tạo *
              </label>
              <input
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ngày hết hạn thẻ / khóa học *
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Chế độ mô phỏng kết quả AI OCR
          </label>
          <select
            value={simulateMode}
            onChange={(e) => setSimulateMode(e.target.value as typeof simulateMode)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-vna-50 font-semibold text-vna-800"
          >
            <option value="AUTO_APPROVE">AI OCR duyệt tự động sau 3 giây</option>
            <option value="MANUAL_24H">Chuyển sang Chờ duyệt thủ công 24h</option>
            <option value="BLURRY_ERROR">Giả lập lỗi ảnh mờ (UPLOAD_UNKNOWN)</option>
          </select>
        </div>
      </div>

      {/* Upload Front & Back */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="cursor-pointer rounded-2xl border-2 border-dashed border-vna-300 hover:border-vna-500 bg-vna-50/40 p-4 flex flex-col items-center justify-center text-center transition">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="hidden"
            onChange={(e) => handleRealFileChange(e, 'FRONT')}
          />
          {frontFile ? (
            <div className="space-y-1">
              <FileText className="h-7 w-7 text-emerald-600 mx-auto" />
              <div className="text-xs font-bold text-vna-900 break-all">{frontFile.name}</div>
              <div className="text-[11px] text-slate-500">{frontFile.sizeKB} KB • Đã sẵn sàng</div>
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="h-7 w-7 text-vna-500 mx-auto" />
              <div className="text-xs font-bold text-vna-800">Tải lên mặt trước giấy tờ *</div>
              <div className="text-[11px] text-slate-500">Chụp thẳng góc, đủ 4 góc, rõ chữ</div>
            </div>
          )}
        </label>

        <label className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 hover:border-vna-400 bg-slate-50/60 p-4 flex flex-col items-center justify-center text-center transition">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="hidden"
            onChange={(e) => handleRealFileChange(e, 'BACK')}
          />
          {backFile ? (
            <div className="space-y-1">
              <FileText className="h-7 w-7 text-emerald-600 mx-auto" />
              <div className="text-xs font-bold text-vna-900 break-all">{backFile.name}</div>
              <div className="text-[11px] text-slate-500">{backFile.sizeKB} KB • Mặt sau</div>
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="h-7 w-7 text-slate-400 mx-auto" />
              <div className="text-xs font-bold text-slate-700">Tải lên mặt sau (nếu có)</div>
              <div className="text-[11px] text-slate-500">Khuyến nghị với Thẻ SV / CCCD</div>
            </div>
          )}
        </label>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 rounded text-vna-600"
        />
        <span>
          Tôi đồng ý chia sẻ hình ảnh giấy tờ mô phỏng này để phục vụ việc xác minh thông tin tham gia chương trình{' '}
          <strong>{prog.name}</strong> theo quy định.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-vna-500 hover:bg-vna-600 px-6 py-3 text-sm font-bold text-white transition"
      >
        <CheckCircle2 className="h-4 w-4" />
        <span>ĐĂNG KÝ XÁC MINH {prog.name.toUpperCase()}</span>
      </button>
    </form>
  );
};
