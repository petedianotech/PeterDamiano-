'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import SocialLinksSection, { SOCIAL_PLATFORMS } from '@/components/SocialLinks';
import {
  ScrolfedEmblemSvg,
  WebArchitectureSvg,
  CloudRealtimeSvg,
  NativeMobileSvg,
  HardwareTelemetrySvg,
  InteractiveFloodSchematic,
  MulanjePeakGlyph
} from '@/components/CustomIcons';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Github,
  Send,
  Smartphone,
  Trophy,
  X
} from 'lucide-react';
import Image from 'next/image';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  increment
} from 'firebase/firestore';
import ErrorBoundary from '@/components/ErrorBoundary';

interface PublicSettings {
  phone: string;
  email: string;
  whatsapp: string;
  availabilityStatus: string;
  announcementText: string;
  announcementActive: boolean;
}

const DEFAULT_SETTINGS: PublicSettings = {
  phone: '+265 98 706 6051',
  email: 'peterleodamiano@gmail.com',
  whatsapp: '265987066051',
  availabilityStatus: 'Available for Software, Mobile & Hardware Commissions',
  announcementText: 'Flagship release: Scrolfed published 29 November 2026.',
  announcementActive: false,
};

const DEFAULT_BLOGS = [
  {
    id: 'default-scrolfed',
    title: "Launching Scrolfed on My Birthday (29 November 2026) — Malawi's Creator-First Platform",
    slug: 'launching-scrolfed-creator-platform-malawi',
    excerpt:
      'On November 29, 2026, I shipped Scrolfed — a creator-first social platform with PayChangu MWK payouts, vertical Reels, widescreen series, and SHA-256 contact privacy.',
    content:
      "<p>On November 29, 2026, to mark my birthday, I released my biggest engineering project to date: <strong>Scrolfed</strong> (<a href='https://scrolfed.petedianotech.workers.dev' target='_blank' rel='noopener noreferrer'>scrolfed.petedianotech.workers.dev</a>).</p><p>For years, creators across Malawi built audiences on global feeds without any native way to receive support directly in Malawi Kwacha (MWK). With Scrolfed, verified Scrolfers receive fan tips and Creator Passes settled straight via <strong>PayChangu</strong> through Airtel Money, TNM Mpamba, and local banks.</p><p>Engineering this from Mulanje involved designing adaptive playback for 9:16 Reels and 16:9 widescreen series, local Pulse communities, real-time messaging, and client-side SHA-256 contact hashing so raw phone numbers never leave a user's device unhashed.</p>",
    category: 'Creator Platform',
    tags: ['Scrolfed', 'PayChangu', 'Birthday Launch', 'Malawi Tech', 'Cloudflare Workers'],
    readTime: '5 min read',
    views: 0,
  },
  {
    id: 'default-1',
    title: 'From Mulanje, Malawi to Production — Building Software & Field Electronics',
    slug: 'from-mulanje-malawi-to-the-world',
    excerpt:
      'Growing up in Dzenje, Mulanje sparked my obsession with how software and real electronics work together. Here is how I taught myself both.',
    content:
      "<p>Growing up in Dzenje, Mulanje, I was always pulled toward taking hardware apart and figuring out how code makes machines respond.</p><p>With limited resources, I taught myself full-stack web programming alongside electronics soldering and sensor calibration. Today that combination drives everything I ship — from web portals like EducateMW and native Kotlin/C++ mobile apps to community hardware like the 4-Way Automatic Flood Alert System.</p>",
    category: 'Personal Journey',
    tags: ['Mulanje', 'Petediano', 'Software Engineering', 'Hardware'],
    readTime: '4 min read',
    views: 0,
  },
  {
    id: 'default-2',
    title: 'Engineering the 4-Way Automatic Flood Alert System for River Communities',
    slug: 'automatic-flood-alert-system-malawi',
    excerpt:
      'How water-level probes, high-decibel sirens, flashing red LEDs, and automated SMS alerts give families critical warning time during heavy storms.',
    content:
      '<p>Seasonal flash flooding poses an immediate threat to riverine households during heavy rains. To create reliable early warning even when internet access drops, I engineered the Automatic Flood Alert System with four redundant alert layers.</p><p>When calibrated riverbank sensors detect rapidly rising water crossing safety thresholds, the microcontroller triggers a loud outdoor siren, high-visibility red LED beacons, automated SMS broadcasts to local leaders, and real-time audio alarms in the companion mobile app.</p>',
    category: 'Hardware & IoT',
    tags: ['IoT', 'Water Sensors', 'Community Safety', 'SMS Alerts'],
    readTime: '5 min read',
    views: 0,
  },
  {
    id: 'default-3',
    title: 'Why Next.js, Kotlin, and C++ Form My Core Production Stack',
    slug: 'why-nextjs-and-kotlin-are-my-go-to-tools',
    excerpt:
      'Choosing fast-loading web rendering for students with EducateMW and native Kotlin + C++ pipelines for zero-latency Android playback in SoundBox.',
    content:
      '<p>Software built for real users in Malawi has to stay fast on modest phones and unpredictable mobile networks. For web applications like EducateMW and AI Tact, Next.js with clean Tailwind layouts keeps initial bundles small and search indexing crisp.</p><p>For mobile products like SoundBox, writing UI in Kotlin while offloading heavy audio decoding to native C++ keeps battery drain low and offline playback instantaneous.</p>',
    category: 'Software Engineering',
    tags: ['Next.js', 'Kotlin', 'C++', 'Performance'],
    readTime: '3 min read',
    views: 0,
  },
];

const DEFAULT_PROJECTS = [
  {
    id: 'proj-scrolfed',
    title: 'Scrolfed',
    subtitle: 'Creator-First Social & Video Platform with PayChangu MWK Monetization',
    description:
      'Flagship platform launched on my birthday, 29 November 2026. Built in Malawi for 9:16 Reels, 16:9 widescreen series, local Pulse communities, real-time chat, SHA-256 private contact discovery, and creator monetization in Malawi Kwacha via PayChangu.',
    category: 'web',
    liveUrl: 'https://scrolfed.petedianotech.workers.dev',
    githubUrl: 'https://github.com/petedianotech/scrolfed',
    status: 'Live',
    tags: ['PayChangu MWK', '9:16 Reels & 16:9 Series', 'Communities & Chat', 'SHA-256 Privacy', 'PWA & Android APK'],
    imageUrl: '/assets/scrolfed-preview.png',
    order: 1,
  },
  {
    id: 'proj-1',
    title: 'Automatic Flood Alert System',
    subtitle: '4-Way Early Warning Hardware & Companion Portal',
    description:
      'An automated flood warning system linking physical river water sensors directly with a web & mobile app. Triggers local sirens, flashing red LEDs, app sound warnings, and automated SMS dispatches when water crosses safe thresholds.',
    category: 'hardware',
    liveUrl: 'https://automatic-flood-alert-app.vercel.app/',
    status: 'Live',
    tags: ['Water Sensors', 'SMS Alerts', 'Hardware Siren', 'Companion App'],
    order: 2,
  },
  {
    id: 'proj-2',
    title: 'EducateMW',
    subtitle: 'Free Past Exam Papers & Study Guides Portal',
    description:
      'Fast, low-data educational portal enabling Malawian primary and secondary students to search, preview, and download national past exam papers and revision guides without paywalls.',
    category: 'web',
    liveUrl: 'https://educatemw.vercel.app',
    status: 'Live',
    tags: ['Next.js', 'Fast Search', 'Open Education', 'Low-Data UX'],
    imageUrl: 'https://i.ibb.co/b5JQ5fG5/image-2.jpg',
    order: 3,
  },
  {
    id: 'proj-3',
    title: 'AI Tact',
    subtitle: 'Smart Email & Business Message Checker',
    description:
      'Practical writing review app that inspects important emails, proposals, and client messages before you hit send — highlighting tone adjustments for clarity and professionalism.',
    category: 'ai',
    liveUrl: 'https://aitact.vercel.app',
    status: 'Live',
    tags: ['Message Review', 'Gemini API', 'Web App'],
    order: 4,
  },
  {
    id: 'proj-4',
    title: 'Oto Creator',
    subtitle: 'Multi-Channel Social Post Composer',
    description:
      'Transforms a single rough note into clean, ready-to-publish posts adapted for X/Twitter, LinkedIn, TikTok, and Instagram while preserving your personal tone.',
    category: 'ai',
    liveUrl: 'https://otocreater.vercel.app',
    status: 'Live',
    tags: ['Content Workflow', 'Social Publishing', 'Next.js'],
    order: 5,
  },
  {
    id: 'proj-5',
    title: 'OINONE',
    subtitle: 'Online Business & Digital Tools Directory',
    description:
      'Curated publication and resource directory documenting practical digital workflows, software tools, and legitimate online work paths.',
    category: 'web',
    liveUrl: 'https://oinone.vercel.app',
    status: 'Live',
    tags: ['Directory', 'Publishing', 'Web Guide'],
    order: 6,
  },
  {
    id: 'proj-6',
    title: 'SoundBox',
    subtitle: 'High-Speed Offline Android Music Player',
    description:
      'Lightweight native Android audio player engineered with Kotlin and C++ for instant library scanning, smooth background playback controls, and zero internet dependency.',
    category: 'mobile',
    githubUrl: 'https://github.com/PetedianoTech',
    status: 'Live',
    tags: ['Android SDK', 'Kotlin', 'C++ Audio', 'Offline First'],
    order: 7,
  },
];

type ProjectCategory = 'all' | 'web' | 'mobile' | 'ai' | 'hardware';

export default function Home() {
  const [projects, setProjects] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);

  // Interactive Filters & Modals
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [selectedBlog, setSelectedBlog] = useState<any | null>(null);
  const [visibleBlogCount, setVisibleBlogCount] = useState(3);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Contact Form
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryContact, setInquiryContact] = useState('');
  const [inquiryService, setInquiryService] = useState('Website or Web App');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), orderBy('order', 'asc')),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        setProjects(list);
      },
      (err) => console.warn('Projects fetch fallback:', err.message)
    );

    const unsubBlogs = onSnapshot(
      query(collection(db, 'blogs'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.published !== false) {
            list.push({ id: docSnap.id, ...data });
          }
        });
        setBlogs(list);
      },
      (err) => console.warn('Blogs fetch fallback:', err.message)
    );

    const unsubSettings = onSnapshot(
      doc(db, 'profile_settings', 'current'),
      (docSnap) => {
        if (docSnap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...(docSnap.data() as Partial<PublicSettings>) });
        }
      },
      (err) => console.warn('Settings fetch fallback:', err.message)
    );

    return () => {
      unsubProjects();
      unsubBlogs();
      unsubSettings();
    };
  }, []);

  const displayProjects = projects.length > 0 ? projects : DEFAULT_PROJECTS;
  const displayBlogs = blogs.length > 0 ? blogs : DEFAULT_BLOGS;

  const scrolfedProject = useMemo(
    () =>
      displayProjects.find(
        (p) => p.title?.toLowerCase() === 'scrolfed' || p.id === 'proj-scrolfed'
      ) || DEFAULT_PROJECTS[0],
    [displayProjects]
  );

  const filteredGridProjects = useMemo(() => {
    const nonFlagship = displayProjects.filter(
      (p) => p !== scrolfedProject && p.title?.toLowerCase() !== 'scrolfed' && p.id !== 'proj-scrolfed'
    );
    if (categoryFilter === 'all') return nonFlagship;
    if (categoryFilter === 'web') {
      // Include Scrolfed only when specifically filtering web? Actually Scrolfed spotlight renders when all/web; keep grid clean of duplicates
      return nonFlagship.filter((p) => p.category === 'web');
    }
    return nonFlagship.filter((p) => p.category === categoryFilter);
  }, [displayProjects, scrolfedProject, categoryFilter]);

  const handleSelectBlog = async (blog: any) => {
    const nextViews = (blog.views || 0) + 1;
    setSelectedBlog({ ...blog, views: nextViews });
    setBlogs((prev) => prev.map((b) => (b.id === blog.id ? { ...b, views: nextViews } : b)));

    if (blog.id && !blog.id.startsWith('default-')) {
      try {
        await updateDoc(doc(db, 'blogs', blog.id), {
          views: increment(1),
        });
      } catch (err) {
        console.warn('Direct Firestore view increment fallback:', err);
        try {
          await fetch(`/api/blogs/${blog.id}/view`, { method: 'POST' });
        } catch (apiErr) {
          console.warn('API route view increment error:', apiErr);
        }
      }
    }
  };

  const handleOpenScrolfedStory = () => {
    const scrolfedPost =
      displayBlogs.find((b) => b.slug?.includes('scrolfed') || b.title?.toLowerCase().includes('scrolfed')) ||
      displayBlogs[0];
    if (scrolfedPost) {
      handleSelectBlog(scrolfedPost);
    }
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryMessage.trim()) return;

    setIsSending(true);
    setSendError(null);
    const contactVal = inquiryContact.trim();
    const isEmail = contactVal.includes('@');

    try {
      await addDoc(collection(db, 'inquiries'), {
        name: inquiryName.trim(),
        email: isEmail ? contactVal : null,
        phone: !isEmail && contactVal ? contactVal : null,
        service: inquiryService,
        message: inquiryMessage.trim(),
        read: false,
        createdAt: serverTimestamp(),
      });
      setSendSuccess(true);
      setInquiryName('');
      setInquiryContact('');
      setInquiryMessage('');
      showToast('Inquiry delivered to Peter.');
    } catch (err: any) {
      console.error('Error sending inquiry:', err);
      setSendError(
        `Could not deliver form right now. Please message directly on WhatsApp at ${settings.phone}.`
      );
    } finally {
      setIsSending(false);
    }
  };

  const whatsappDigits = (settings.whatsapp || '265987066051').replace(/[^0-9]/g, '');
  const visibleBlogs = displayBlogs.slice(0, visibleBlogCount);

  return (
    <ErrorBoundary fallbackTitle="Portfolio Display Error">
      <main className="min-h-screen bg-[#090A0C] text-[#F4F4F6] selection:bg-[#F2B705]/30 selection:text-white">
        <Navbar />

        {/* Optional Announcement Strip if active in Admin */}
        {settings.announcementActive && settings.announcementText && (
          <div className="pt-16 bg-[#111318] border-b border-white/10">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-300">
              <span>{settings.announcementText}</span>
              <a
                href="https://scrolfed.petedianotech.workers.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#F2B705] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                Explore Scrolfed <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* 1. Split-Screen Editorial Hero */}
        <section
          className={`studio-grid-bg ${
            settings.announcementActive ? 'pt-12 sm:pt-16' : 'pt-28 sm:pt-32'
          } pb-14 sm:pb-20 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Typographic Hierarchy */}
            <div className="lg:col-span-7 flex flex-col justify-between py-2">
              <div>
                <div className="flex items-center gap-2.5 font-mono text-xs text-gray-400 mb-6">
                  <MulanjePeakGlyph className="w-4 h-4 text-[#F2B705]" />
                  <span>Peter Damiano (Petediano)</span>
                  <span aria-hidden="true">·</span>
                  <span>Mulanje, Malawi</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight text-white leading-[1.06] text-balance mb-6">
                  I build full-stack web platforms, native Android apps, and community hardware.
                </h1>

                <p className="text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed mb-8">
                  Known online as <span className="text-white font-semibold">Petediano</span> (@petediano). On{' '}
                  <span className="text-[#F2B705] font-medium">29 November 2026</span>, I shipped{' '}
                  <strong className="text-white font-semibold">Scrolfed</strong> — a creator-first social platform built
                  with PayChangu Malawi Kwacha monetization — alongside flood warning hardware and student education tools.
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-10">
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 bg-[#F2B705] hover:bg-[#eab308] text-black px-6 py-3.5 rounded-lg font-bold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Chat on WhatsApp</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <a
                    href="https://scrolfed.petedianotech.workers.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#111318] hover:bg-[#171A21] text-white px-5 py-3.5 rounded-lg font-semibold text-sm border border-white/15 hover:border-[#F2B705]/50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open Scrolfed Live</span>
                    <ArrowUpRight className="w-4 h-4 text-[#F2B705]" />
                  </a>

                  <a
                    href="https://github.com/petedianotech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white px-2 py-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 text-xs font-mono text-gray-400 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-emerald-400 font-medium">{settings.availabilityStatus}</span>
                <span aria-hidden="true" className="text-gray-600">·</span>
                <span>{settings.email}</span>
              </div>
            </div>

            {/* Right Column: Full-Height Framed Portrait (items-stretch matching height) */}
            <div className="lg:col-span-5">
              <div className="relative w-full h-80 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-white/15 bg-[#111318]">
                <Image
                  src="https://i.ibb.co/dJjTT8Wj/Peterdamiano-image.jpg"
                  alt="Peter Damiano (Petediano) — Software Developer and Electronics Innovator in Malawi"
                  fill
                  className="object-cover"
                  unoptimized
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-base text-white">Peter Damiano</p>
                    <p className="text-xs text-gray-300 font-mono">Dzenje, Mulanje · Software & IoT</p>
                  </div>
                  <span className="text-xs font-mono text-[#F2B705]">@petediano</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width Milestone Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-white/10">
            <div className="p-4 rounded-xl bg-[#111318] border border-white/10">
              <p className="text-xs font-mono text-gray-400 mb-1">Top Achievement</p>
              <p className="font-display text-lg font-bold text-[#F2B705] tabular-nums">Scrolfed · 29 Nov 2026</p>
              <p className="text-xs text-gray-400 mt-0.5">Published on my birthday</p>
            </div>
            <div className="p-4 rounded-xl bg-[#111318] border border-white/10">
              <p className="text-xs font-mono text-gray-400 mb-1">Shipped Systems</p>
              <p className="font-display text-lg font-bold text-white tabular-nums">{displayProjects.length} Production Builds</p>
              <p className="text-xs text-gray-400 mt-0.5">Web, Android & Hardware</p>
            </div>
            <div className="p-4 rounded-xl bg-[#111318] border border-white/10">
              <p className="text-xs font-mono text-gray-400 mb-1">Core Engineering</p>
              <p className="font-display text-lg font-bold text-white">TS · Kotlin · C++ · Python</p>
              <p className="text-xs text-gray-400 mt-0.5">Full-stack to firmware</p>
            </div>
            <div className="p-4 rounded-xl bg-[#111318] border border-white/10">
              <p className="text-xs font-mono text-gray-400 mb-1">Local Fintech & Privacy</p>
              <p className="font-display text-lg font-bold text-white">PayChangu MWK · SHA-256</p>
              <p className="text-xs text-gray-400 mt-0.5">Airtel Money & Mpamba ready</p>
            </div>
          </div>
        </section>

        {/* Subtle Editorial Marquee Divider */}
        <div className="border-y border-white/10 bg-[#0D0F13] py-3 overflow-hidden select-none" aria-hidden="true">
          <div className="animate-marquee flex items-center gap-8 text-xs font-mono text-gray-400">
            {[1, 2].map((copy) => (
              <div key={copy} className="flex items-center gap-8 shrink-0">
                <span className="text-[#F2B705] font-semibold">Scrolfed Creator Platform</span>
                <span>·</span>
                <span>4-Way Automatic Flood Alert System</span>
                <span>·</span>
                <span>EducateMW Past Papers</span>
                <span>·</span>
                <span>SoundBox Kotlin & C++ Audio</span>
                <span>·</span>
                <span>AI Tact</span>
                <span>·</span>
                <span>Oto Creator</span>
                <span>·</span>
                <span>OINONE Guide</span>
                <span>·</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Selected Works & Flagship Scrolfed Spotlight */}
        <section id="systems" className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <p className="font-mono text-xs text-[#F2B705] mb-2">01 · Selected Work</p>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white text-balance">
                Production Systems & Hardware
              </h2>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[#111318] border border-white/10 rounded-lg overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: 'All Work' },
                  { id: 'web', label: 'Web Platforms' },
                  { id: 'mobile', label: 'Mobile & C++' },
                  { id: 'hardware', label: 'Hardware & IoT' },
                  { id: 'ai', label: 'AI Tools' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === tab.id
                      ? 'bg-[#F2B705] text-black font-bold'
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Flagship Case Study Spotlight: Scrolfed (shown on All or Web filter) */}
          {(categoryFilter === 'all' || categoryFilter === 'web') && scrolfedProject && (
            <article className="mb-10 rounded-2xl bg-[#111318] border border-[#F2B705]/35 p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-7 border-b border-white/10">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-gray-300">
                  <Trophy className="w-4 h-4 text-[#F2B705]" />
                  <span className="text-[#F2B705] font-semibold">Top Achievement</span>
                  <span aria-hidden="true">·</span>
                  <span>Published on My Birthday (29 November 2026)</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400">Live in Production</span>
                </div>

                <ScrolfedEmblemSvg className="w-8 h-8 text-white" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Media Frame */}
                <div className="lg:col-span-5">
                  <div className="relative w-full h-56 sm:h-72 lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-white/10 bg-[#090A0C]">
                    <Image
                      src={scrolfedProject.imageUrl || '/assets/scrolfed-preview.png'}
                      alt="Scrolfed — Creator-First Social & Video Platform"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-xs font-mono text-gray-200">
                      <span>scrolfed.petedianotech.workers.dev</span>
                      <span className="text-[#F2B705]">29 Nov 2026</span>
                    </div>
                  </div>
                </div>

                {/* Narrative & Architecture Specs */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
                      {scrolfedProject.title}
                    </h3>
                    <p className="font-mono text-xs sm:text-sm text-[#F2B705] mb-4">
                      {scrolfedProject.subtitle}
                    </p>
                    <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-6">
                      {scrolfedProject.description}
                    </p>

                    {/* Clean Unboxed Specs Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-white/10 text-xs">
                      <div>
                        <span className="font-mono text-gray-500 block mb-0.5">Monetization</span>
                        <span className="text-white font-semibold">PayChangu (MWK)</span>
                      </div>
                      <div>
                        <span className="font-mono text-gray-500 block mb-0.5">Video Formats</span>
                        <span className="text-white font-semibold">9:16 Reels · 16:9 Series</span>
                      </div>
                      <div>
                        <span className="font-mono text-gray-500 block mb-0.5">Contact Privacy</span>
                        <span className="text-white font-semibold">Local SHA-256 Hash</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-mono text-gray-400 mb-4">
                      {(scrolfedProject.tags || []).join('  ·  ')}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={scrolfedProject.liveUrl || 'https://scrolfed.petedianotech.workers.dev'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#F2B705] hover:bg-[#eab308] text-black font-bold px-5 py-3 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Live App</span>
                      </a>

                      <a
                        href="https://github.com/petedianotech/scrolfed/releases/latest/download/scrolfed.apk"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#090A0C] hover:bg-white/10 text-white font-medium px-4 py-3 rounded-lg text-sm border border-white/15 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Download className="w-4 h-4 text-[#F2B705]" />
                        <span>Download Android APK</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleOpenScrolfedStory}
                        className="text-xs font-mono text-gray-300 hover:text-[#F2B705] px-2 py-2 transition-colors cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Read Launch Story →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGridProjects.map((project, idx) => (
              <div
                key={project.id || idx}
                onClick={() => setSelectedProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                className="studio-surface studio-surface-hover rounded-2xl p-6 flex flex-col justify-between transition-all duration-150 cursor-pointer group text-left"
              >
                <div>
                  {/* Clean unboxed top metadata line (Zero Pill Sandwich) */}
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-gray-400 mb-4">
                    <span className="capitalize">
                      {project.category || 'web'} · {project.status || 'Live'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-gray-500 group-hover:text-[#F2B705] transition-colors shrink-0" />
                  </div>

                  {project.imageUrl && (
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-5 border border-white/10 bg-[#090A0C]">
                      <Image
                        src={project.imageUrl}
                        alt={project.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                    </div>
                  )}

                  <h3 className="font-display text-xl font-bold text-white group-hover:text-[#F2B705] transition-colors mb-1.5">
                    {project.title}
                  </h3>
                  {project.subtitle && (
                    <p className="font-mono text-xs text-[#38BDF8] mb-3">{project.subtitle}</p>
                  )}
                  <p className="text-sm text-gray-300 leading-relaxed mb-5 line-clamp-3">
                    {project.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3 text-xs font-mono text-gray-400">
                  <span className="truncate">
                    {(project.tags || []).slice(0, 3).join(' · ')}
                  </span>
                  <span className="text-[#F2B705] shrink-0 font-semibold">Inspect</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Engineering Capabilities & Interactive Flood Hardware Schematic */}
        <section id="stack" className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-t border-white/10 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs text-[#F2B705] mb-2">02 · Capabilities & Stack</p>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white text-balance">
                Code, Mobile & Physical Hardware
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-400 max-w-md leading-relaxed">
              Every project combines fast user interfaces, durable backend architecture, and practical real-world hardware where needed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="studio-surface rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="mb-5 text-white">
                  <WebArchitectureSvg className="w-9 h-9" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">Web Platforms</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-5">
                  Fast SSR sites, PWAs, and creator dashboards engineered for mobile networks.
                </p>
              </div>
              <p className="pt-4 border-t border-white/10 font-mono text-xs text-gray-300 leading-relaxed">
                Next.js · React · TypeScript · Tailwind · Angular · HTML5
              </p>
            </div>

            <div className="studio-surface rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="mb-5 text-white">
                  <CloudRealtimeSvg className="w-9 h-9" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">Backend & Payments</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-5">
                  Real-time databases, edge APIs, Google Auth, and PayChangu MWK payouts.
                </p>
              </div>
              <p className="pt-4 border-t border-white/10 font-mono text-xs text-gray-300 leading-relaxed">
                Firebase · Firestore · Node.js · PostgreSQL · Workers · REST APIs
              </p>
            </div>

            <div className="studio-surface rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="mb-5 text-white">
                  <NativeMobileSvg className="w-9 h-9" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">Native Mobile & Audio</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-5">
                  Responsive cross-platform apps and low-level C++ audio engines for Android.
                </p>
              </div>
              <p className="pt-4 border-t border-white/10 font-mono text-xs text-gray-300 leading-relaxed">
                Kotlin · Flutter · C++ · Python · Android SDK · Offline Sync
              </p>
            </div>

            <div className="studio-surface rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="mb-5 text-white">
                  <HardwareTelemetrySvg className="w-9 h-9" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">IoT & Alert Hardware</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-5">
                  Microcontrollers wired to water probes, high-decibel sirens, LEDs, and SMS relays.
                </p>
              </div>
              <p className="pt-4 border-t border-white/10 font-mono text-xs text-gray-300 leading-relaxed">
                Water Probes · SMS Triggers · Sirens · LED Arrays · Battery Backups
              </p>
            </div>
          </div>

          {/* Interactive SVG Hardware Diagram */}
          <InteractiveFloodSchematic />
        </section>

        {/* 4. Transparent Project Packages */}
        <section id="services" className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-t border-white/10">
          <div className="max-w-2xl mb-10 sm:mb-14">
            <p className="font-mono text-xs text-[#F2B705] mb-2">03 · Work With Me</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-3 text-balance">
              Honest Scope & Clear Pricing
            </h2>
            <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
              Direct engineering communication from scoping to deployment, with complete ownership of your source code.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl">
            {/* Websites & Starter Apps */}
            <div className="studio-surface rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs text-gray-400 mb-2">For founders, creators & local businesses</p>
                <h3 className="font-display text-2xl font-bold text-white mb-2">Websites & Starter Web Apps</h3>
                <div className="font-mono text-2xl font-bold text-[#F2B705] tabular-nums mb-4">$100 – $400 USD</div>
                <p className="text-sm text-gray-300 leading-relaxed mb-6">
                  Ideal for fast portfolio sites, business landing pages, product showcases, or early-stage web MVPs.
                </p>

                <ul className="space-y-3 mb-8 border-t border-white/10 pt-6">
                  {[
                    'Custom Next.js or React responsive build',
                    'SEO metadata, OpenGraph & Google indexing setup',
                    'Direct contact form & WhatsApp integration',
                    'Hosting deployment & clean source code transfer',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-300">
                      <CheckCircle2 className="w-4 h-4 text-[#F2B705] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hi Peter, I would like to discuss a Website / Starter App project.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-center font-semibold text-sm transition-colors border border-white/15 block"
              >
                Discuss Starter Project
              </a>
            </div>

            {/* Full Custom Software & Hardware */}
            <div className="rounded-2xl p-7 sm:p-9 flex flex-col justify-between bg-[#14171F] border border-[#F2B705]/45">
              <div>
                <p className="font-mono text-xs text-[#F2B705] font-semibold mb-2">Most Requested · Full-Stack & Native</p>
                <h3 className="font-display text-2xl font-bold text-white mb-2">Full Platforms, Mobile & Hardware</h3>
                <div className="font-mono text-2xl font-bold text-[#F2B705] tabular-nums mb-4">$500 – $1,000 USD</div>
                <p className="text-sm text-gray-200 leading-relaxed mb-6">
                  End-to-end engineering for multi-user platforms, PayChangu payments, Kotlin/Flutter mobile apps, or connected IoT sensors.
                </p>

                <ul className="space-y-3 mb-8 border-t border-white/10 pt-6">
                  {[
                    'Complete web portal + Firebase or SQL backend',
                    'Android / iOS app in Kotlin or Flutter',
                    'Local PayChangu / payment gateway & webhook integration',
                    'Hardware sensor firmware & mobile notification sync',
                    'Admin management dashboard & post-launch support',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-100">
                      <CheckCircle2 className="w-4 h-4 text-[#F2B705] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hi Peter, I want to start a Custom Full-Stack / Mobile / Hardware project.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black text-center font-bold text-sm transition-colors block"
              >
                Start Full Project on WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* 5. Journal & Engineering Stories (Blog Section) */}
        <section id="blog" className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-t border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <p className="font-mono text-xs text-[#F2B705] mb-2">04 · Journal & Build Notes</p>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white text-balance">
                Stories Behind the Builds
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-400 max-w-md leading-relaxed">
              Practical write-ups on shipping Scrolfed, building flood telemetry in Mulanje, and mobile engineering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleBlogs.map((blog) => (
              <article
                key={blog.id}
                onClick={() => handleSelectBlog(blog)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectBlog(blog);
                  }
                }}
                className="studio-surface studio-surface-hover rounded-2xl p-6 flex flex-col justify-between transition-all duration-150 cursor-pointer group"
              >
                <div>
                  {blog.coverImage && (
                    <div className="w-full h-40 rounded-xl overflow-hidden mb-5 relative border border-white/10 bg-[#090A0C]">
                      <Image src={blog.coverImage} alt={blog.title} fill className="object-cover" unoptimized />
                    </div>
                  )}

                  {/* Unboxed Metadata Line */}
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-mono text-gray-400 mb-3">
                    <span className="text-[#F2B705]">{blog.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{blog.readTime || '4 min read'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Eye className="w-3.5 h-3.5 text-gray-500" />
                      {blog.views || 0} views
                    </span>
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-bold text-white group-hover:text-[#F2B705] transition-colors mb-2.5 line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed mb-5 line-clamp-3">
                    {blog.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-gray-400">
                  <span className="truncate">{(blog.tags || []).slice(0, 2).join(' · ')}</span>
                  <span className="text-[#F2B705] font-semibold shrink-0 group-hover:translate-x-0.5 transition-transform">
                    Read Article →
                  </span>
                </div>
              </article>
            ))}
          </div>

          {displayBlogs.length > visibleBlogCount && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleBlogCount((prev) => prev + 3)}
                className="px-6 py-3 rounded-lg bg-[#111318] hover:bg-[#171A21] text-white font-semibold text-sm border border-white/15 hover:border-[#F2B705]/40 transition-colors cursor-pointer"
              >
                Load More Articles ({displayBlogs.length - visibleBlogCount} remaining)
              </button>
            </div>
          )}
        </section>

        {/* 6. Verified Social Channels */}
        <SocialLinksSection />

        {/* 7. Direct Contact Form */}
        <section id="contact" className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-5xl mx-auto border-t border-white/10">
          <div className="studio-surface rounded-2xl p-7 sm:p-10 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                <div>
                  <p className="font-mono text-xs text-[#F2B705] mb-2">05 · Direct Contact</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3 text-balance">
                    Have a project in mind?
                  </h2>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    Tell me what you are building — web platform, Android app, or custom electronics — and I will get back with clear timelines and pricing.
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/10 text-xs font-mono">
                  <div>
                    <span className="text-gray-500 block">WhatsApp / Direct Call</span>
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-[#F2B705] transition-colors font-semibold text-sm"
                    >
                      {settings.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Email</span>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-white hover:text-[#F2B705] transition-colors text-sm"
                    >
                      {settings.email}
                    </a>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Base Location</span>
                    <span className="text-gray-300 text-sm">Dzenje, Mulanje, Malawi</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                {sendSuccess ? (
                  <div className="p-8 rounded-xl bg-[#090A0C] border border-emerald-500/30 text-center space-y-4">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h3 className="font-display text-xl font-bold text-white">Message Sent</h3>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      Thank you for reaching out. Your note is saved directly in Peter&apos;s inbox.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSendSuccess(false)}
                      className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSendInquiry} className="space-y-4">
                    {sendError && (
                      <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                        {sendError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="inq-name" className="block text-xs font-mono text-gray-300 mb-1.5">
                          Your Name *
                        </label>
                        <input
                          id="inq-name"
                          type="text"
                          required
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          placeholder="e.g. Chifundo"
                          className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#F2B705] transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="inq-contact" className="block text-xs font-mono text-gray-300 mb-1.5">
                          Email or WhatsApp Number
                        </label>
                        <input
                          id="inq-contact"
                          type="text"
                          value={inquiryContact}
                          onChange={(e) => setInquiryContact(e.target.value)}
                          placeholder="+265... or name@domain.com"
                          className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#F2B705] transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inq-service" className="block text-xs font-mono text-gray-300 mb-1.5">
                        Project Category
                      </label>
                      <select
                        id="inq-service"
                        value={inquiryService}
                        onChange={(e) => setInquiryService(e.target.value)}
                        className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-[#F2B705] transition-colors cursor-pointer"
                      >
                        <option value="Website or Web App">Website or Full-Stack Web Application</option>
                        <option value="Mobile App (Android/iOS)">Mobile App (Kotlin / Flutter / Android)</option>
                        <option value="Electronics & Hardware Alert">Smart Hardware & Alert System</option>
                        <option value="Creator Collaboration">Scrolfed / Creator Collaboration</option>
                        <option value="Consultation & Advice">Engineering Consultation</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="inq-msg" className="block text-xs font-mono text-gray-300 mb-1.5">
                        Project Details *
                      </label>
                      <textarea
                        id="inq-msg"
                        rows={4}
                        required
                        value={inquiryMessage}
                        onChange={(e) => setInquiryMessage(e.target.value)}
                        placeholder="Share what you want to build, key features, or questions..."
                        className="w-full bg-[#090A0C] border border-white/15 rounded-lg p-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#F2B705] transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSending}
                      className="w-full py-3.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isSending ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 8. Clean Editorial Footer */}
        <footer className="border-t border-white/10 bg-[#07080A] py-12 px-5 sm:px-8 md:px-12">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="font-display font-bold text-lg text-white">Peter Damiano</p>
              <p className="text-xs font-mono text-gray-400 mt-1">
                Software Developer & Electronics Innovator · Mulanje, Malawi · © {new Date().getFullYear()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-gray-400">
              <a
                href="https://scrolfed.petedianotech.workers.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F2B705] hover:underline"
              >
                Scrolfed
              </a>
              <a href="/llms.txt" className="hover:text-white transition-colors">
                llms.txt
              </a>
              <a href="/sitemap.xml" className="hover:text-white transition-colors">
                sitemap.xml
              </a>
              {SOCIAL_PLATFORMS.slice(1, 5).map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {p.name}
                </a>
              ))}
            </div>
          </div>
        </footer>

        {/* Interactive Project Detail Modal */}
        {selectedProject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={() => setSelectedProject(null)}
          >
            <div
              className="bg-[#111318] border border-white/15 rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-5 right-5 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <p className="font-mono text-xs text-[#F2B705] mb-2 capitalize">
                  {selectedProject.category} · {selectedProject.status || 'Live'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-1">
                  {selectedProject.title}
                </h3>
                {selectedProject.subtitle && (
                  <p className="font-mono text-xs text-[#38BDF8]">{selectedProject.subtitle}</p>
                )}
              </div>

              {selectedProject.imageUrl && (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-[#090A0C]">
                  <Image
                    src={selectedProject.imageUrl}
                    alt={selectedProject.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}

              <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
                {selectedProject.description}
              </p>

              {selectedProject.tags && selectedProject.tags.length > 0 && (
                <div className="pt-4 border-t border-white/10 text-xs font-mono text-gray-400">
                  Stack: {selectedProject.tags.join(' · ')}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs sm:text-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Live Project</span>
                  </a>
                )}
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm border border-white/15 transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>View Repository</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="ml-auto px-4 py-2.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Blog Article Reader Modal */}
        {selectedBlog && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={() => setSelectedBlog(null)}
          >
            <div
              className="bg-[#111318] border border-white/15 rounded-2xl p-6 sm:p-10 max-w-3xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedBlog(null)}
                aria-label="Close article"
                className="absolute top-6 right-6 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-3">
                <div className="flex items-center flex-wrap gap-2 text-xs font-mono text-gray-400">
                  <span className="text-[#F2B705] font-semibold">{selectedBlog.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {selectedBlog.readTime || '4 min read'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Eye className="w-3.5 h-3.5" /> {selectedBlog.views || 0} views
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                  {selectedBlog.title}
                </h2>

                {selectedBlog.coverImage && (
                  <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden relative border border-white/10 my-4 bg-[#090A0C]">
                    <Image src={selectedBlog.coverImage} alt={selectedBlog.title} fill className="object-cover" unoptimized />
                  </div>
                )}

                <div className="flex items-center gap-3 pt-2 text-xs font-mono text-gray-400 border-b border-white/10 pb-4">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20 relative shrink-0">
                    <Image
                      src="https://i.ibb.co/BHt5LWsW/20260516-210805.jpg"
                      alt="Peter Damiano"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div>
                    <span className="text-white font-semibold font-sans text-sm">Peter Damiano (Petediano)</span>
                    <span className="block text-[11px] text-gray-400">Dzenje, Mulanje · Malawi</span>
                  </div>
                </div>
              </div>

              <div
                className="space-y-4 text-sm sm:text-base text-gray-200 leading-relaxed prose prose-invert max-w-none prose-a:text-[#F2B705]"
                dangerouslySetInnerHTML={{ __html: selectedBlog.content }}
              />

              {selectedBlog.tags && selectedBlog.tags.length > 0 && (
                <div className="pt-4 border-t border-white/10 text-xs font-mono text-gray-400">
                  Topics: {selectedBlog.tags.join(' · ')}
                </div>
              )}

              <div className="flex items-center justify-between pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(window.location.href);
                      showToast('Portfolio link copied to clipboard.');
                    }
                  }}
                  className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-200 border border-white/10 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Share Link
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedBlog(null)}
                  className="px-6 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Inline Toast Feedback (replaces window.alert) */}
        {toastMsg && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#171A21] border border-[#F2B705]/40 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#F2B705] shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}
      </main>
    </ErrorBoundary>
  );
}
