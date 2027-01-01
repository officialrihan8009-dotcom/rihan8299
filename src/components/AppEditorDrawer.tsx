import { useEffect, useRef, useState } from 'react';
import { FileUp, Trash2, Upload, X } from 'lucide-react';
import type { AppAccent, SoftwareApp } from '../data/siteData';
import {
  deleteSoftwareFile,
  detectFileExtension,
  formatFileSize,
  saveSoftwareFile,
} from '../utils/softwareStore';

interface AppEditorDrawerProps {
  open: boolean;
  editingApp: SoftwareApp | null;
  initialMode?: 'file' | 'link';
  onClose: () => void;
  onSave: (app: SoftwareApp) => void;
}

const ACCENT_OPTIONS: { value: AppAccent; label: string; swatch: string }[] = [
  { value: 'cobalt', label: 'Cobalt', swatch: 'bg-[#2563EB]' },
  { value: 'obsidian', label: 'Navy', swatch: 'bg-[#0F172A] border border-[#3B82F6]' },
  { value: 'slate', label: 'Slate', swatch: 'bg-[#334155]' },
  { value: 'forest', label: 'Teal', swatch: 'bg-[#0F766E]' },
];

function cleanDisplayNameFromFile(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  return withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function AppEditorDrawer({
  open,
  editingApp,
  initialMode = 'file',
  onClose,
  onSave,
}: AppEditorDrawerProps) {
  const [mode, setMode] = useState<'file' | 'link'>(initialMode);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState<SoftwareApp['platform']>('Windows');
  const [category, setCategory] = useState('Service Tool');
  const [version, setVersion] = useState('1.0');
  const [size, setSize] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [accent, setAccent] = useState<AppAccent>('cobalt');

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [existingFileName, setExistingFileName] = useState('');
  const [existingFileSize, setExistingFileSize] = useState(0);
  const [existingFileType, setExistingFileType] = useState('');
  const [removeStoredFile, setRemoveStoredFile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setPendingFile(null);
    setRemoveStoredFile(false);
    setIsDragging(false);
    setSaving(false);

    if (editingApp) {
      setMode(
        editingApp.uploadedFileName
          ? 'file'
          : editingApp.downloadUrl
            ? 'link'
            : initialMode
      );
      setName(editingApp.name);
      setTagline(editingApp.tagline);
      setDescription(editingApp.description);
      setPlatform(editingApp.platform);
      setCategory(editingApp.category);
      setVersion(editingApp.version);
      setSize(editingApp.size);
      setDownloadUrl(editingApp.downloadUrl);
      setFeaturesText(editingApp.features.join('\n'));
      setAccent(editingApp.accent);
      setExistingFileName(editingApp.uploadedFileName || '');
      setExistingFileSize(editingApp.uploadedFileSize || 0);
      setExistingFileType(editingApp.uploadedFileType || '');
    } else {
      setMode(initialMode);
      setName('');
      setTagline('');
      setDescription('');
      setPlatform('Windows');
      setCategory('Service Tool');
      setVersion('1.0');
      setSize('');
      setDownloadUrl('');
      setFeaturesText('');
      setAccent('cobalt');
      setExistingFileName('');
      setExistingFileSize(0);
      setExistingFileType('');
    }
  }, [editingApp, open, initialMode]);

  useEffect(() => {
    if (open && mode === 'link') {
      const id = window.setTimeout(() => urlInputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, saving]);

  if (!open) return null;

  const applySelectedFile = (file: File) => {
    setError('');
    setPendingFile(file);
    setRemoveStoredFile(false);

    const ext = detectFileExtension(file.name);
    const formattedSize = formatFileSize(file.size);
    setSize(ext ? `${formattedSize} ${ext}` : formattedSize);

    if (['APK', 'XAPK', 'AAB'].includes(ext)) {
      setPlatform('Android');
    } else if (['EXE', 'MSI', 'MSIX', 'BAT'].includes(ext)) {
      setPlatform('Windows');
    } else if (['ZIP', 'RAR', '7Z', 'PDF'].includes(ext)) {
      setPlatform('Drivers');
    }

    if (!name.trim()) {
      setName(cleanDisplayNameFromFile(file.name));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      applySelectedFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      applySelectedFile(file);
    }
  };

  const handleClearFile = () => {
    setPendingFile(null);
    setExistingFileName('');
    setExistingFileSize(0);
    setExistingFileType('');
    setRemoveStoredFile(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a software or app name.');
      return;
    }
    const cleanUrl = downloadUrl.trim();
    if (
      cleanUrl &&
      !cleanUrl.startsWith('#') &&
      !/^https?:\/\//i.test(cleanUrl)
    ) {
      setError('Link URL should start with https:// or http://');
      return;
    }

    setSaving(true);
    setError('');

    const appId = editingApp?.id || `app-${Date.now()}`;
    let uploadedFileName = removeStoredFile
      ? undefined
      : existingFileName || undefined;
    let uploadedFileSize = removeStoredFile
      ? undefined
      : existingFileSize || undefined;
    let uploadedFileType = removeStoredFile
      ? undefined
      : existingFileType || undefined;

    try {
      if (pendingFile) {
        await saveSoftwareFile(appId, pendingFile);
        uploadedFileName = pendingFile.name;
        uploadedFileSize = pendingFile.size;
        uploadedFileType = pendingFile.type || 'application/octet-stream';
      } else if (removeStoredFile && editingApp?.uploadedFileName) {
        await deleteSoftwareFile(appId);
      }
    } catch (err) {
      setSaving(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save the uploaded file in this browser.'
      );
      return;
    }

    const features = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const monthYear = new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });

    onSave({
      id: appId,
      name: name.trim(),
      tagline: tagline.trim() || 'Technician tool and download package.',
      description:
        description.trim() ||
        'Clean, reliable software utility ready for mobile servicing desks.',
      platform,
      category: category.trim() || 'Service Tool',
      version: version.trim(),
      size:
        size.trim() ||
        (platform === 'Web' ? 'Browser Ready' : 'Downloadable'),
      downloadUrl: cleanUrl,
      uploadedFileName,
      uploadedFileSize,
      uploadedFileType,
      features,
      updatedAt: monthYear,
      accent,
    });
    setSaving(false);
    onClose();
  };

  const activeFileName =
    pendingFile?.name || (!removeStoredFile ? existingFileName : '');
  const activeFileSize =
    pendingFile?.size || (!removeStoredFile ? existingFileSize : 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-editor-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#1F2937] bg-[#11161F] text-[#F8FAFC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1F2937] px-6 py-4">
          <div>
            <h2 id="app-editor-title" className="font-display text-lg font-bold">
              {editingApp ? 'Edit Software / App' : 'Upload Software or Link'}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Pick a file from your device or paste a cloud download link.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close software editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#334155] text-[#F8FAFC] transition-colors hover:bg-[#1F2937] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {/* Mode Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Choose upload file or add link"
              className="grid grid-cols-2 gap-1 rounded-lg bg-[#0A0D12] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'file'}
                onClick={() => setMode('file')}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'file'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'link'}
                onClick={() => setMode('link')}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'link'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Add Link
              </button>
            </div>

            {mode === 'file' ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".apk,.xapk,.exe,.msi,.zip,.rar,.7z,.dmg,.pkg,.pdf,*/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {activeFileName ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#334155] bg-[#0A0D12] p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                        <FileUp className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F8FAFC]">
                          {activeFileName}
                        </p>
                        <p className="text-xs text-[#94A3B8] font-mono-data">
                          {formatFileSize(activeFileSize)} ·{' '}
                          {pendingFile ? 'Ready to save' : 'Stored in browser'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-md border border-[#334155] bg-[#161D29] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#60A5FA]"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        aria-label="Remove uploaded file"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#7F1D1D] bg-[#450A0A]/40 text-[#FCA5A5] transition-colors hover:bg-[#7F1D1D]/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
                      isDragging
                        ? 'border-[#3B82F6] bg-[#1E3A8A]/20'
                        : 'border-[#334155] bg-[#0A0D12]'
                    }`}
                  >
                    <Upload className="h-6 w-6 text-[#60A5FA]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#F8FAFC]">
                      Drop your software file here
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      APK, EXE, MSI, ZIP, Driver Pack or PDF
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3B82F6]"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Choose File from Device
                    </button>
                  </div>
                )}

                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  Uploaded files save locally in this browser for instant download.
                  Use the Add Link tab to share downloads with other phones or PCs.
                </p>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="app-url-top"
                  className="block text-xs font-medium text-[#94A3B8]"
                >
                  Download or App Link URL
                </label>
                <input
                  id="app-url-top"
                  ref={urlInputRef}
                  type="url"
                  placeholder="https://drive.google.com/... or MediaFire link"
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  Works on every device—paste a Google Drive, MediaFire, GitHub,
                  or Play Store link.
                </p>
              </div>
            )}

            <div className="border-t border-[#1F2937] pt-4">
              <label htmlFor="app-name" className="block text-xs font-medium text-[#94A3B8]">
                Software / App Name
              </label>
              <input
                id="app-name"
                type="text"
                placeholder="e.g. Qualcomm USB Driver"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="app-tagline" className="block text-xs font-medium text-[#94A3B8]">
                Short Summary
              </label>
              <input
                id="app-tagline"
                type="text"
                placeholder="One-line description shown on the card"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="app-platform" className="block text-xs font-medium text-[#94A3B8]">
                  Section / Platform
                </label>
                <select
                  id="app-platform"
                  value={platform}
                  onChange={(e) =>
                    setPlatform(e.target.value as SoftwareApp['platform'])
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                >
                  <option value="Windows">Windows</option>
                  <option value="Android">Android</option>
                  <option value="Drivers">Drivers</option>
                  <option value="Web">Web</option>
                </select>
              </div>
              <div>
                <label htmlFor="app-category" className="block text-xs font-medium text-[#94A3B8]">
                  Category
                </label>
                <input
                  id="app-category"
                  type="text"
                  placeholder="Service Tool"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="app-version" className="block text-xs font-medium text-[#94A3B8]">
                  Version
                </label>
                <input
                  id="app-version"
                  type="text"
                  placeholder="1.0"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 font-mono-data text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="app-size" className="block text-xs font-medium text-[#94A3B8]">
                  Size / Format
                </label>
                <input
                  id="app-size"
                  type="text"
                  placeholder="Auto-filled on upload"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 font-mono-data text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {mode === 'file' && (
              <div>
                <label htmlFor="app-url-mirror" className="block text-xs font-medium text-[#94A3B8]">
                  Optional Cloud Mirror Link
                </label>
                <input
                  id="app-url-mirror"
                  type="url"
                  placeholder="https://drive.google.com/... (optional)"
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            )}

            <div>
              <span className="block text-xs font-medium text-[#94A3B8]">
                Icon Color
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {ACCENT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setAccent(option.value)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      accent === option.value
                        ? 'border-[#3B82F6] bg-[#161D29] text-[#F8FAFC]'
                        : 'border-[#334155] text-[#94A3B8] hover:border-[#64748B]'
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-sm ${option.swatch}`} />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="app-desc" className="block text-xs font-medium text-[#94A3B8]">
                Description
              </label>
              <textarea
                id="app-desc"
                rows={3}
                placeholder="Notes on supported models, installation, or usage..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm leading-relaxed text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="app-features" className="block text-xs font-medium text-[#94A3B8]">
                Features (One per line)
              </label>
              <textarea
                id="app-features"
                rows={3}
                placeholder={'Supports Windows 10/11\nFast driver detection\nNo extra setup'}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm leading-relaxed text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#1F2937] bg-[#0A0D12] px-6 py-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-[#1F2937] hover:text-[#F8FAFC] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] disabled:opacity-60 whitespace-nowrap"
            >
              {saving ? 'Saving...' : editingApp ? 'Save Changes' : 'Add to Hub'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
