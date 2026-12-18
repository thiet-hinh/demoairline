import React from 'react';
import { Info, X } from 'lucide-react';

export interface InfoModalContent {
  title: string;
  category: string;
  summary: string;
  bullets: string[];
  actionLabel?: string;
  onAction?: () => void;
}

interface InfoPreviewModalProps {
  content: InfoModalContent | null;
  onClose: () => void;
}

export const InfoPreviewModal: React.FC<InfoPreviewModalProps> = ({ content, onClose }) => {
  if (!content) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-vna-700 px-6 py-4 text-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
              {content.category}
            </div>
            <h3 className="text-lg font-bold mt-0.5">{content.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">{content.summary}</p>
          <ul className="space-y-2">
            {content.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-vna-500 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 rounded-xl bg-vna-50 border border-vna-100 p-3 text-xs text-vna-800">
            <Info className="h-4 w-4 shrink-0 text-vna-600" />
            <span>
              Nội dung tóm tắt phục vụ trải nghiệm xuyên suốt trong bản Demo UX (không tạo liên kết chết).
            </span>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-3.5 flex justify-end gap-2.5 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Đóng
          </button>
          {content.actionLabel && content.onAction && (
            <button
              type="button"
              onClick={() => {
                content.onAction?.();
                onClose();
              }}
              className="rounded-xl bg-vna-500 px-4 py-2 text-sm font-semibold text-white hover:bg-vna-600"
            >
              {content.actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
