import React, { useState, useMemo } from 'react';
import { ChatSession, ViewTab, UserProfile, WorkspaceSpace } from '../types';
import {
  Search,
  SlidersHorizontal,
  LogOut,
  Sun,
  Moon,
  Settings,
  X,
  Star,
  Edit2,
  Trash2,
  Check,
  Plus,
  MessageSquareDashed,
  Camera,
} from 'lucide-react';
import { NexaLogo } from './NexaLogo';
import { isDeveloperAccessEmail } from '../utils/storage';
import { GoogleIcon } from './AuthModal';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  onToggleStarSession: (id: string) => void;
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  workspaceMode?: 'chat' | 'work';
  onChangeWorkspaceMode?: (mode: 'chat' | 'work') => void;
  onOpenSettings: () => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
  onOpenSubscription?: () => void;
  themeMode?: 'dark' | 'light';
  onToggleThemeMode?: () => void;
  isTemporaryChat?: boolean;
  onToggleTemporaryChat?: () => void;
  spaces?: WorkspaceSpace[];
  activeSpaceId?: string;
  onSelectSpace?: (spaceId: string) => void;
  onOpenAskDrawer?: (tab: 'spaces' | 'memory' | 'reminders') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onRenameSession,
  onToggleStarSession,
  currentTab,
  onSelectTab,
  workspaceMode = 'chat',
  onChangeWorkspaceMode,
  onOpenSettings,
  currentUser,
  onOpenAuth,
  onOpenSubscription,
  themeMode = 'dark',
  onToggleThemeMode,
  isTemporaryChat = false,
  onToggleTemporaryChat,
  spaces = [],
  activeSpaceId,
  onSelectSpace,
  onOpenAskDrawer,
}) => {
  const isLight = themeMode === 'light';
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStarredOnly, setFilterStarredOnly] = useState(false);
  const [showAllSpacesHistory, setShowAllSpacesHistory] = useState(true);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const isGuest = !currentUser.isAuthenticated || !currentUser.email;
  const canSeeDeveloperAccess = Boolean(
    currentUser.isAuthenticated && isDeveloperAccessEmail(currentUser.email)
  );
  const activeSpace = spaces.find((s) => s.id === activeSpaceId);

  // Only auto-dismiss drawer on phone/tablet (< 1024px); keep desktop sidebar docked smoothly
  const closeOnCompactDevice = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose();
    }
  };

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStar = filterStarredOnly ? s.isStarred : true;
      const matchesSpace =
        showAllSpacesHistory || !activeSpaceId
          ? true
          : !s.spaceId || s.spaceId === activeSpaceId;
      return matchesSearch && matchesStar && matchesSpace;
    });
  }, [sessions, searchQuery, filterStarredOnly, showAllSpacesHistory, activeSpaceId]);

  const groupedSessions = useMemo(() => {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    const groups: { label: string; items: ChatSession[] }[] = [
      { label: 'Today', items: [] },
      { label: 'Yesterday', items: [] },
      { label: 'Last 10 Days', items: [] },
      { label: 'Previous History', items: [] },
    ];

    filteredSessions.forEach((session) => {
      const age = now - (session.updatedAt || session.createdAt || now);
      if (age < oneDay) {
        groups[0].items.push(session);
      } else if (age < 2 * oneDay) {
        groups[1].items.push(session);
      } else if (age < 10 * oneDay) {
        groups[2].items.push(session);
      } else {
        groups[3].items.push(session);
      }
    });

    return groups.filter((g) => g.items.length > 0);
  }, [filteredSessions]);

  const startEditing = (e: React.MouseEvent, session: ChatSession) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const handleSaveRename = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameSession(id, editTitle.trim());
    }
    setEditingSessionId(null);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/55 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 h-full min-h-0 flex flex-col transition-all duration-300 ease-in-out overflow-hidden shrink-0 select-none ${
          isLight
            ? 'bg-[#F6F1E7] border-[#E7DFCE] text-[#2B241C]'
            : 'bg-[#041418]/98 border-teal-500/15 text-slate-200 backdrop-blur-xl'
        } ${
          isOpen
            ? 'w-[308px] sm:w-[322px] lg:w-[298px] xl:w-[318px] max-w-[88vw] translate-x-0 border-r opacity-100 shadow-2xl lg:shadow-none'
            : '-translate-x-full lg:translate-x-0 lg:w-0 lg:border-r-0 lg:opacity-0 pointer-events-none'
        }`}
      >
        {/* 1. Spacious Header: Brand + Theme, Settings & Close */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-3 shrink-0">
          <NexaLogo size="sm" showText={true} theme={themeMode} />

          <div className="flex items-center gap-1.5">
            {onToggleThemeMode && (
              <button
                type="button"
                onClick={onToggleThemeMode}
                className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                  isLight
                    ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
                    : 'text-slate-400 hover:text-lime-300 hover:bg-white/5'
                }`}
                title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-lime-300" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onOpenSettings();
                closeOnCompactDevice();
              }}
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                isLight
                  ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                isLight
                  ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-200/60'
                  : 'text-slate-400 hover:text-teal-200 hover:bg-white/5'
              }`}
              title="Close Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Search History */}
        <div className="px-5 pb-4 shrink-0 space-y-3">
          <div
            className={`relative flex items-center rounded-2xl border px-3.5 py-2.5 transition-colors ${
              isLight
                ? 'bg-[#FFFDF8] border-[#E5DEC9] focus-within:border-[#B88933]'
                : 'bg-[#081f24] border-white/10 focus-within:border-lime-400/50'
            }`}
          >
            <Search className="w-4 h-4 shrink-0 mr-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-inherit placeholder-slate-400 focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setFilterStarredOnly((prev) => !prev)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                filterStarredOnly
                  ? 'text-amber-400 bg-amber-500/15'
                  : isLight
                  ? 'text-slate-400 hover:text-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
              title={filterStarredOnly ? 'Show all history' : 'Pinned history only'}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          {spaces.length > 0 && activeSpace && (
            <div className="flex items-center justify-between px-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setShowAllSpacesHistory((prev) => !prev)}
                className={`font-medium cursor-pointer transition-colors ${
                  isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-lime-200'
                }`}
              >
                History: {showAllSpacesHistory ? 'All Spaces' : activeSpace.name}
              </button>
              {onOpenAskDrawer && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAskDrawer('spaces');
                    closeOnCompactDevice();
                  }}
                  className="text-teal-600 dark:text-lime-300 font-semibold hover:underline cursor-pointer"
                >
                  Spaces
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3. Breathable Scrollable Body: All Studio Options + History + Lower Controls */}
        <div className="flex-1 min-h-0 studio-scroll px-5 py-3 flex flex-col justify-between gap-9">
          <div className="space-y-8">
            {/* Every Workspace & Studio Option — Always Visible & Spacious */}
            <div className="space-y-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1.5">
                Workspaces &amp; Tools
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    id: 'ask',
                    label: 'Ask Chat',
                    active: currentTab === 'chat' && workspaceMode === 'chat',
                    onClick: () => {
                      onChangeWorkspaceMode?.('chat');
                      onSelectTab('chat');
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'forge',
                    label: 'Forge Studio',
                    active: currentTab === 'chat' && workspaceMode === 'work',
                    onClick: () => {
                      onChangeWorkspaceMode?.('work');
                      onSelectTab('chat');
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'subscription',
                    label: 'Subscription Plan',
                    active: false,
                    onClick: () => {
                      onOpenSubscription?.();
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'logo',
                    label: 'Logo Maker',
                    active: currentTab === 'logo-maker',
                    onClick: () => {
                      onSelectTab('logo-maker');
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'image',
                    label: 'Image Studio',
                    active: currentTab === 'image-studio',
                    onClick: () => {
                      onSelectTab('image-studio');
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'memory',
                    label: 'Memory',
                    active: false,
                    onClick: () => {
                      onOpenAskDrawer?.('memory');
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'spaces',
                    label: 'Spaces',
                    active: false,
                    onClick: () => {
                      onOpenAskDrawer?.('spaces');
                      closeOnCompactDevice();
                    },
                  },
                  {
                    id: 'reminders',
                    label: 'Check-ins',
                    active: false,
                    onClick: () => {
                      onOpenAskDrawer?.('reminders');
                      closeOnCompactDevice();
                    },
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`px-4 py-3 rounded-xl text-[13px] font-medium text-left transition-colors cursor-pointer truncate ${
                      item.active
                        ? isLight
                          ? 'bg-[#231E18] text-[#FAF6EE] font-semibold'
                          : 'bg-lime-400/20 text-lime-200 ring-1 ring-lime-400/35 font-semibold'
                        : isLight
                        ? 'bg-[#FFFDF8] border border-[#E5DEC9] text-[#352E24] hover:bg-[#F2ECE0]'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* History List */}
            <div className="space-y-6">
              {groupedSessions.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No history yet. Start a conversation!
                </div>
              ) : (
                groupedSessions.map((group) => (
                  <div key={group.label} className="space-y-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1.5">
                      {group.label}
                    </div>

                    <div className="space-y-1.5">
                      {group.items.map((session) => {
                        const isActive = session.id === currentSessionId && currentTab === 'chat';
                        const isEditing = editingSessionId === session.id;

                        return (
                          <div
                            key={session.id}
                            onClick={() => {
                              if (session.spaceId && onSelectSpace) {
                                onSelectSpace(session.spaceId);
                              }
                              onSelectSession(session.id);
                              onChangeWorkspaceMode?.('chat');
                              onSelectTab('chat');
                              closeOnCompactDevice();
                            }}
                            className={`group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] cursor-pointer transition-colors ${
                              isActive
                                ? isLight
                                  ? 'bg-slate-200/80 text-slate-950 font-semibold'
                                  : 'bg-white/10 text-white font-medium'
                                : isLight
                                ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/50'
                                : 'text-slate-300 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            {isEditing ? (
                              <div
                                className="flex items-center gap-2 w-full"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className={`flex-1 border rounded-lg px-2.5 py-1 text-xs focus:outline-hidden ${
                                    isLight
                                      ? 'bg-white border-teal-500 text-slate-900'
                                      : 'bg-[#041216] border-lime-400 text-white'
                                  }`}
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveRename(e as any, session.id);
                                    if (e.key === 'Escape') setEditingSessionId(null);
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={(e) => handleSaveRename(e, session.id)}
                                  className="p-1 text-emerald-500 rounded cursor-pointer"
                                  title="Save"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="truncate flex-1 leading-snug">{session.title}</span>

                                <div className="flex items-center gap-0.5 opacity-90 lg:opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleStarSession(session.id);
                                    }}
                                    className={`p-1 rounded cursor-pointer ${
                                      session.isStarred
                                        ? 'text-amber-400'
                                        : 'text-slate-400 hover:text-amber-400'
                                    }`}
                                    title={session.isStarred ? 'Unpin' : 'Pin'}
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 ${
                                        session.isStarred ? 'fill-amber-400' : ''
                                      }`}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => startEditing(e, session)}
                                    className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                                    title="Rename"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteSession(session.id);
                                    }}
                                    className="p-1 rounded text-slate-400 hover:text-rose-400 cursor-pointer"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lower Clean Controls: New Thread, Temp Chat & Authorized Dev Access */}
          <div className="pt-5 pb-4 border-t border-white/10 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onNewSession();
                  onChangeWorkspaceMode?.('chat');
                  onSelectTab('chat');
                  closeOnCompactDevice();
                }}
                className={`flex-1 flex items-center justify-center gap-2 px-3.5 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                  isLight
                    ? 'bg-slate-900 hover:bg-slate-800 text-white'
                    : 'bg-white hover:bg-lime-200 text-slate-950'
                }`}
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>New Thread</span>
              </button>

              {onToggleTemporaryChat && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleTemporaryChat();
                    onChangeWorkspaceMode?.('chat');
                    onSelectTab('chat');
                    closeOnCompactDevice();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-3.5 py-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                    isTemporaryChat
                      ? 'bg-lime-400/20 border-lime-400/50 text-lime-200'
                      : isLight
                      ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      : 'bg-[#081f24] border-white/10 text-slate-300 hover:border-teal-400/40 hover:text-white'
                  }`}
                >
                  <MessageSquareDashed className="w-4 h-4 shrink-0" />
                  <span>{isTemporaryChat ? 'Temp ON' : 'Temp'}</span>
                </button>
              )}
            </div>

            {/* Developer Access — STRICTLY visible ONLY to authorized emails */}
            {canSeeDeveloperAccess && (
              <button
                type="button"
                onClick={() => {
                  onSelectTab('developer-website');
                  closeOnCompactDevice();
                }}
                className={`w-full px-4 py-3 rounded-xl text-[13px] font-medium text-left transition-all cursor-pointer ${
                  currentTab === 'developer-website'
                    ? isLight
                      ? 'bg-[#231E18] text-[#FAF6EE] font-semibold'
                      : 'bg-lime-400/15 text-lime-200 font-semibold'
                    : isLight
                    ? 'text-[#3F372C] hover:bg-[#EAE3D4]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                Developer Access
              </button>
            )}
          </div>
        </div>

        {/* 4. Pinned Bottom Footer: ONLY Gmail Login / Custom Photo Profile */}
        <div
          className={`px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t shrink-0 ${
            isLight ? 'border-[#E7DFCE] bg-[#FAF6EE]' : 'border-teal-500/15 bg-[#031014]'
          }`}
        >
          {isGuest ? (
            <button
              type="button"
              onClick={() => {
                onOpenAuth();
                closeOnCompactDevice();
              }}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-[#231E18] bg-[#FFFDF8] hover:bg-[#F4ECDD] border border-[#E5DEC9] shadow-sm transition-all cursor-pointer active:scale-98"
            >
              <GoogleIcon />
              <span>Sign in with Gmail</span>
            </button>
          ) : (
            <div
              onClick={() => {
                onOpenAuth();
                closeOnCompactDevice();
              }}
              className={`flex items-center justify-between p-2.5 rounded-2xl border transition-colors cursor-pointer group ${
                isLight
                  ? 'bg-[#FFFDF8] border-[#E5DEC9] hover:border-[#B88933]'
                  : 'bg-[#081f24] border-white/10 hover:border-lime-400/45'
              }`}
              title="Tap to customize Gmail photo or switch account"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-lime-400/55"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold">
                      {(currentUser.name || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white text-slate-900 flex items-center justify-center shadow opacity-90 group-hover:scale-110 transition-transform">
                    <Camera className="w-2.5 h-2.5" />
                  </span>
                </div>
                <div className="min-w-0">
                  <div className={`text-xs font-semibold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-teal-600 dark:text-lime-300/90 font-mono truncate">
                    {currentUser.email}
                  </div>
                </div>
              </div>
              <LogOut className="w-4 h-4 text-slate-400 hover:text-rose-400 shrink-0 ml-2" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
