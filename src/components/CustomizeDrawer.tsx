import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { DEFAULT_PROFILE, type SiteProfile } from '../data/siteData';

interface CustomizeDrawerProps {
  open: boolean;
  profile: SiteProfile;
  onClose: () => void;
  onSave: (updated: SiteProfile) => void;
  onReset: () => void;
}

export function CustomizeDrawer({
  open,
  profile,
  onClose,
  onSave,
  onReset,
}: CustomizeDrawerProps) {
  const [draft, setDraft] = useState<SiteProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(profile);
    setSavedNotice(false);
    setPhotoError('');
  }, [profile, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file.');
      return;
    }
    setPhotoError('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setDraft((prev) => ({
          ...prev,
          heroImage: canvas.toDataURL('image/jpeg', 0.84),
        }));
      };
      img.onerror = () => setPhotoError('Could not load that image.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSavedNotice(true);
    window.setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#1F2937] bg-[#11161F] text-[#F8FAFC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1F2937] px-6 py-4">
          <div>
            <h2 id="customize-title" className="font-display text-lg font-bold">
              Edit Website Details
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Changes save directly in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#334155] text-[#F8FAFC] transition-colors hover:bg-[#1F2937]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="flex items-center justify-between gap-4 border-b border-[#1F2937] pb-5">
              <div className="flex items-center gap-3">
                <img
                  src={draft.heroImage}
                  alt="Current profile preview"
                  className={`h-14 w-14 rounded-xl object-cover ring-1 ring-[#334155] ${
                    draft.heroImage === DEFAULT_PROFILE.heroImage
                      ? '-scale-x-100 object-[32%_24%] contrast-[1.06] saturate-[1.05]'
                      : 'object-top'
                  }`}
                />
                <div>
                  <p className="text-xs font-medium text-[#F8FAFC]">
                    Profile Photo
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    Shown in the main hero section.
                  </p>
                </div>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#161D29] px-3 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#60A5FA] whitespace-nowrap shrink-0"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Change
                </button>
              </div>
            </div>
            {photoError && (
              <p className="text-xs font-medium text-[#FCA5A5]">{photoError}</p>
            )}

            <div>
              <label htmlFor="edit-name" className="block text-xs font-medium text-[#94A3B8]">
                Site / Brand Name
              </label>
              <input
                id="edit-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="edit-email" className="block text-xs font-medium text-[#94A3B8]">
                Support Email
              </label>
              <input
                id="edit-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-whatsapp" className="block text-xs font-medium text-[#94A3B8]">
                  WhatsApp Number
                </label>
                <input
                  id="edit-whatsapp"
                  type="text"
                  placeholder="+91 9876543210"
                  value={draft.whatsapp}
                  onChange={(e) =>
                    setDraft({ ...draft, whatsapp: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="edit-phone" className="block text-xs font-medium text-[#94A3B8]">
                  Phone (Optional)
                </label>
                <input
                  id="edit-phone"
                  type="text"
                  placeholder="+91 ..."
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="edit-location" className="block text-xs font-medium text-[#94A3B8]">
                Location / Support Hours
              </label>
              <input
                id="edit-location"
                type="text"
                value={draft.location}
                onChange={(e) =>
                  setDraft({ ...draft, location: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-lead" className="block text-xs font-medium text-[#94A3B8]">
                Hero Description
              </label>
              <textarea
                id="edit-lead"
                rows={3}
                value={draft.lead}
                onChange={(e) => setDraft({ ...draft, lead: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-about" className="block text-xs font-medium text-[#94A3B8]">
                About Description
              </label>
              <textarea
                id="edit-about"
                rows={3}
                value={draft.aboutBody}
                onChange={(e) =>
                  setDraft({ ...draft, aboutBody: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-3.5 py-2.5 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#1F2937] bg-[#0A0D12] px-6 py-4">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-[#1F2937] hover:text-[#F8FAFC] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Default
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap"
            >
              {savedNotice ? 'Saved' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
