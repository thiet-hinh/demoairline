import React, { useState } from 'react';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { useDemoControl } from '../../contexts/DemoControlContext';

const RATINGS = [
  {
    score: 1,
    label: 'Rất không hài lòng',
    gray: VNA_ASSETS.FEEDBACK_1_GRAY,
    color: VNA_ASSETS.FEEDBACK_1_COLOR,
  },
  {
    score: 2,
    label: 'Không hài lòng',
    gray: VNA_ASSETS.FEEDBACK_2_GRAY,
    color: VNA_ASSETS.FEEDBACK_2_COLOR,
  },
  {
    score: 3,
    label: 'Bình thường',
    gray: VNA_ASSETS.FEEDBACK_3_GRAY,
    color: VNA_ASSETS.FEEDBACK_3_COLOR,
  },
  {
    score: 4,
    label: 'Hài lòng',
    gray: VNA_ASSETS.FEEDBACK_4_GRAY,
    color: VNA_ASSETS.FEEDBACK_4_COLOR,
  },
  {
    score: 5,
    label: 'Rất hài lòng',
    gray: VNA_ASSETS.FEEDBACK_5_GRAY,
    color: VNA_ASSETS.FEEDBACK_5_COLOR,
  },
] as const;

export const VnaSatisfactionFeedback: React.FC = () => {
  const { pushToast } = useDemoControl();
  const [selectedScore, setSelectedScore] = useState<number>(5);
  const [hoveredScore, setHoveredScore] = useState<number | null>(null);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [comment, setComment] = useState('');

  const activeVisual = hoveredScore ?? selectedScore;

  const handleSubmit = () => {
    pushToast({
      type: 'success',
      title: 'Cảm ơn Quý khách đã gửi đánh giá!',
      description: `Mức độ hài lòng: ${selectedScore}/5${comment.trim() ? ` — "${comment.trim()}"` : ''}`,
    });
    setShowCommentBox(false);
    setComment('');
  };

  return (
    <section
      aria-label="Đánh giá mức độ hài lòng"
      className="py-6 text-center space-y-4"
    >
      <h3 className="text-[15px] font-bold text-[#292929]">
        Quý khách có hài lòng với thông tin đã tìm được?
      </h3>

      <div className="flex items-start justify-center gap-4 sm:gap-7">
        {RATINGS.map((item) => {
          const isColored = activeVisual === item.score;
          return (
            <button
              key={item.score}
              type="button"
              onMouseEnter={() => setHoveredScore(item.score)}
              onMouseLeave={() => setHoveredScore(null)}
              onClick={() => setSelectedScore(item.score)}
              aria-label={item.label}
              title={item.label}
              className="flex flex-col items-center gap-1.5 min-w-[54px] transition-transform hover:scale-105"
            >
              <img
                src={isColored ? item.color : item.gray}
                alt={item.label}
                referrerPolicy="no-referrer"
                className="h-[44px] w-[44px] sm:h-[48px] sm:w-[48px] object-contain"
              />
              {isColored && (
                <span className="text-[11px] font-medium text-[#292929] leading-tight max-w-[68px]">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-[12.5px] text-[#555555]">
        Nếu Quý khách cần phản hồi từ Vietnam Airlines, vui lòng điền thông tin tại mục{' '}
        <button
          type="button"
          onClick={() => setShowCommentBox((v) => !v)}
          className="text-[#006885] underline font-semibold hover:text-[#004e66]"
        >
          Góp ý dịch vụ.
        </button>
      </p>

      {showCommentBox && (
        <div className="max-w-md mx-auto pt-1">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Nhập góp ý của Quý khách..."
            className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2 text-[13px] focus:border-[#006885] focus:outline-none"
          />
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={handleSubmit}
          className="h-[38px] px-5 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-white text-[14px] font-semibold transition"
        >
          Gửi ý kiến
        </button>
      </div>
    </section>
  );
};
