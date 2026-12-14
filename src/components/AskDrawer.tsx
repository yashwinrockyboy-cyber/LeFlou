import React, { useState, useRef } from 'react';
import { MemoryItem, ProactiveReminder, WorkspaceSpace } from '../types';
import {
  X,
  Plus,
  Trash2,
  Check,
  Edit3,
  Upload,
  Play,
  FileText,
  FolderPlus,
} from 'lucide-react';

export type AskDrawerTab = 'spaces' | 'memory' | 'reminders';

interface AskDrawerProps {
  isOpen: boolean;
  activeTab: AskDrawerTab;
  onChangeTab: (tab: AskDrawerTab) => void;
  onClose: () => void;
  spaces: WorkspaceSpace[];
  activeSpaceId: string;
  onSelectSpace: (spaceId: string) => void;
  onCreateSpace: (name: string, description: string, instructions: string) => void;
  onUpdateSpace: (updated: WorkspaceSpace) => void;
  onDeleteSpace: (spaceId: string) => void;
  memories: MemoryItem[];
  onAddMemory: (spaceId: string, content: string) => void;
  onToggleMemory: (id: string) => void;
  onEditMemory: (id: string, content: string) => void;
  onDeleteMemory: (id: string) => void;
  reminders: ProactiveReminder[];
  onAddReminder: (reminder: Omit<ProactiveReminder, 'id' | 'createdAt' | 'completed'>) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onRunReminderNow: (reminder: ProactiveReminder) => void;
  themeMode: 'dark' | 'light';
}

export const AskDrawer: React.FC<AskDrawerProps> = ({
  isOpen,
  activeTab,
  onChangeTab,
  onClose,
  spaces,
  activeSpaceId,
  onSelectSpace,
  onCreateSpace,
  onUpdateSpace,
  onDeleteSpace,
  memories,
  onAddMemory,
  onToggleMemory,
  onEditMemory,
  onDeleteMemory,
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onRunReminderNow,
  themeMode,
}) => {
  const isLight = themeMode === 'light';
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];

  // Space creation state
  const [showNewSpaceForm, setShowNewSpaceForm] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceDesc, setNewSpaceDesc] = useState('');
  const [newSpaceInstructions, setNewSpaceInstructions] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Memory state
  const [newMemoryText, setNewMemoryText] = useState('');
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [editingMemoryText, setEditingMemoryText] = useState('');

  // Reminders state
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderPrompt, setReminderPrompt] = useState('');
  const [reminderCadence, setReminderCadence] = useState<'once' | 'daily' | 'weekly'>('daily');
  const [reminderTime, setReminderTime] = useState('09:00 AM');

  if (!isOpen) return null;

  const spaceMemories = memories.filter((m) => m.spaceId === activeSpace.id);
  const spaceReminders = reminders.filter((r) => r.spaceId === activeSpace.id);

  const handleAttachSpaceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content =
        typeof reader.result === 'string'
          ? reader.result.slice(0, 12000)
          : `[File: ${file.name}]`;
      const sizeKb = file.size < 1024 ? `${file.size} B` : `${(file.size / 1024).toFixed(1)} KB`;
      onUpdateSpace({
        ...activeSpace,
        files: [
          ...activeSpace.files,
          {
            id: 'wf_' + Date.now(),
            name: file.name,
            size: sizeKb,
            content,
            addedAt: Date.now(),
          },
        ],
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="flex-1" onClick={onClose} />
      <aside
        className={`w-full max-w-md h-full flex flex-col border-l shadow-2xl overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#06181c] border-teal-500/20 text-slate-100'
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between shrink-0 ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/15 dark:bg-white/5">
            {(
              [
                { id: 'spaces', label: 'Spaces' },
                { id: 'memory', label: 'Memory' },
                { id: 'reminders', label: 'Check-ins' },
              ] as Array<{ id: AskDrawerTab; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTab(t.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === t.id
                    ? isLight
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-950'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB 1: DEDICATED SPACES / PROJECTS */}
          {activeTab === 'spaces' && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Dedicated Workspaces</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Keep work projects, personal tasks, and creative ideas completely separated.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewSpaceForm((p) => !p)}
                  className="px-3 py-1.5 rounded-xl bg-lime-400/20 text-lime-200 border border-lime-400/35 text-xs font-semibold flex items-center gap-1 cursor-pointer hover:bg-lime-400/30 shrink-0"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>New</span>
                </button>
              </div>

              {showNewSpaceForm && (
                <div
                  className={`p-4 rounded-2xl border space-y-3 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0a2328] border-white/10'
                  }`}
                >
                  <input
                    type="text"
                    value={newSpaceName}
                    onChange={(e) => setNewSpaceName(e.target.value)}
                    placeholder="Space name (e.g. Client Launch, Exam Prep)"
                    className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-hidden ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-[#041216] border-white/15 text-white'
                    }`}
                  />
                  <input
                    type="text"
                    value={newSpaceDesc}
                    onChange={(e) => setNewSpaceDesc(e.target.value)}
                    placeholder="Short description..."
                    className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-hidden ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-[#041216] border-white/15 text-white'
                    }`}
                  />
                  <textarea
                    rows={2}
                    value={newSpaceInstructions}
                    onChange={(e) => setNewSpaceInstructions(e.target.value)}
                    placeholder="Custom instructions for LE FLOU inside this space..."
                    className={`w-full px-3 py-2 rounded-xl border text-xs resize-none focus:outline-hidden ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-[#041216] border-white/15 text-white'
                    }`}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewSpaceForm(false)}
                      className="px-3 py-1.5 text-xs text-slate-400 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!newSpaceName.trim()}
                      onClick={() => {
                        onCreateSpace(
                          newSpaceName.trim(),
                          newSpaceDesc.trim() || 'Dedicated workspace',
                          newSpaceInstructions.trim()
                        );
                        setNewSpaceName('');
                        setNewSpaceDesc('');
                        setNewSpaceInstructions('');
                        setShowNewSpaceForm(false);
                      }}
                      className="px-4 py-1.5 rounded-xl bg-white text-slate-950 text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Create Space
                    </button>
                  </div>
                </div>
              )}

              {/* Spaces List */}
              <div className="space-y-2">
                {spaces.map((space) => {
                  const selected = space.id === activeSpace.id;
                  return (
                    <div
                      key={space.id}
                      onClick={() => onSelectSpace(space.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? isLight
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-teal-500/15 border-lime-400/50 text-white'
                          : isLight
                          ? 'bg-white border-slate-200 hover:border-slate-300'
                          : 'bg-[#0a2025] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{space.name}</div>
                        <div
                          className={`text-xs truncate mt-0.5 ${
                            selected ? 'text-slate-300' : 'text-slate-400'
                          }`}
                        >
                          {space.description} · {space.files.length} files
                        </div>
                      </div>

                      {spaces.length > 1 && !space.id.startsWith('space_') && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSpace(space.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                          title="Delete space"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Active Space Settings: Instructions & Attached Knowledge Files */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold block">
                    Custom Instructions · {activeSpace.name}
                  </label>
                  <textarea
                    rows={3}
                    value={activeSpace.customInstructions}
                    onChange={(e) =>
                      onUpdateSpace({ ...activeSpace, customInstructions: e.target.value })
                    }
                    placeholder="How should LE FLOU behave in this Space?"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs leading-relaxed resize-none focus:outline-hidden ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-900'
                        : 'bg-[#041216] border-white/12 text-slate-100 focus:border-lime-400/50'
                    }`}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Space Reference Files</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-lime-300 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Add File</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.md,.csv,.json,.py,.js,.ts,.html,.xml"
                      onChange={handleAttachSpaceFile}
                      className="hidden"
                    />
                  </div>

                  {activeSpace.files.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Attach notes, briefs, CSVs, or code files so LE FLOU references them only inside{' '}
                      <strong>{activeSpace.name}</strong>.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {activeSpace.files.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                            <span className="truncate">{f.name}</span>
                            <span className="text-[10px] text-slate-400 shrink-0">{f.size}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSpace({
                                ...activeSpace,
                                files: activeSpace.files.filter((item) => item.id !== f.id),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: MODULAR MEMORY CONTROLS */}
          {activeTab === 'memory' && (
            <>
              <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div>
                  <div className="text-sm font-bold">Memory for {activeSpace.name}</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Isolated to this Space — personal details never bleed into work tasks.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSpace({ ...activeSpace, memoryEnabled: !activeSpace.memoryEnabled })
                  }
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    activeSpace.memoryEnabled ? 'bg-lime-400' : 'bg-slate-600'
                  }`}
                  aria-label="Toggle memory for current space"
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-slate-950 transition-transform ${
                      activeSpace.memoryEnabled ? 'left-5.5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Add Memory Fact */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newMemoryText}
                  onChange={(e) => setNewMemoryText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newMemoryText.trim()) {
                      onAddMemory(activeSpace.id, newMemoryText.trim());
                      setNewMemoryText('');
                    }
                  }}
                  placeholder={`Add a fact for ${activeSpace.name}...`}
                  className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900'
                      : 'bg-[#041216] border-white/15 text-white focus:border-lime-400/60'
                  }`}
                />
                <button
                  type="button"
                  disabled={!newMemoryText.trim()}
                  onClick={() => {
                    onAddMemory(activeSpace.id, newMemoryText.trim());
                    setNewMemoryText('');
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-white text-slate-950 text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Memory Items List */}
              <div className="space-y-2.5">
                {spaceMemories.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl border border-dashed border-white/15 text-xs text-slate-400">
                    No saved memories in <strong>{activeSpace.name}</strong> yet. Add preferences,
                    roles, or project facts above.
                  </div>
                ) : (
                  spaceMemories.map((mem) => (
                    <div
                      key={mem.id}
                      className={`p-3.5 rounded-2xl border space-y-2 ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0a2025] border-white/10'
                      }`}
                    >
                      {editingMemoryId === mem.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingMemoryText}
                            onChange={(e) => setEditingMemoryText(e.target.value)}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#041216] border border-lime-400/60 text-xs text-white focus:outline-hidden"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingMemoryText.trim()) {
                                onEditMemory(mem.id, editingMemoryText.trim());
                              }
                              setEditingMemoryId(null);
                            }}
                            className="p-1.5 rounded-lg bg-lime-400 text-slate-950 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-xs leading-relaxed ${
                              mem.enabled ? '' : 'line-through opacity-50'
                            }`}
                          >
                            {mem.content}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onToggleMemory(mem.id)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer ${
                                mem.enabled
                                  ? 'bg-lime-400/20 text-lime-200'
                                  : 'bg-white/10 text-slate-400'
                              }`}
                            >
                              {mem.enabled ? 'ON' : 'OFF'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMemoryId(mem.id);
                                setEditingMemoryText(mem.content);
                              }}
                              className="p-1 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMemory(mem.id)}
                              className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* TAB 3: PROACTIVE FOLLOW-UPS & RECURRING CHECK-INS */}
          {activeTab === 'reminders' && (
            <>
              <div>
                <h3 className="text-sm font-bold">Proactive Check-ins &amp; Tasks</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Schedule recurring briefings, reminders, or run automated prompts anytime.
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0a2025] border-white/10'
                }`}
              >
                <input
                  type="text"
                  value={reminderTitle}
                  onChange={(e) => setReminderTitle(e.target.value)}
                  placeholder="Check-in title (e.g. Morning Tech Brief)"
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-hidden ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-[#041216] border-white/15 text-white'
                  }`}
                />
                <textarea
                  rows={2}
                  value={reminderPrompt}
                  onChange={(e) => setReminderPrompt(e.target.value)}
                  placeholder="Prompt to run (e.g. Summarize top 3 priorities and suggest next steps)"
                  className={`w-full px-3 py-2 rounded-xl border text-xs resize-none focus:outline-hidden ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-[#041216] border-white/15 text-white'
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {(['once', 'daily', 'weekly'] as const).map((cad) => (
                      <button
                        key={cad}
                        type="button"
                        onClick={() => setReminderCadence(cad)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                          reminderCadence === cad
                            ? 'bg-lime-400 text-slate-950'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {cad}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="w-24 px-2 py-1 rounded-lg bg-[#041216] border border-white/15 text-[11px] text-white text-center font-mono"
                  />
                </div>
                <button
                  type="button"
                  disabled={!reminderTitle.trim() || !reminderPrompt.trim()}
                  onClick={() => {
                    onAddReminder({
                      spaceId: activeSpace.id,
                      title: reminderTitle.trim(),
                      prompt: reminderPrompt.trim(),
                      cadence: reminderCadence,
                      scheduleTime: reminderTime.trim() || '09:00 AM',
                    });
                    setReminderTitle('');
                    setReminderPrompt('');
                  }}
                  className="w-full py-2 rounded-xl bg-white hover:bg-lime-200 disabled:opacity-40 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Schedule Check-in
                </button>
              </div>

              <div className="space-y-2.5">
                {spaceReminders.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl border border-dashed border-white/15 text-xs text-slate-400">
                    No check-ins scheduled in <strong>{activeSpace.name}</strong> yet.
                  </div>
                ) : (
                  spaceReminders.map((rem) => (
                    <div
                      key={rem.id}
                      className={`p-3.5 rounded-2xl border space-y-2 ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0a2025] border-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div
                            className={`text-xs font-bold ${
                              rem.completed ? 'line-through opacity-50' : ''
                            }`}
                          >
                            {rem.title}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {rem.cadence} · {rem.scheduleTime}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onRunReminderNow(rem);
                              onClose();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-lime-400/20 text-lime-200 hover:bg-lime-400/30 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                            title="Run prompt now"
                          >
                            <Play className="w-3 h-3" />
                            <span>Run</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleReminder(rem.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 cursor-pointer"
                            title="Mark done"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteReminder(rem.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{rem.prompt}</p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
