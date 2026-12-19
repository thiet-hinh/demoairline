import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { PassengerCounts, PassengerType } from '../../types';

interface PassengerModalProps {
  counts: PassengerCounts;
  onApply: (next: PassengerCounts) => void;
  onClose: () => void;
  inline?: boolean;
  anchorClassName?: string;
}

const PASSENGER_ROWS: {
  key: PassengerType;
  label: string;
  subLabel: string;
}[] = [
  { key: 'ADULT', label: 'Người lớn', subLabel: 'Từ 12 tuổi' },
  { key: 'SENIOR', label: 'Người cao tuổi', subLabel: 'Từ 60 tuổi' },
  { key: 'CHILD', label: 'Trẻ em', subLabel: '2-12 tuổi' },
  { key: 'INFANT', label: 'Trẻ nhỏ', subLabel: 'Dưới 2 tuổi' },
];

export const PassengerModal: React.FC<PassengerModalProps> = ({
  counts,
  onApply,
  onClose,
  inline = false,
  anchorClassName = '',
}) => {
  const { dsmLayout } = useDemoControl();
  const [draft, setDraft] = useState<PassengerCounts>({ ...counts });
  const showSeniorHint = dsmLayout.activePreset !== 'VNA_CURRENT';

  const seatTotal = draft.ADULT + draft.SENIOR + draft.CHILD;

  const updateCount = (key: PassengerType, delta: number) => {
    setDraft((prev) => {
      const nextVal = prev[key] + delta;
      if (nextVal < 0) return prev;
      if (key === 'INFANT') {
        if (nextVal > prev.ADULT + prev.SENIOR) return prev;
        return { ...prev, INFANT: nextVal };
      }
      const nextSeatTotal = seatTotal + delta;
      if (nextSeatTotal < 1 || nextSeatTotal > 9) return prev;
      const nextObj = { ...prev, [key]: nextVal };
      if (nextObj.INFANT > nextObj.ADULT + nextObj.SENIOR) {
        nextObj.INFANT = nextObj.ADULT + nextObj.SENIOR;
      }
      return nextObj;
    });
  };

  const card = (
    <div
      className="w-full sm:w-[360px] rounded-t-[20px] sm:rounded-[16px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.16)] border border-[#e5e7eb] overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-6 pt-5 pb-4 space-y-5">
        {PASSENGER_ROWS.map((row) => {
          const val = draft[row.key];
          const minusDisabled = val <= 0 || (row.key !== 'INFANT' && seatTotal <= 1 && val === 1);
          const plusDisabled =
            row.key === 'INFANT' ? val >= draft.ADULT + draft.SENIOR : seatTotal >= 9;

          return (
            <div key={row.key} className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => updateCount(row.key, -1)}
                disabled={minusDisabled}
                aria-label={`Giảm ${row.label}`}
                className={`h-10 w-10 rounded-full flex items-center justify-center transition ${
                  minusDisabled
                    ? 'bg-[#f7f7f7] text-[#c4c4c4] border border-transparent cursor-not-allowed'
                    : 'border border-dashed border-[#006885] text-[#006885] hover:bg-[#f2f7f9]'
                }`}
              >
                <Minus className="h-4 w-4" />
              </button>

              <div className="text-center flex-1">
                <div className="text-[14px] font-semibold text-[#292929]">
                  {val} {row.label}
                </div>
                <div className="text-[12px] text-[#757575] mt-0.5">
                  {row.key === 'SENIOR' && showSeniorHint
                    ? 'Từ 60 tuổi • Giảm 15% nội địa'
                    : row.subLabel}
                </div>
              </div>

              <button
                type="button"
                onClick={() => updateCount(row.key, 1)}
                disabled={plusDisabled}
                aria-label={`Tăng ${row.label}`}
                className="h-10 w-10 rounded-full border border-dashed border-[#006885] text-[#006885] hover:bg-[#f2f7f9] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          );
        })}

        {draft.SENIOR > 0 && (
          <div className="rounded-[10px] bg-amber-50 border border-amber-200 px-3 py-2 text-[11.5px] text-amber-900 leading-relaxed">
            <strong>Ưu đãi Người cao tuổi (-15% nội địa):</strong> Vui lòng làm thủ tục trực tiếp tại quầy sân bay kèm CCCD/VNeID.
          </div>
        )}
      </div>

      <div className="px-6 py-3.5 border-t border-slate-100 flex justify-end bg-white">
        <button
          type="button"
          onClick={() => {
            onApply(draft);
            onClose();
          }}
          className="rounded-[8px] bg-[#006885] hover:bg-[#005066] px-5 py-1.5 text-[13px] font-semibold text-white transition"
        >
          Chọn
        </button>
      </div>
    </div>
  );

  if (inline) {
    return (
      <div
        onClick={onClose}
        className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/25 p-0 sm:p-4 lg:bg-transparent lg:p-0 lg:block lg:inset-auto lg:bottom-auto ${anchorClassName}`}
      >
        {card}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 p-0 sm:p-4"
      onClick={onClose}
    >
      {card}
    </div>
  );
};
