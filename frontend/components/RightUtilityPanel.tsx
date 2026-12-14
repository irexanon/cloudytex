import React, { useMemo, useState } from 'react';
import {
  Plus,
  UploadCloud,
  FolderOpen,
  FolderPlus,
  Globe,
  X,
  Download,
  Edit3,
  Share2,
  Eye,
  FileArchive,
  Trash2,
  RotateCcw,
  ExternalLink,
  Image as ImageIcon,
  FileText,
  Music,
  Film,
  Archive,
  ArrowLeft,
  HardDrive,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import FileIcon from './FileIcon';
import DetailRow from './DetailRow';
import TelegramIcon from './Icons/TelegramIcon';

interface RightUtilityPanelProps {
  selectedAccount: any | null;
  accounts: any[];
  files: any[];
  selectedFile: any | null;
  isTrashView: boolean;
  showThumbnails: boolean;
  pathLabel: string;
  renderProviderBadge: (accountType: string, size?: 'sm' | 'md') => React.ReactNode;
  sanitizeSafeWebUrl: (rawUrl: unknown, allowRelativePath?: boolean) => string | null;
  onSelectAccount: (accountId: string) => void;
  onOpenDrivesPanel: () => void;
  onCloseFileInspector: () => void;
  onUploadFiles: () => void;
  onUploadFolder: () => void;
  onCreateFolder: () => void;
  onUploadFromUrl: () => void;
  onDownload: (fileId: string) => void;
  onRename: (fileId: string, name: string) => void;
  onShare: (fileOrId: any) => void;
  onPreview: (file: any) => void;
  onUnzip: (file: any) => void;
  onDeleteFile: (fileId: string) => void;
  onRestoreFile: (fileId: string) => void;
  onPermanentDeleteFile: (fileId: string) => void;
  onEmptyTrash: () => void;
  onExitTrash: () => void;
}

function parseFileSizeToBytes(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return raw;
  if (typeof raw !== 'string') return 0;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '—' || trimmed === '-' || /^folder$/i.test(trimmed)) return 0;
  const match = trimmed.match(/^([\d.,]+)\s*(B|KB|KiB|MB|MiB|GB|GiB|TB|TiB)?$/i);
  if (!match) return 0;
  const val = parseFloat(match[1].replace(/,/g, ''));
  if (!Number.isFinite(val) || val <= 0) return 0;
  const unit = (match[2] || 'B').toUpperCase();
  const multipliers: Record<string, number> = {
    B: 1,
    KB: 1024,
    KIB: 1024,
    MB: 1024 ** 2,
    MIB: 1024 ** 2,
    GB: 1024 ** 3,
    GIB: 1024 ** 3,
    TB: 1024 ** 4,
    TIB: 1024 ** 4,
  };
  return Math.round(val * (multipliers[unit] || 1));
}

function formatBytesCompact(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

type CategoryKey = 'images' | 'documents' | 'audio' | 'videos' | 'other';

function classifyFileCategory(file: any): CategoryKey {
  const type = String(file?.type || '').toLowerCase();
  const name = String(file?.name || '').toLowerCase();
  if (type === 'image' || /\.(png|jpe?g|gif|webp|svg|bmp|heic|avif)$/.test(name)) return 'images';
  if (type === 'video' || /\.(mp4|mkv|mov|webm|avi|m4v)$/.test(name)) return 'videos';
  if (type === 'audio' || /\.(mp3|wav|ogg|flac|m4a|aac)$/.test(name)) return 'audio';
  if (
    type === 'pdf' ||
    type === 'document' ||
    type === 'doc' ||
    type === 'text' ||
    type === 'sheet' ||
    type === 'slide' ||
    /\.(pdf|docx?|xlsx?|pptx?|txt|md|csv|rtf|json|xml)$/.test(name)
  ) {
    return 'documents';
  }
  return 'other';
}

export default function RightUtilityPanel({
  selectedAccount,
  accounts,
  files,
  selectedFile,
  isTrashView,
  showThumbnails,
  pathLabel,
  renderProviderBadge,
  sanitizeSafeWebUrl,
  onSelectAccount,
  onOpenDrivesPanel,
  onCloseFileInspector,
  onUploadFiles,
  onUploadFolder,
  onCreateFolder,
  onUploadFromUrl,
  onDownload,
  onRename,
  onShare,
  onPreview,
  onUnzip,
  onDeleteFile,
  onRestoreFile,
  onPermanentDeleteFile,
  onEmptyTrash,
  onExitTrash,
}: RightUtilityPanelProps) {
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  const isTgDrive = selectedAccount?.accountType === 'tgdrive';

  // Compute dynamic file-type breakdown from the actual loaded files in the active view
  const breakdown = useMemo(() => {
    const totals: Record<CategoryKey, { count: number; bytes: number }> = {
      images: { count: 0, bytes: 0 },
      documents: { count: 0, bytes: 0 },
      audio: { count: 0, bytes: 0 },
      videos: { count: 0, bytes: 0 },
      other: { count: 0, bytes: 0 },
    };
    let folderCount = 0;
    let totalFileBytes = 0;
    let totalFiles = 0;

    for (const file of files) {
      if (file?.type === 'folder') {
        folderCount += 1;
        continue;
      }
      totalFiles += 1;
      const bytes = parseFileSizeToBytes(file?.sizeBytes ?? file?.rawSize ?? file?.size);
      totalFileBytes += bytes;
      const cat = classifyFileCategory(file);
      totals[cat].count += 1;
      totals[cat].bytes += bytes;
    }

    return { totals, folderCount, totalFileBytes, totalFiles };
  }, [files]);

  const rawPct = Number(selectedAccount?.percentage ?? 0);
  const clampedPct = Number.isFinite(rawPct) ? Math.min(100, Math.max(0, Math.round(rawPct))) : 0;
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = isTgDrive
    ? ringCircumference * 0.22
    : ringCircumference * (1 - clampedPct / 100);

  const categoryRows: Array<{
    key: CategoryKey;
    label: string;
    icon: React.ReactNode;
    barClass: string;
    iconClass: string;
  }> = [
    {
      key: 'images',
      label: 'Images',
      icon: <ImageIcon size={15} />,
      barClass: 'bg-[#4361ee]',
      iconClass: 'bg-[#4361ee]/12 text-[#4361ee]',
    },
    {
      key: 'documents',
      label: 'Documents',
      icon: <FileText size={15} />,
      barClass: 'bg-amber-500',
      iconClass: 'bg-amber-500/12 text-amber-500',
    },
    {
      key: 'audio',
      label: 'Audio',
      icon: <Music size={15} />,
      barClass: 'bg-violet-500',
      iconClass: 'bg-violet-500/12 text-violet-500',
    },
    {
      key: 'videos',
      label: 'Videos',
      icon: <Film size={15} />,
      barClass: 'bg-rose-500',
      iconClass: 'bg-rose-500/12 text-rose-500',
    },
    {
      key: 'other',
      label: 'Others',
      icon: <Archive size={15} />,
      barClass: 'bg-emerald-500',
      iconClass: 'bg-emerald-500/12 text-emerald-500',
    },
  ];

  const denominatorBytes = Math.max(breakdown.totalFileBytes, 1);

  return (
    <aside className="hidden xl:flex w-[308px] 2xl:w-[324px] shrink-0 h-full min-h-0 flex-col bg-[var(--rail)] border-l border-[var(--bd)] overflow-hidden">
      {/* Top Action Header */}
      <div className="px-5 pt-4 pb-3.5 border-b border-[var(--bd)] shrink-0">
        {isTrashView ? (
          <button
            type="button"
            onClick={onExitTrash}
            className="w-full h-11 px-4 rounded-xl bg-[var(--sf)] border border-[var(--bd)] hover:border-[var(--primary)]/50 text-[var(--tx)] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <ArrowLeft size={16} />
            <span>Back to Drive</span>
          </button>
        ) : (
          <div className="relative">
            <button
              type="button"
              disabled={!selectedAccount}
              onClick={() => setAddMenuOpen(prev => !prev)}
              aria-expanded={addMenuOpen}
              className="w-full h-11 px-4 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--on-primary)] text-[13.5px] font-semibold flex items-center justify-between gap-2 shadow-sm transition-all active:scale-[0.99] disabled:opacity-40 whitespace-nowrap"
            >
              <span className="flex items-center gap-2">
                <Plus size={17} strokeWidth={2.5} />
                <span>Add new</span>
              </span>
              <ChevronDown
                size={15}
                className={`opacity-85 transition-transform duration-150 ${addMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {addMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setAddMenuOpen(false)} />
                <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-[var(--sf)] border border-[var(--bd)] shadow-2xl z-50 p-1.5 space-y-0.5">
                  <div className="px-3 py-1.5 border-b border-[var(--bd)] mb-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--sub)]">
                      Target folder
                    </p>
                    <p className="text-xs font-semibold text-[var(--tx)] truncate mt-0.5">{pathLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAddMenuOpen(false);
                      onUploadFiles();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[var(--tx)] hover:bg-[var(--hover)] transition-colors"
                  >
                    <UploadCloud size={15} className="text-[var(--primary)] shrink-0" />
                    <span>Upload files</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddMenuOpen(false);
                      onUploadFolder();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[var(--tx)] hover:bg-[var(--hover)] transition-colors"
                  >
                    <FolderOpen size={15} className="text-amber-500 shrink-0" />
                    <span>Upload folder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddMenuOpen(false);
                      onCreateFolder();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[var(--tx)] hover:bg-[var(--hover)] transition-colors"
                  >
                    <FolderPlus size={15} className="text-[var(--primary)] shrink-0" />
                    <span>New folder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddMenuOpen(false);
                      onUploadFromUrl();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[var(--tx)] hover:bg-[var(--hover)] transition-colors"
                  >
                    <Globe size={15} className="text-emerald-500 shrink-0" />
                    <span>Upload from URL</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Contextual Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-5 scrollbar-thin">
        {selectedFile ? (
          /* MODE 1: Docked File Details Inspector */
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold text-[var(--tx)]">File details</h3>
              <button
                type="button"
                onClick={onCloseFileInspector}
                className="w-7 h-7 rounded-lg hover:bg-[var(--hover)] text-[var(--sub)] hover:text-[var(--tx)] flex items-center justify-center transition-colors"
                title="Close details"
                aria-label="Close file details"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--sf)] border border-[var(--bd)] flex flex-col items-center text-center gap-3">
              <FileIcon
                file={selectedFile}
                type={selectedFile.type}
                size="lg"
                isTg={selectedFile.isTgDrive}
                accountId={selectedAccount?.id || null}
                showThumbnails={showThumbnails}
              />
              <div className="space-y-1 max-w-full min-w-0">
                <h4 className="font-semibold text-[13.5px] text-[var(--tx)] break-words leading-snug">
                  {selectedFile.name}
                </h4>
                <p className="text-xs font-mono text-[var(--sub)] tabular-nums">
                  {selectedFile.type === 'folder' ? 'Folder' : selectedFile.size || '—'}
                </p>
                {selectedFile.isTgDrive && (
                  <p className="text-[11px] font-medium text-sky-500 flex items-center justify-center gap-1 pt-0.5">
                    <TelegramIcon size={11} />
                    <span>Telegram storage</span>
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3 px-0.5">
              <DetailRow
                label="Type"
                value={
                  selectedFile.type
                    ? selectedFile.type.charAt(0).toUpperCase() + selectedFile.type.slice(1)
                    : 'File'
                }
              />
              <DetailRow label="Created" value={selectedFile.createdAt || '—'} />
              <DetailRow label="Modified" value={selectedFile.modified || '—'} />
              {selectedFile.folder !== undefined && (
                <DetailRow label="Location" value={selectedFile.folder || 'Root'} />
              )}
              {selectedAccount && (
                <DetailRow
                  label="Drive"
                  value={selectedAccount.name || (isTgDrive ? 'TG Drive' : selectedAccount.email)}
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {isTrashView ? (
                <>
                  <button
                    type="button"
                    onClick={() => onRestoreFile(selectedFile.id)}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-emerald-500/12 text-[var(--sub)] hover:text-emerald-500 transition-colors border border-[var(--bd)]"
                  >
                    <RotateCcw size={16} />
                    <span className="text-[11.5px] font-medium">Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPermanentDeleteFile(selectedFile.id)}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-rose-500/12 text-[var(--sub)] hover:text-rose-500 transition-colors border border-[var(--bd)]"
                  >
                    <Trash2 size={16} />
                    <span className="text-[11.5px] font-medium">Delete forever</span>
                  </button>
                </>
              ) : (
                <>
                  {selectedFile.type !== 'folder' && (
                    <button
                      type="button"
                      onClick={() => onDownload(selectedFile.id)}
                      className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-[var(--sel)] text-[var(--sub)] hover:text-[var(--primary)] transition-colors border border-[var(--bd)]"
                    >
                      <Download size={16} />
                      <span className="text-[11.5px] font-medium">Download</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRename(selectedFile.id, selectedFile.name)}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-[var(--sel)] text-[var(--sub)] hover:text-[var(--primary)] transition-colors border border-[var(--bd)]"
                  >
                    <Edit3 size={16} />
                    <span className="text-[11.5px] font-medium">Rename</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onShare(selectedFile.type === 'folder' ? selectedFile : selectedFile.id)}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-[var(--sel)] text-[var(--sub)] hover:text-[var(--primary)] transition-colors border border-[var(--bd)]"
                  >
                    <Share2 size={16} />
                    <span className="text-[11.5px] font-medium">
                      {selectedFile.type === 'folder' ? 'Share folder' : 'Share'}
                    </span>
                  </button>
                  {['image', 'video', 'audio', 'pdf'].includes(selectedFile.type) && (
                    <button
                      type="button"
                      onClick={() => onPreview(selectedFile)}
                      className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-violet-500/12 text-[var(--sub)] hover:text-violet-500 transition-colors border border-[var(--bd)]"
                    >
                      <Eye size={16} />
                      <span className="text-[11.5px] font-medium">Preview</span>
                    </button>
                  )}
                  {String(selectedFile.name || '').toLowerCase().endsWith('.zip') && (
                    <button
                      type="button"
                      onClick={() => onUnzip(selectedFile)}
                      className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-[var(--sel)] text-[var(--sub)] hover:text-[var(--primary)] transition-colors border border-[var(--bd)]"
                    >
                      <FileArchive size={16} />
                      <span className="text-[11.5px] font-medium">Unzip</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteFile(selectedFile.id)}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[var(--sf)] rounded-xl hover:bg-rose-500/12 text-[var(--sub)] hover:text-rose-500 transition-colors border border-[var(--bd)]"
                  >
                    <Trash2 size={16} />
                    <span className="text-[11.5px] font-medium">Trash</span>
                  </button>
                </>
              )}
            </div>

            {(() => {
              const safeExternalUrl = !selectedFile.isTgDrive
                ? sanitizeSafeWebUrl(selectedFile.webViewLink)
                : null;
              if (!safeExternalUrl) return null;
              return (
                <a
                  href={safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-[var(--sel)] text-[var(--primary)] dark:text-[var(--primary-accent)] text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity"
                >
                  <ExternalLink size={14} />
                  <span>
                    Open in {selectedAccount?.accountType === 'onedrive' ? 'OneDrive' : 'Google Drive'}
                  </span>
                </a>
              );
            })()}
          </div>
        ) : isTrashView ? (
          /* MODE 2: Trash Storage Summary Card */
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-[var(--sf)] border border-[var(--bd)] text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center mx-auto">
                <Trash2 size={22} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--tx)]">Trash overview</h3>
                <p className="text-xs text-[var(--sub)] mt-1 tabular-nums">
                  {files.length} {files.length === 1 ? 'item' : 'items'}
                  {breakdown.totalFileBytes > 0 ? ` · ${formatBytesCompact(breakdown.totalFileBytes)}` : ''}
                </p>
              </div>
              {files.length > 0 && (
                <button
                  type="button"
                  onClick={onEmptyTrash}
                  className="w-full h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 size={14} />
                  <span>Empty Trash</span>
                </button>
              )}
            </div>

            {files.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-0.5">
                  <h4 className="text-xs font-semibold text-[var(--sub)]">Items in trash</h4>
                  <span className="text-[11px] font-mono text-[var(--sub)] tabular-nums">
                    {formatBytesCompact(breakdown.totalFileBytes)}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {categoryRows.map((row) => {
                    const stats = breakdown.totals[row.key];
                    if (stats.count === 0) return null;
                    const pct = Math.max(6, Math.round((stats.bytes / denominatorBytes) * 100));
                    return (
                      <div key={row.key} className="p-3 rounded-xl bg-[var(--sf)] border border-[var(--bd)] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${row.iconClass}`}>
                              {row.icon}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[var(--tx)] truncate">{row.label}</p>
                              <p className="text-[11px] text-[var(--sub)] tabular-nums">
                                {stats.count} {stats.count === 1 ? 'file' : 'files'}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-mono font-medium text-[var(--tx)] tabular-nums shrink-0">
                            {formatBytesCompact(stats.bytes)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--tr)] overflow-hidden">
                          <div className={`h-full rounded-full ${row.barClass}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* MODE 3: Default Storage Overview + Circular Gauge + File Breakdown */
          <div className="space-y-5">
            {/* Circular Storage Gauge Card */}
            <div className="p-5 rounded-2xl bg-[var(--sf)] border border-[var(--bd)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold text-[var(--tx)]">Storage</h3>
                {selectedAccount && (
                  <button
                    type="button"
                    onClick={onOpenDrivesPanel}
                    className="text-[11.5px] font-medium text-[var(--primary)] dark:text-[var(--primary-accent)] hover:underline flex items-center gap-0.5"
                  >
                    <span>Switch</span>
                    <ChevronRight size={13} />
                  </button>
                )}
              </div>

              {/* SVG Donut Ring */}
              <div className="flex flex-col items-center justify-center py-1">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="64"
                      cy="64"
                      r={ringRadius}
                      fill="none"
                      stroke="var(--tr)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={ringRadius}
                      fill="none"
                      stroke={
                        !isTgDrive && clampedPct >= 90
                          ? '#ef4444'
                          : isTgDrive
                          ? 'var(--tt)'
                          : 'var(--primary)'
                      }
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringDashOffset}
                      className="transition-[stroke-dashoffset] duration-500 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                    {isTgDrive ? (
                      <>
                        <span className="text-xl font-bold text-[var(--tx)] tabular-nums leading-none">
                          {breakdown.totalFiles}
                        </span>
                        <span className="text-[10.5px] font-medium text-[var(--sub)] mt-1">
                          {breakdown.totalFiles === 1 ? 'file here' : 'files here'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl font-bold text-[var(--tx)] tabular-nums leading-none">
                          {clampedPct}%
                        </span>
                        <span className="text-[10.5px] font-medium text-[var(--sub)] mt-1">used</span>
                      </>
                    )}
                  </div>
                </div>

                {selectedAccount && (
                  <div className="mt-3 text-center space-y-0.5 max-w-full">
                    <p className="text-xs font-semibold text-[var(--tx)] tabular-nums">
                      {isTgDrive
                        ? `${formatBytesCompact(breakdown.totalFileBytes)} in current view`
                        : `${selectedAccount.usage || '0 B'} of ${selectedAccount.total || '—'}`}
                    </p>
                    <p className="text-[11px] text-[var(--sub)] truncate max-w-[230px]">
                      {selectedAccount.name || (isTgDrive ? 'TG Drive' : selectedAccount.email)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Current Folder Breakdown by File Type */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h4 className="text-xs font-semibold text-[var(--sub)]">Folder breakdown</h4>
                <span className="text-[11px] font-mono text-[var(--sub)] tabular-nums">
                  {breakdown.folderCount > 0 ? `${breakdown.folderCount} folders · ` : ''}
                  {breakdown.totalFiles} files
                </span>
              </div>

              <div className="rounded-2xl bg-[var(--sf)] border border-[var(--bd)] divide-y divide-[var(--bd)]/60 overflow-hidden">
                {categoryRows.map((row) => {
                  const stats = breakdown.totals[row.key];
                  const pct =
                    breakdown.totalFileBytes > 0 && stats.bytes > 0
                      ? Math.min(100, Math.max(4, Math.round((stats.bytes / denominatorBytes) * 100)))
                      : 0;
                  return (
                    <div key={row.key} className="px-3.5 py-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${row.iconClass}`}>
                            {row.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[var(--tx)] truncate leading-tight">
                              {row.label}
                            </p>
                            <p className="text-[10.5px] text-[var(--sub)] tabular-nums leading-tight mt-0.5">
                              {stats.count} {stats.count === 1 ? 'file' : 'files'}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11.5px] font-mono font-medium text-[var(--tx)] tabular-nums shrink-0">
                          {formatBytesCompact(stats.bytes)}
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-[var(--tr)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Connected Drives Overview (when 2+ drives connected) */}
            {accounts.length > 1 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <h4 className="text-xs font-semibold text-[var(--sub)]">Connected drives</h4>
                  <span className="text-[11px] font-mono text-[var(--sub)] tabular-nums">
                    {accounts.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {accounts.slice(0, 4).map((acc) => {
                    const isActive = acc.id === selectedAccount?.id;
                    const label = acc.name || (acc.accountType === 'tgdrive' ? 'TG Drive' : acc.email);
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => onSelectAccount(acc.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border text-left transition-colors ${
                          isActive
                            ? 'bg-[var(--sel)] border-[var(--primary)]/45 text-[var(--tx)]'
                            : 'bg-[var(--sf)] border-[var(--bd)] text-[var(--tx)] hover:bg-[var(--hover)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {renderProviderBadge(acc.accountType, 'sm')}
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate leading-tight">{label}</p>
                            <p className="text-[10.5px] text-[var(--sub)] truncate tabular-nums mt-0.5">
                              {acc.accountType === 'tgdrive'
                                ? 'Telegram Channel'
                                : `${acc.usage || '0 B'} / ${acc.total || '—'}`}
                            </p>
                          </div>
                        </div>
                        {acc.accountType !== 'tgdrive' && (
                          <span className="text-[11px] font-mono font-semibold text-[var(--sub)] tabular-nums shrink-0">
                            {Math.round(Number(acc.percentage || 0))}%
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {accounts.length > 4 && (
                    <button
                      type="button"
                      onClick={onOpenDrivesPanel}
                      className="w-full py-2 rounded-xl text-xs font-medium text-[var(--primary)] dark:text-[var(--primary-accent)] hover:bg-[var(--hover)] transition-colors flex items-center justify-center gap-1"
                    >
                      <HardDrive size={13} />
                      <span>View all {accounts.length} drives</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
