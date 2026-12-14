import React from 'react';
import { ViewTab, UserProfile } from '../types';
import { Menu, ChevronRight } from 'lucide-react';
import { NexaLogo } from './NexaLogo';

export interface NavbarProps {
  currentTab?: ViewTab;
  onSelectTab?: (tab: ViewTab) => void;
  workspaceMode?: 'chat' | 'work';
  onChangeWorkspaceMode?: (mode: 'chat' | 'work') => void;
  onNewChat: () => void;
  onOpenSettings?: () => void;
  onOpenSubscription?: () => void;
  onToggleSidebar?: () => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
  modelMode?: 'ultra-think' | 'flash' | 'creative';
  onChangeModelMode?: (mode: 'ultra-think' | 'flash' | 'creative') => void;
  isTemporaryChat?: boolean;
  onToggleTemporaryChat?: () => void;
  activeUsersCount?: number;
  totalUsersCount?: number;
  themeMode?: 'dark' | 'light';
  onToggleThemeMode?: () => void;
  activeSpaceName?: string;
  onOpenSpacesPanel?: () => void;
  onOpenMemoryPanel?: () => void;
  onOpenRemindersPanel?: () => void;
  remindersCount?: number;
  isHeroScreen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab = 'chat',
  onSelectTab,
  workspaceMode = 'chat',
  onChangeWorkspaceMode,
  onNewChat,
  onToggleSidebar,
  themeMode = 'dark',
  activeSpaceName = 'Personal',
  onOpenSpacesPanel,
  onOpenMemoryPanel,
  onOpenRemindersPanel,
  remindersCount = 0,
  isHeroScreen = false,
}) => {
  const isLight = themeMode === 'light';
  const useLightHeaderInk = isLight || isHeroScreen;

  const handleSelectWorkspace = (mode: 'chat' | 'work') => {
    onChangeWorkspaceMode?.(mode);
    if (currentTab !== 'chat' && onSelectTab) {
      onSelectTab('chat');
    }
  };

  const renderNavPill = (extraClass = '') => (
    <nav
      aria-label="Primary navigation"
      className={`flex items-center gap-1.5 sm:gap-3 px-4 sm:px-7 h-11 sm:h-12 rounded-full border transition-all overflow-x-auto no-scrollbar max-w-full ${
        useLightHeaderInk
          ? 'bg-[#FAF6EE]/95 border-[#E6DEC9] shadow-[0_12px_34px_rgba(32,26,16,0.14)] text-[#4A4236]'
          : 'bg-[#092126]/95 border-teal-400/20 shadow-[0_12px_30px_rgba(0,0,0,0.45)] text-slate-300'
      } ${extraClass}`}
    >
      <button
        type="button"
        onClick={() => handleSelectWorkspace('chat')}
        className={`px-3 sm:px-4 py-1.5 text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 relative ${
          workspaceMode === 'chat' && currentTab === 'chat'
            ? useLightHeaderInk
              ? 'text-[#0b1312] font-extrabold'
              : 'text-white font-extrabold'
            : useLightHeaderInk
            ? 'text-slate-600 font-medium hover:text-slate-950'
            : 'text-slate-400 font-medium hover:text-white'
        }`}
      >
        Ask
        {workspaceMode === 'chat' && currentTab === 'chat' && (
          <span
            className={`absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full ${
              useLightHeaderInk ? 'bg-[#0b1312]' : 'bg-lime-300'
            }`}
          />
        )}
      </button>

      <button
        type="button"
        onClick={() => handleSelectWorkspace('work')}
        className={`px-3 sm:px-4 py-1.5 text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 relative ${
          workspaceMode === 'work' && currentTab === 'chat'
            ? useLightHeaderInk
              ? 'text-[#0b1312] font-extrabold'
              : 'text-white font-extrabold'
            : useLightHeaderInk
            ? 'text-slate-600 font-medium hover:text-slate-950'
            : 'text-slate-400 font-medium hover:text-white'
        }`}
      >
        Forge
        {workspaceMode === 'work' && currentTab === 'chat' && (
          <span
            className={`absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full ${
              useLightHeaderInk ? 'bg-[#0b1312]' : 'bg-lime-300'
            }`}
          />
        )}
      </button>

      {onOpenSpacesPanel && (
        <button
          type="button"
          onClick={onOpenSpacesPanel}
          className={`inline-flex items-center px-3 sm:px-4 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            useLightHeaderInk
              ? 'text-slate-600 hover:text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
          title={`Active Space: ${activeSpaceName}`}
        >
          Spaces
        </button>
      )}

      {onOpenMemoryPanel && (
        <button
          type="button"
          onClick={onOpenMemoryPanel}
          className={`inline-flex items-center px-3 sm:px-4 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            useLightHeaderInk
              ? 'text-slate-600 hover:text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
          title="Modular Memory Controls"
        >
          Memory
        </button>
      )}

      {onOpenRemindersPanel && (
        <button
          type="button"
          onClick={onOpenRemindersPanel}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            useLightHeaderInk
              ? 'text-slate-600 hover:text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
          title="Proactive Check-ins & Reminders"
        >
          <span>Check-ins</span>
          {remindersCount > 0 && (
            <span className="text-[11px] font-mono tabular-nums opacity-70">
              ({remindersCount})
            </span>
          )}
        </button>
      )}
    </nav>
  );

  return (
    <header
      className={`sticky top-0 z-30 shrink-0 transition-colors duration-200 select-none ${
        isHeroScreen
          ? 'bg-transparent border-b-0 text-[#231E18]'
          : isLight
          ? 'bg-[#FAF6EE]/92 backdrop-blur-xl border-b border-[#E7E0D2] text-[#231E18]'
          : 'bg-[#041418]/90 backdrop-blur-xl border-b border-teal-500/15 text-slate-100'
      }`}
    >
      {/* Primary Row: Brand + Desktop Center Pill + New Chat CTA */}
      <div className="relative flex items-center justify-between px-4 sm:px-8 lg:px-10 h-16 md:h-[76px] max-w-[1440px] mx-auto w-full gap-4 sm:gap-6">
        {/* Zone 1: Menu Toggle + Round LF Emblem & Bold Wordmark */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-95 ${
                useLightHeaderInk
                  ? 'text-slate-800 hover:text-slate-950 hover:bg-black/5'
                  : 'text-slate-300 hover:text-teal-200 hover:bg-white/10'
              }`}
              title="Toggle Sidebar"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelectWorkspace('chat')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 transition-transform active:scale-95"
            title="LE FLOU · Arkeon Studios"
          >
            <NexaLogo size="sm" showText={false} theme={themeMode} />
            <span
              className={`font-display text-[18px] sm:text-[21px] font-black tracking-[-0.04em] leading-none whitespace-nowrap ${
                useLightHeaderInk ? 'text-[#0c1312]' : 'text-white'
              }`}
            >
              LE FLOU
            </span>
          </button>
        </div>

        {/* Zone 2 (Tablet/Desktop >= md): Floating Pure-White Pill Bar with ALL 5 Links */}
        <div className="hidden md:flex items-center justify-center min-w-0 flex-1 px-4">
          {renderNavPill()}
        </div>

        {/* Zone 3: Iconic Black Pill CTA with Crisp White Circle Arrow (> New) */}
        <div className="flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={() => {
              handleSelectWorkspace('chat');
              onNewChat();
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-4 sm:pr-5 h-10 sm:h-11 rounded-full bg-[#0a0f10] hover:bg-[#142022] text-white border border-white/10 shadow-[0_10px_24px_rgba(0,0,0,0.26)] transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            title="Start a fresh conversation"
          >
            <span className="w-7 h-7 rounded-full bg-white text-[#0a0f10] flex items-center justify-center shrink-0">
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </span>
            <span className="text-xs sm:text-[13px] font-semibold">New</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Floating Pill Bar (< md): EVERY option visible and swipeable on phones */}
      <div className="md:hidden px-4 pb-3.5 pt-0.5 flex justify-center">
        {renderNavPill('w-fit')}
      </div>
    </header>
  );
};
