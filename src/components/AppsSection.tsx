import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Download,
  Globe,
  Link2,
  Monitor,
  Plus,
  Search,
  Smartphone,
  Upload,
} from 'lucide-react';
import type {
  AppAccent,
  SoftwareApp,
  SoftwarePlatform,
} from '../data/siteData';

const PLATFORMS: SoftwarePlatform[] = ['All', 'Windows', 'Android', 'Drivers', 'Web'];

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

export function getAccentClass(accent: AppAccent): string {
  switch (accent) {
    case 'cobalt':
      return 'bg-[#2563EB] text-white';
    case 'forest':
      return 'bg-[#0F766E] text-white';
    case 'slate':
      return 'bg-[#1E293B] text-[#E2E8F0] border border-[#334155]';
    case 'obsidian':
    default:
      return 'bg-[#0F172A] text-[#93C5FD] border border-[#1E3A8A]/70';
  }
}

export function PlatformIcon({
  platform,
  className = 'h-5 w-5',
}: {
  platform: SoftwareApp['platform'];
  className?: string;
}) {
  if (platform === 'Android') {
    return <Smartphone className={className} aria-hidden="true" />;
  }
  if (platform === 'Windows') {
    return <Monitor className={className} aria-hidden="true" />;
  }
  if (platform === 'Drivers') {
    return <Cpu className={className} aria-hidden="true" />;
  }
  return <Globe className={className} aria-hidden="true" />;
}

interface AppsSectionProps {
  apps: SoftwareApp[];
  onSelectApp: (app: SoftwareApp) => void;
  onAddApp: (mode?: 'file' | 'link') => void;
  onRequestApp: (app: SoftwareApp) => void;
  onDownloadApp: (app: SoftwareApp) => void;
  downloadError?: string;
}

export function AppsSection({
  apps,
  onSelectApp,
  onAddApp,
  onRequestApp,
  onDownloadApp,
  downloadError,
}: AppsSectionProps) {
  const [platform, setPlatform] = useState<SoftwarePlatform>('All');
  const [query, setQuery] = useState('');

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((item) => {
      const matchesPlatform = platform === 'All' || item.platform === platform;
      if (!matchesPlatform) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q)
      );
    });
  }, [apps, platform, query]);

  return (
    <section
      id="tools"
      className="scroll-mt-20 border-t border-[#1F2937] bg-[#0D1118] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-[#60A5FA]">
              Software & Tool Downloads
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] [text-wrap:balance] md:text-4xl">
              Upload, organize, and download repair software.
            </h2>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, drivers, APK..."
              aria-label="Search software and tools"
              className="w-full rounded-lg border border-[#1F2937] bg-[#11161F] py-2.5 pr-3.5 pl-10 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>

        {/* Dedicated Upload / Add Link Action Strip */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-[#2563EB]/50 bg-[#11161F] p-5 sm:flex-row sm:items-center md:p-6">
          <div>
            <p className="font-display text-base font-bold text-[#F8FAFC]">
              Add your own software file or download link
            </p>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Upload APK, EXE, MSI, ZIP, or PDF directly from your device—or paste a Google Drive, MediaFire, or Play Store link.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onAddApp('file')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap shrink-0"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => onAddApp('link')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#334155] bg-[#161D29] px-4 py-2 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#60A5FA] whitespace-nowrap shrink-0"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              Add Link
            </button>
          </div>
        </div>

        {/* Platform Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#1F2937] pb-4">
          <div
            role="tablist"
            aria-label="Filter software by platform"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#11161F] p-1"
          >
            {PLATFORMS.map((item) => {
              const isActive = platform === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPlatform(item)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#94A3B8] tabular-nums">
            {filteredApps.length} {filteredApps.length === 1 ? 'item' : 'items'} available
          </p>
        </div>

        {downloadError && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-[#7F1D1D] bg-[#450A0A]/60 px-4 py-2.5 text-sm text-[#FCA5A5]"
          >
            {downloadError}
          </p>
        )}

        {filteredApps.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#1F2937] bg-[#11161F] px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-[#F8FAFC]">
              No matching tools found.
            </p>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Try clearing your search or upload a new file above.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setPlatform('All');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#334155] bg-[#161D29] px-4 py-2 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#60A5FA]"
            >
              Show All Tools
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredApps.map((app) => {
              const hasExternalUrl = isSafeExternalUrl(app.downloadUrl);
              const isHashLink = app.downloadUrl.trim().startsWith('#');

              return (
                <article
                  key={app.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#1F2937] bg-[#11161F] p-6 transition-colors duration-150 hover:border-[#334155]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${getAccentClass(
                          app.accent
                        )}`}
                      >
                        <PlatformIcon platform={app.platform} className="h-5 w-5" />
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectApp(app)}
                        className="text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC] whitespace-nowrap shrink-0"
                      >
                        Details
                      </button>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94A3B8] font-mono-data">
                      <span>{app.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span>{app.size}</span>
                      {app.version && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>v{app.version}</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#F8FAFC]">
                      <button
                        type="button"
                        onClick={() => onSelectApp(app)}
                        className="text-left transition-colors hover:text-[#60A5FA]"
                      >
                        {app.name}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                      {app.tagline}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#1F2937] pt-4">
                    <span className="truncate text-xs text-[#94A3B8]">
                      {app.uploadedFileName ? 'Ready File' : app.category}
                    </span>

                    {app.uploadedFileName ? (
                      <button
                        type="button"
                        onClick={() => onDownloadApp(app)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap shrink-0"
                      >
                        Download
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : hasExternalUrl ? (
                      <a
                        href={app.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap shrink-0"
                      >
                        {app.platform === 'Web' ? (
                          <>
                            Open Tool
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        ) : (
                          <>
                            Download
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        )}
                      </a>
                    ) : isHashLink ? (
                      <button
                        type="button"
                        onClick={() => onRequestApp(app)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#334155] bg-[#161D29] px-4 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6] hover:bg-[#2563EB] whitespace-nowrap shrink-0"
                      >
                        Get Access
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequestApp(app)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#334155] bg-[#161D29] px-4 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6] hover:bg-[#2563EB] whitespace-nowrap shrink-0"
                      >
                        Request File
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}

            {/* Always-visible quick slot to add another tool */}
            <button
              type="button"
              onClick={() => onAddApp('file')}
              className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#334155] bg-[#0A0D12]/60 p-6 text-center transition-colors hover:border-[#3B82F6] hover:bg-[#11161F]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#161D29] text-[#60A5FA]">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-[#F8FAFC]">
                Add New Software or Link
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Upload APK, EXE, ZIP, PDF or add URL
              </p>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
