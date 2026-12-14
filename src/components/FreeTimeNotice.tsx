import React from 'react';
import { Clock, MessageCircle, Crown, Sparkles } from 'lucide-react';

interface FreeTimeNoticeProps {
  areaName?: string;
  reason?: string;
  themeMode?: 'dark' | 'light';
  onGoToChat: () => void;
  onUpgrade: () => void;
}

export const FreeTimeNotice: React.FC<FreeTimeNoticeProps> = ({
  areaName = 'Studio',
  reason,
  themeMode = 'dark',
  onGoToChat,
  onUpgrade,
}) => {
  const isLight = themeMode === 'light';

  return (
    <div
      className={`flex-1 w-full h-full min-h-0 flex items-center justify-center p-6 sm:p-10 overflow-y-auto ${
        isLight
          ? 'bg-[#FAF6EE] text-[#231E18]'
          : 'bg-[radial-gradient(circle_at_top,#12242c_0%,#050a12_70%)] text-slate-100'
      }`}
    >
      <div
        className={`w-full max-w-lg rounded-3xl border p-8 sm:p-10 text-center space-y-6 shadow-2xl ${
          isLight
            ? 'bg-white border-[#E5DEC9] shadow-[#D6CBB4]/35'
            : 'bg-[#0b1322]/95 border-white/10 shadow-black/50'
        }`}
      >
        <div
          className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
            isLight
              ? 'bg-amber-100 text-amber-700 border border-amber-200'
              : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
          }`}
        >
          <Clock className="w-8 h-8" />
        </div>

        <div className="space-y-2.5">
          <p
            className={`text-xs font-semibold uppercase tracking-[0.14em] ${
              isLight ? 'text-amber-700' : 'text-amber-300'
            }`}
          >
            {areaName} · Free Access Ended
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
            Your free time has been completed, sorry...
          </h2>
          <p
            className={`text-sm sm:text-[15px] leading-relaxed ${
              isLight ? 'text-[#5C5346]' : 'text-slate-300'
            }`}
          >
            {reason ||
              'Your free studio access has finished. You can still enjoy free AI Chat anytime, or upgrade your plan to unlock Image Studio and all Forge tools again.'}
          </p>
        </div>

        <div
          className={`rounded-2xl border p-4 text-left text-xs sm:text-sm space-y-1.5 ${
            isLight
              ? 'bg-[#FAF6EE] border-[#E5DEC9] text-[#4C4337]'
              : 'bg-white/5 border-white/10 text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Free Chat is still 100% open for you!</span>
          </div>
          <p className="opacity-80 pl-6">
            Upgrade to Gold (Rs. 999/year) or Platinum (Rs. 1,999/year Unlimited) to continue using Image Studio, Code Studio, Documents, and all tools.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoToChat}
            className={`w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold border transition-all cursor-pointer active:scale-[0.98] ${
              isLight
                ? 'bg-[#231E18] hover:bg-[#383026] text-[#FAF6EE] border-[#231E18]'
                : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Continue Free Chat</span>
          </button>

          <button
            type="button"
            onClick={onUpgrade}
            className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:from-amber-300 hover:to-rose-300 shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-[0.98]"
          >
            <Crown className="w-4 h-4" />
            <span>Upgrade Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
