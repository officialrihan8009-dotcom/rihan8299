export type SoftwarePlatform = 'All' | 'Windows' | 'Android' | 'Drivers' | 'Web';
export type AppAccent = 'cobalt' | 'obsidian' | 'slate' | 'forest';
export type ServiceCategory =
  | 'All'
  | 'Activations'
  | 'Rentals'
  | 'Servicing'
  | 'Device Info';

export interface SoftwareApp {
  id: string;
  name: string;
  tagline: string;
  description: string;
  platform: Exclude<SoftwarePlatform, 'All'>;
  category: string;
  version: string;
  size: string;
  downloadUrl: string;
  uploadedFileName?: string;
  uploadedFileSize?: number;
  uploadedFileType?: string;
  features: string[];
  updatedAt: string;
  accent: AppAccent;
}

export interface GsmServiceItem {
  id: string;
  name: string;
  category: Exclude<ServiceCategory, 'All'>;
  brands: string;
  turnaround: string;
  price: string;
  description: string;
}

export interface HighlightStat {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface SiteProfile {
  name: string;
  kicker: string;
  headline: string;
  headlineAccent: string;
  lead: string;
  aboutHeading: string;
  aboutBody: string;
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  heroImage: string;
  highlights: HighlightStat[];
}

export const STORAGE_KEY = 'rihan_gsm_profile_v2';
export const APPS_STORAGE_KEY = 'rihan_gsm_apps_v2';

export const DEFAULT_PROFILE: SiteProfile = {
  name: 'Rihan8299',
  kicker: 'Mobile Servicing & GSM Software Hub',
  headline: 'Tools, drivers, and servicing built for',
  headlineAccent: 'mobile technicians.',
  lead:
    'Upload and share Android APKs, Windows tools, USB drivers, and firmware links in one clean portal—plus direct servicing inquiries, tool activations, and quick IMEI format checks.',
  aboutHeading: 'One reliable desk for software, tools, and support.',
  aboutBody:
    'Built by Rihan for repair shops and everyday technicians who want fast file downloads, organized driver packs, clear pricing, and direct human support without confusing ads or broken links.',
  location: 'India · Direct Support',
  email: 'officialrihan8009@gmail.com',
  phone: '+91 8299478586',
  whatsapp: '918299478586',
  heroImage: '/assets/aistudio/WhatsApp_Image_2027-01-01_at_9.18.15_AM_e4ad62ac.jpeg',
  highlights: [
    {
      id: 'models',
      value: '150+',
      label: 'Supported Models',
      context: 'Xiaomi, Realme, Vivo & Samsung',
    },
    {
      id: 'tools',
      value: '20+',
      label: 'Ready Utilities',
      context: 'Apps, drivers & PC tools',
    },
    {
      id: 'delivery',
      value: 'Fast',
      label: 'Direct Replies',
      context: 'Email & WhatsApp support',
    },
    {
      id: 'access',
      value: '24/7',
      label: 'Self-Serve Hub',
      context: 'Upload & manage anytime',
    },
  ],
};

export const DEFAULT_APPS: SoftwareApp[] = [
  {
    id: 'rihan-servicing-suite',
    name: 'Rihan Servicing Suite',
    tagline: 'All-in-one Windows checklist and job-sheet tool for repair desks.',
    description:
      'Keep repair intake logs, device backup notes, firmware references, and driver links neatly organized inside a single lightweight desktop window.',
    platform: 'Windows',
    category: 'Service Tool',
    version: '2.1',
    size: '42 MB EXE',
    downloadUrl: '',
    features: [
      'Clean intake notes for customer handsets',
      'Quick access to saved local firmware folders',
      'Lightweight build for standard shop PCs',
    ],
    updatedAt: 'December 2026',
    accent: 'cobalt',
  },
  {
    id: 'universal-usb-drivers',
    name: 'Universal Android USB Drivers',
    tagline: 'ADB, Fastboot, MTK, and Qualcomm driver package reference.',
    description:
      'Consolidated Windows driver checklist covering MediaTek, Qualcomm, Samsung, and standard Google ADB/Fastboot connectivity for reliable handset detection.',
    platform: 'Drivers',
    category: 'Driver Pack',
    version: '1.4',
    size: '18 MB ZIP',
    downloadUrl: '',
    features: [
      'Supports Windows 10 and Windows 11 (64-bit)',
      'Clear installation order for MTK and Qualcomm ports',
      'Solves common unrecognized USB device errors',
    ],
    updatedAt: 'December 2026',
    accent: 'obsidian',
  },
  {
    id: 'quickbill-shop-apk',
    name: 'QuickBill Repair APK',
    tagline: 'Fast invoice and customer receipt maker for mobile counters.',
    description:
      'Generate crisp repair receipts with customer name, handset model, IMEI note, and service charge—ready to share on WhatsApp in seconds.',
    platform: 'Android',
    category: 'Shop App',
    version: '1.2',
    size: '14 MB APK',
    downloadUrl: '',
    features: [
      'Simple billing workflow for repair and accessories',
      'Works offline without monthly login friction',
      'Shareable receipt summary for customers',
    ],
    updatedAt: 'December 2026',
    accent: 'forest',
  },
  {
    id: 'mtk-flash-helper',
    name: 'MTK & SPD Info Helper',
    tagline: 'Pre-flash verification and chipset identification utility.',
    description:
      'Check chipset family, firmware build notes, and safety backup checklists before starting authorized software recovery on Android handsets.',
    platform: 'Windows',
    category: 'Utility',
    version: '1.0',
    size: '24 MB EXE',
    downloadUrl: '',
    features: [
      'Simple chipset & scatter-file checklist',
      'Pre-recovery battery and backup reminders',
      'Clean log export for shop records',
    ],
    updatedAt: 'December 2026',
    accent: 'slate',
  },
  {
    id: 'linkcard-web-tool',
    name: 'Shop LinkCard Tool',
    tagline: 'Instant digital contact page for repair shops in any browser.',
    description:
      'Share your shop name, email, phone, and service list as one neat mobile-ready page with zero installation required.',
    platform: 'Web',
    category: 'Web App',
    version: '1.0',
    size: 'Browser Ready',
    downloadUrl: '#contact',
    features: [
      'Works smoothly on Android, iPhone, and PC',
      'One-tap copy link for WhatsApp status or bio',
      'No signup required to share',
    ],
    updatedAt: 'December 2026',
    accent: 'cobalt',
  },
  {
    id: 'servicing-guide-pdf',
    name: 'Xiaomi & Realme Quick Sheet',
    tagline: 'Reference guide for recovery modes, codes, and safe diagnostics.',
    description:
      'Handy technician PDF summarizing official fastboot/recovery button combinations, hardware checks, and firmware verification steps.',
    platform: 'Drivers',
    category: 'Reference PDF',
    version: '2026',
    size: '4.2 MB PDF',
    downloadUrl: '',
    features: [
      'Fastboot and recovery entry shortcuts',
      'Basic diagnostic checklist before opening devices',
      'Easy to keep on phone or print for the desk',
    ],
    updatedAt: 'December 2026',
    accent: 'obsidian',
  },
];

export const GSM_SERVICES: GsmServiceItem[] = [
  {
    id: 'tool-activation',
    name: 'Official Tool License Activation',
    category: 'Activations',
    brands: 'Multi-Brand GSM Tools',
    turnaround: '15–60 min',
    price: 'Ask Quote',
    description:
      'New activations and renewals for standard technician software licenses (6-month & 12-month options) handled directly.',
  },
  {
    id: 'short-term-rental',
    name: 'Technician Tool Access Rental',
    category: 'Rentals',
    brands: 'Xiaomi · Realme · Vivo · Oppo',
    turnaround: '10–30 min',
    price: 'Per Session',
    description:
      'Short-duration software access for occasional repair jobs when your shop does not need a full annual subscription.',
  },
  {
    id: 'authorized-recovery',
    name: 'Authorized Reset & Screen Lock Service',
    category: 'Servicing',
    brands: 'Android Handsets',
    turnaround: '30–90 min',
    price: 'Ask Quote',
    description:
      'Legitimate factory reset, FRP recovery, and lock assistance for device owners and repair shops with proof of ownership.',
  },
  {
    id: 'firmware-flashing',
    name: 'Firmware Flashing & Bootloop Fix',
    category: 'Servicing',
    brands: 'MTK · Qualcomm · SPD',
    turnaround: '1–3 hours',
    price: 'Ask Quote',
    description:
      'Stock ROM installation, hang-on-logo recovery, and clean OS updates to restore unresponsive smartphones.',
  },
  {
    id: 'remote-pc-setup',
    name: 'Shop PC & USB Driver Setup',
    category: 'Servicing',
    brands: 'Windows 10 / 11',
    turnaround: '30–60 min',
    price: 'Ask Quote',
    description:
      'Complete remote setup of ADB, Fastboot, MTK, Qualcomm drivers, and servicing folders on your workshop computer.',
  },
  {
    id: 'imei-spec-report',
    name: 'IMEI & Device Specification Lookup',
    category: 'Device Info',
    brands: 'All Brands',
    turnaround: '15–45 min',
    price: 'Ask Quote',
    description:
      'Detailed model verification, warranty status check, and device specification reporting for buying or servicing handsets.',
  },
];

export function loadProfile(): SiteProfile {
  if (typeof window === 'undefined') {
    return DEFAULT_PROFILE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PROFILE;
    }
    const parsed = JSON.parse(raw) as Partial<SiteProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      name:
        !parsed.name || parsed.name === 'Rihan'
          ? DEFAULT_PROFILE.name
          : parsed.name,
      phone: parsed.phone || DEFAULT_PROFILE.phone,
      whatsapp: parsed.whatsapp || DEFAULT_PROFILE.whatsapp,
      heroImage:
        !parsed.heroImage ||
        parsed.heroImage ===
          '/assets/aistudio/WhatsApp_Image_2027-01-01_at_9.01.50_AM_6c7c0a62.jpeg'
          ? DEFAULT_PROFILE.heroImage
          : parsed.heroImage,
      highlights:
        Array.isArray(parsed.highlights) && parsed.highlights.length === 4
          ? parsed.highlights
          : DEFAULT_PROFILE.highlights,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: SiteProfile): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearProfile(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadApps(): SoftwareApp[] {
  if (typeof window === 'undefined') {
    return DEFAULT_APPS;
  }
  try {
    const raw = window.localStorage.getItem(APPS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_APPS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_APPS;
    }
    return parsed as SoftwareApp[];
  } catch {
    return DEFAULT_APPS;
  }
}

export function saveApps(apps: SoftwareApp[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(APPS_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // Ignore storage errors gracefully
  }
}
