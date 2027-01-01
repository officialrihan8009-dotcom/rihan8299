import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Link2,
  Mail,
  MapPin,
  Phone,
  Search,
  Upload,
} from 'lucide-react';
import {
  clearProfile,
  DEFAULT_PROFILE,
  GSM_SERVICES,
  loadApps,
  loadProfile,
  saveApps,
  saveProfile,
  type GsmServiceItem,
  type ServiceCategory,
  type SiteProfile,
  type SoftwareApp,
} from './data/siteData';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { AppsSection } from './components/AppsSection';
import { AppDetailModal } from './components/AppDetailModal';
import { AppEditorDrawer } from './components/AppEditorDrawer';
import { ImeiChecker } from './components/ImeiChecker';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import {
  deleteSoftwareFile,
  downloadStoredSoftware,
} from './utils/softwareStore';

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'All',
  'Activations',
  'Rentals',
  'Servicing',
  'Device Info',
];

const ORDER_TOPICS = [
  'Tool Activation',
  'Tool Rental',
  'Software / File Request',
  'Servicing / Repair',
  'IMEI Report',
];

export default function App() {
  const [profile, setProfile] = useState<SiteProfile>(() => loadProfile());
  const [editorOpen, setEditorOpen] = useState(false);

  // Software & Apps hub state
  const [apps, setApps] = useState<SoftwareApp[]>(() => loadApps());
  const [selectedApp, setSelectedApp] = useState<SoftwareApp | null>(null);
  const [appEditorOpen, setAppEditorOpen] = useState(false);
  const [appEditorMode, setAppEditorMode] = useState<'file' | 'link'>('file');
  const [editingApp, setEditingApp] = useState<SoftwareApp | null>(null);
  const [downloadError, setDownloadError] = useState('');

  // Services catalog state
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>('All');
  const [serviceQuery, setServiceQuery] = useState('');

  // Order / Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(ORDER_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    document.title = `${profile.name} — Mobile Servicing & Software Hub`;
  }, [profile.name]);

  const filteredServices = useMemo(() => {
    const q = serviceQuery.trim().toLowerCase();
    return GSM_SERVICES.filter((item) => {
      const matchCat =
        serviceCategory === 'All' || item.category === serviceCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brands.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [serviceCategory, serviceQuery]);

  const handleSaveProfile = (updated: SiteProfile) => {
    setProfile(updated);
    saveProfile(updated);
  };

  const handleResetProfile = () => {
    clearProfile();
    setProfile(DEFAULT_PROFILE);
    setEditorOpen(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const openAppEditor = (mode: 'file' | 'link', appToEdit: SoftwareApp | null = null) => {
    setEditingApp(appToEdit);
    setAppEditorMode(mode);
    setAppEditorOpen(true);
  };

  const handleSaveApp = (saved: SoftwareApp) => {
    setApps((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      const next = exists
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...prev];
      saveApps(next);
      return next;
    });
    setEditingApp(null);
  };

  const handleDeleteApp = (id: string) => {
    setApps((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveApps(next);
      return next;
    });
    void deleteSoftwareFile(id);
  };

  const handleDownloadApp = async (app: SoftwareApp) => {
    setDownloadError('');
    try {
      const ok = await downloadStoredSoftware(
        app.id,
        app.uploadedFileName || app.name
      );
      if (!ok) {
        setDownloadError(
          `"${app.name}" is not stored in this browser. Open Edit to upload the file again or paste a cloud link.`
        );
      }
    } catch {
      setDownloadError(
        `Could not download "${app.name}". Please try again.`
      );
    }
  };

  const scrollToContactWith = (topic: string, prefill: string) => {
    setSelectedTopic(topic);
    setMessage(prefill);
    setSubmitted(false);
    setFormError('');
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRequestApp = (app: SoftwareApp) => {
    scrollToContactWith(
      'Software / File Request',
      `Hi ${profile.name}, please share the download link for ${app.name} (${app.platform}).`
    );
  };

  const handleOrderService = (service: GsmServiceItem) => {
    const topic =
      service.category === 'Activations'
        ? 'Tool Activation'
        : service.category === 'Rentals'
          ? 'Tool Rental'
          : service.category === 'Device Info'
            ? 'IMEI Report'
            : 'Servicing / Repair';
    scrollToContactWith(
      topic,
      `Hi ${profile.name}, I would like to order: ${service.name} (${service.brands}). Please share pricing and steps.`
    );
  };

  const handleRequestImeiReport = (imei: string) => {
    scrollToContactWith(
      'IMEI Report',
      `Hi ${profile.name}, please check full details for IMEI: ${imei}`
    );
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `${selectedTopic} — Request from ${senderName || 'Technician'}`
    );
    const bodyLines = [
      `Hi ${profile.name},`,
      '',
      message || 'I would like to place an order or get support.',
      '',
      senderName ? `Name: ${senderName}` : '',
      senderEmail ? `Email: ${senderEmail}` : '',
      `Topic: ${selectedTopic}`,
    ].filter(Boolean);
    return `mailto:${profile.email}?subject=${subject}&body=${encodeURIComponent(
      bodyLines.join('\n')
    )}`;
  };

  const rawWhatsappDigits = profile.whatsapp.replace(/\D/g, '');
  const whatsappDigits =
    rawWhatsappDigits.length === 10
      ? `91${rawWhatsappDigits}`
      : rawWhatsappDigits;
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        message || `Hi ${profile.name}, I need help with a GSM service or software.`
      )}`
    : '';

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim()) {
      setFormError('Please enter your name or shop name.');
      return;
    }
    if (!senderEmail.trim() || !senderEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setFormError('Please describe the tool, file, or service you need.');
      return;
    }
    setFormError('');
    setSubmitted(true);
  };

  return (
    <div id="top" className="min-h-screen bg-[#0A0D12] text-[#F8FAFC]">
      <Header brandName={profile.name} />

      <main>
        {/* 1. Split-Screen Hero Section */}
        <section className="mx-auto max-w-[1200px] px-6 pt-10 pb-14 md:px-10 md:pt-14 md:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-8 lg:py-2">
              <div>
                <p className="text-sm font-medium text-[#60A5FA]">
                  {profile.kicker}
                </p>

                <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.35rem,4.8vw,3.9rem)] leading-[1.07] font-bold tracking-tight text-[#F8FAFC] [text-wrap:balance]">
                  {profile.headline}{' '}
                  <span className="text-[#60A5FA]">{profile.headlineAccent}</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#94A3B8] md:text-lg">
                  {profile.lead}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#tools"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap shrink-0"
                  >
                    Browse Tools & Downloads
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openAppEditor('file')}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#334155] bg-[#11161F] px-5 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#60A5FA] whitespace-nowrap shrink-0"
                  >
                    <Upload className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                    Upload File / Link
                  </button>
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#052E16] transition-colors hover:bg-[#1EBE57] whitespace-nowrap shrink-0"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#94A3B8]">
                <span>{profile.location}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${profile.email}`}
                  className="transition-colors hover:text-[#F8FAFC]"
                >
                  {profile.email}
                </a>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-4 lg:justify-end">
              <div className="w-[240px] rounded-2xl border border-[#1F2937] bg-[#11161F] p-3.5 sm:w-[270px]">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0A0D12] ring-1 ring-inset ring-white/10">
                  <ResilientImage
                    src={profile.heroImage}
                    alt="Portrait of RIHAN"
                    fallbackTitle="RIHAN"
                    className={
                      profile.heroImage === DEFAULT_PROFILE.heroImage
                        ? 'h-full w-full object-cover object-[50%_20%]'
                        : 'h-full w-full object-cover object-top'
                    }
                  />
                </div>
                <div className="mt-3.5 pb-0.5 text-center">
                  <p className="font-display text-2xl font-bold tracking-[0.1em] text-[#F8FAFC] uppercase">
                    RIHAN
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#94A3B8]">
                    {profile.name} · Mobile Servicing
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column Highlights Row directly below the split */}
          <div className="mt-12 grid grid-cols-2 gap-8 border-t border-[#1F2937] pt-8 md:mt-14 md:grid-cols-4">
            {profile.highlights.map((stat) => (
              <div key={stat.id}>
                <p className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] tabular-nums md:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#F8FAFC]">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-xs text-[#94A3B8]">{stat.context}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Software, Tools & Upload Hub */}
        <AppsSection
          apps={apps}
          onSelectApp={(app) => setSelectedApp(app)}
          onAddApp={(mode = 'file') => openAppEditor(mode)}
          onRequestApp={handleRequestApp}
          onDownloadApp={handleDownloadApp}
          downloadError={downloadError}
        />

        {/* 3. GSM Services, Activations & Rentals Catalog */}
        <section
          id="services"
          className="scroll-mt-20 border-t border-[#1F2937] bg-[#0A0D12] py-20 md:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-6 md:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-sm font-medium text-[#60A5FA]">
                  GSM Services & Tool Access
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] [text-wrap:balance] md:text-4xl">
                  Activations, rentals, and repair support.
                </h2>
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={serviceQuery}
                  onChange={(e) => setServiceQuery(e.target.value)}
                  placeholder="Search service or brand..."
                  aria-label="Search GSM services"
                  className="w-full rounded-lg border border-[#1F2937] bg-[#11161F] py-2.5 pr-3.5 pl-10 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#1F2937] pb-4">
              <div
                role="tablist"
                aria-label="Filter GSM services"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#11161F] p-1"
              >
                {SERVICE_CATEGORIES.map((cat) => {
                  const isActive = serviceCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setServiceCategory(cat)}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#94A3B8] tabular-nums">
                {filteredServices.length} services
              </p>
            </div>

            <div className="mt-2 divide-y divide-[#1F2937] border-b border-[#1F2937]">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="grid items-center gap-4 py-6 md:grid-cols-12 md:gap-6"
                >
                  <div className="md:col-span-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.brands}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#F8FAFC]">
                      {service.name}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#94A3B8]">
                      {service.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 md:col-span-6 md:justify-end md:gap-8">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-[#64748B]">Turnaround</p>
                      <p className="mt-0.5 font-mono-data text-sm text-[#F8FAFC]">
                        {service.turnaround}
                      </p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-xs text-[#64748B]">Price</p>
                      <p className="mt-0.5 text-sm font-semibold text-[#60A5FA]">
                        {service.price}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOrderService(service)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#334155] bg-[#11161F] px-4 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6] hover:bg-[#2563EB] whitespace-nowrap shrink-0"
                    >
                      Order Now
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredServices.length === 0 && (
                <div className="py-10 text-center text-sm text-[#94A3B8]">
                  No services matched your search.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Working IMEI Format Checker */}
        <ImeiChecker onRequestReport={handleRequestImeiReport} />

        {/* 5. About & Order / Support Section */}
        <section
          id="contact"
          className="scroll-mt-20 border-t border-[#1F2937] bg-[#0A0D12] py-20 md:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-6 md:px-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              {/* About + Direct Contact */}
              <div id="about" className="scroll-mt-24 lg:col-span-5">
                <p className="text-sm font-medium text-[#60A5FA]">
                  About & Direct Support
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] [text-wrap:balance] md:text-4xl">
                  {profile.aboutHeading}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#94A3B8] md:text-base">
                  {profile.aboutBody}
                </p>

                <div className="mt-8 space-y-4 border-t border-[#1F2937] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:text-[#60A5FA]"
                    >
                      <Mail
                        className="h-4 w-4 text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span>{profile.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#11161F] px-2.5 py-1 text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC] whitespace-nowrap shrink-0"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34D399]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  {profile.phone && (
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:text-[#60A5FA]"
                    >
                      <Phone
                        className="h-4 w-4 text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span className="font-mono-data">{profile.phone}</span>
                    </a>
                  )}

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-[#052E16] transition-colors hover:bg-[#1EBE57] whitespace-nowrap"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Chat on WhatsApp ({profile.phone || profile.whatsapp})
                    </a>
                  )}

                  <div className="flex items-center gap-2.5 text-sm text-[#94A3B8]">
                    <MapPin className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                    <span>{profile.location}</span>
                  </div>
                </div>
              </div>

              {/* Order & Support Form */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-[#1F2937] bg-[#11161F] p-6 md:p-8">
                  <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                    Place an Order or Request Software
                  </h3>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Select your service below and send your request directly.
                  </p>

                  {submitted ? (
                    <div className="mt-6 border-t border-[#1F2937] pt-6">
                      <p className="text-sm font-medium text-[#34D399]">
                        Request Ready
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">
                        Thanks, {senderName}.
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                        Your inquiry for <strong className="text-[#F8FAFC]">{selectedTopic}</strong> is ready to send to {profile.email}.
                      </p>
                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <a
                          href={buildMailtoHref()}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap"
                        >
                          Send via Email App
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                        {whatsappHref && (
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#052E16] transition-colors hover:bg-[#1EBE57] whitespace-nowrap"
                          >
                            <WhatsAppIcon className="h-4 w-4" />
                            Send via WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false);
                            setSenderName('');
                            setSenderEmail('');
                            setMessage('');
                          }}
                          className="px-3 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC] whitespace-nowrap"
                        >
                          New Request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} noValidate className="mt-6 space-y-5">
                      <div>
                        <span className="block text-xs font-medium text-[#94A3B8]">
                          Request Type
                        </span>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {ORDER_TOPICS.map((topic) => {
                            const active = selectedTopic === topic;
                            return (
                              <button
                                key={topic}
                                type="button"
                                onClick={() => setSelectedTopic(topic)}
                                className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                  active
                                    ? 'border-[#3B82F6] bg-[#2563EB] text-white'
                                    : 'border-[#334155] bg-[#0A0D12] text-[#94A3B8] hover:border-[#64748B] hover:text-[#F8FAFC]'
                                }`}
                              >
                                {topic}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-xs font-medium text-[#94A3B8]"
                          >
                            Name / Shop Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            placeholder="Enter your name"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-medium text-[#94A3B8]"
                          >
                            Email Address
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            placeholder="you@example.com"
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-medium text-[#94A3B8]"
                        >
                          Details (Model, Tool, or File Needed)
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          placeholder="Example: Need Xiaomi driver setup or tool activation quote..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-[#334155] bg-[#0A0D12] px-4 py-2.5 text-sm leading-relaxed text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                          required
                        />
                      </div>

                      {formError && (
                        <p
                          role="alert"
                          className="text-sm font-medium text-[#FCA5A5]"
                        >
                          {formError}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <p className="text-xs text-[#64748B]">
                          Direct reply by email or WhatsApp.
                        </p>
                        <button
                          type="submit"
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap shrink-0"
                        >
                          Submit Request
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="border-t border-[#1F2937] bg-[#0D1118]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 py-8 text-sm text-[#94A3B8] sm:flex-row sm:items-center md:px-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display font-semibold text-[#F8FAFC]">
              {profile.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} Mobile Servicing & Software Hub</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => openAppEditor('file')}
              className="transition-colors hover:text-[#F8FAFC] whitespace-nowrap"
            >
              Upload Software
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F8FAFC] whitespace-nowrap"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Link
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="font-medium text-[#F8FAFC] underline decoration-[#334155] underline-offset-4 transition-colors hover:text-[#60A5FA] hover:decoration-[#60A5FA] whitespace-nowrap"
            >
              Edit Details
            </button>
          </div>
        </div>
      </footer>

      {/* App / Software Detail Modal */}
      <AppDetailModal
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={(app) => openAppEditor(app.uploadedFileName ? 'file' : 'link', app)}
        onDelete={handleDeleteApp}
        onRequest={handleRequestApp}
        onDownload={handleDownloadApp}
      />

      {/* Upload File / Add Link Drawer */}
      <AppEditorDrawer
        open={appEditorOpen}
        editingApp={editingApp}
        initialMode={appEditorMode}
        onClose={() => {
          setAppEditorOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSaveApp}
      />

      {/* Edit Site Profile Drawer */}
      <CustomizeDrawer
        open={editorOpen}
        profile={profile}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveProfile}
        onReset={handleResetProfile}
      />

      {/* Floating Direct WhatsApp Button */}
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat on WhatsApp (${profile.phone || profile.whatsapp})`}
          title={`WhatsApp: ${profile.phone || profile.whatsapp}`}
          className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition-transform duration-150 hover:scale-105 hover:bg-[#1EBE57] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
        >
          <WhatsAppIcon className="h-7 w-7" />
        </a>
      )}
    </div>
  );
}
