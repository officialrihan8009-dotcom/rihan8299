import { useEffect } from 'react';
import {
  ArrowUpRight,
  Check,
  Download,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { SoftwareApp } from '../data/siteData';
import { getAccentClass, PlatformIcon } from './AppsSection';

function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('#')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface AppDetailModalProps {
  app: SoftwareApp | null;
  onClose: () => void;
  onEdit: (app: SoftwareApp) => void;
  onDelete: (id: string) => void;
  onRequest: (app: SoftwareApp) => void;
  onDownload: (app: SoftwareApp) => void;
}

export function AppDetailModal({
  app,
  onClose,
  onEdit,
  onDelete,
  onRequest,
  onDownload,
}: AppDetailModalProps) {
  useEffect(() => {
    if (!app) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [app, onClose]);

  if (!app) return null;

  const hasExternalUrl = isSafeExternalUrl(app.downloadUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm md:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1F2937] bg-[#11161F] text-[#F8FAFC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#1F2937] px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] font-mono-data">
            <span>{app.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{app.category}</span>
            {app.version && (
              <>
                <span aria-hidden="true">·</span>
                <span>v{app.version}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tool details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#334155] text-[#F8FAFC] transition-colors hover:bg-[#1F2937]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl shrink-0 ${getAccentClass(
                app.accent
              )}`}
            >
              <PlatformIcon platform={app.platform} className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="app-detail-title"
                className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC] md:text-3xl"
              >
                {app.name}
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">{app.tagline}</p>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-[#CBD5E1] md:text-base">
            {app.description}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#1F2937] py-4 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Platform</p>
              <p className="mt-0.5 font-medium text-[#F8FAFC]">{app.platform}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Size / Type</p>
              <p className="mt-0.5 font-mono-data font-medium text-[#F8FAFC]">
                {app.size}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Updated</p>
              <p className="mt-0.5 font-medium text-[#F8FAFC]">
                {app.updatedAt}
              </p>
            </div>
          </div>

          {app.uploadedFileName && (
            <p className="mt-4 text-xs text-[#94A3B8]">
              Uploaded file:{' '}
              <span className="font-mono-data text-[#F8FAFC]">
                {app.uploadedFileName}
              </span>
            </p>
          )}

          {app.features.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-medium text-[#94A3B8]">
                Key Features
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#E2E8F0]">
                {app.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#1F2937] pt-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(app);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#334155] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:bg-[#1F2937] whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(app.id);
                  onClose();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#7F1D1D] px-3.5 py-2 text-xs font-medium text-[#FCA5A5] transition-colors hover:bg-[#450A0A]/60 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>

            {app.uploadedFileName ? (
              <div className="flex flex-wrap items-center gap-2">
                {hasExternalUrl && (
                  <a
                    href={app.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#334155] px-4 py-2 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#1F2937] whitespace-nowrap"
                  >
                    Mirror Link
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onDownload(app)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap"
                >
                  Download File
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : hasExternalUrl ? (
              <a
                href={app.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap"
              >
                {app.platform === 'Web' ? (
                  <>
                    Open Web Tool
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Download Tool
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequest(app);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap"
              >
                Request Download Link
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
