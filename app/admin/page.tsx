'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { auth, googleProvider, db, ADMIN_EMAIL } from '@/lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  ShieldCheck,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle2,
  Layers,
  Cpu,
  Globe,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Check,
  X,
  FolderPlus,
  Sliders,
  Search,
  Copy,
  ChevronRight,
  Clock,
  Eye,
  BookOpen,
  Upload,
  BarChart2,
  TrendingUp,
  Users,
  Wand2,
  Lock,
  Download,
  FileCheck2,
  AreaChart as AreaChartIcon,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import RichWYSIWYGEditor from '@/components/RichWYSIWYGEditor';
import ErrorBoundary from '@/components/ErrorBoundary';

export interface ProjectItem {
  id?: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'web' | 'mobile' | 'ai' | 'hardware' | 'other';
  liveUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  status: 'Live' | 'In Progress' | 'Beta' | 'Restricted';
  tags: string[];
  order?: number;
}

export interface BlogItem {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category: string;
  tags: string[];
  published: boolean;
  readTime: string;
  views?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface InquiryItem {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  service?: string;
  message: string;
  read: boolean;
  createdAt?: any;
}

export interface ProfileSettings {
  phone: string;
  email: string;
  whatsapp: string;
  availabilityStatus: string;
  announcementText: string;
  announcementActive: boolean;
}

const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    title: 'Scrolfed',
    subtitle: 'Creator-First Social & Video Platform with PayChangu MWK Monetization',
    description:
      'Flagship platform launched on my birthday, 29 November 2026. Built in Malawi for 9:16 Reels, 16:9 widescreen series, active Communities, real-time private Chat, SHA-256 contact discovery, and PayChangu creator payouts in Malawi Kwacha.',
    category: 'web',
    liveUrl: 'https://scrolfed.petedianotech.workers.dev',
    githubUrl: 'https://github.com/petedianotech/scrolfed',
    status: 'Live',
    tags: ['PayChangu MWK', '9:16 Reels & Videos', 'SHA-256 Privacy', 'PWA & Android APK'],
    imageUrl: '/assets/scrolfed-preview.png',
    order: 1,
  },
  {
    title: 'Automatic Flood Alert System',
    subtitle: '4-Way Early Warning Hardware & Companion Portal',
    description:
      'An automated flood warning system linking physical river water sensors directly with a web & mobile app. Triggers local sirens, flashing red LEDs, app sound warnings, and automated SMS dispatches.',
    category: 'hardware',
    liveUrl: 'https://automatic-flood-alert-app.vercel.app/',
    status: 'Live',
    tags: ['Water Sensors', 'SMS Alerts', 'Loud Siren', 'Companion App'],
    order: 2,
  },
  {
    title: 'EducateMW',
    subtitle: 'Free Past Exam Papers & Study Guides Portal',
    description:
      'Fast, low-data educational portal enabling Malawian primary and secondary students to search, preview, and download national past exam papers and revision guides.',
    category: 'web',
    liveUrl: 'https://educatemw.vercel.app',
    status: 'Live',
    tags: ['Next.js', 'Fast Search', 'Open Education'],
    imageUrl: 'https://i.ibb.co/b5JQ5fG5/image-2.jpg',
    order: 3,
  },
  {
    title: 'AI Tact',
    subtitle: 'Smart Email & Business Message Checker',
    description:
      'Practical writing review app that inspects important emails, proposals, and client messages before you send, highlighting clarity and tone refinements.',
    category: 'ai',
    liveUrl: 'https://aitact.vercel.app',
    status: 'Live',
    tags: ['Message Review', 'Gemini API', 'Web App'],
    order: 4,
  },
  {
    title: 'Oto Creator',
    subtitle: 'Multi-Channel Social Post Composer',
    description:
      'Transforms a single rough note into ready-to-publish posts adapted for X/Twitter, LinkedIn, TikTok, and Instagram.',
    category: 'ai',
    liveUrl: 'https://otocreater.vercel.app',
    status: 'Live',
    tags: ['Content Tool', 'Social Media', 'Next.js'],
    order: 5,
  },
  {
    title: 'OINONE',
    subtitle: 'Online Business & Digital Tools Directory',
    description:
      'Curated publication and resource directory documenting practical digital workflows and legitimate online work paths.',
    category: 'web',
    liveUrl: 'https://oinone.vercel.app',
    status: 'Live',
    tags: ['Directory', 'Publishing', 'Web Guide'],
    order: 6,
  },
  {
    title: 'SoundBox',
    subtitle: 'High-Speed Offline Android Music Player',
    description:
      'Lightweight native Android audio player engineered with Kotlin and C++ for instant library scanning and zero internet dependency.',
    category: 'mobile',
    githubUrl: 'https://github.com/PetedianoTech',
    status: 'Live',
    tags: ['Android SDK', 'Kotlin', 'C++ Audio', 'Offline First'],
    order: 7,
  },
];

const DEFAULT_BLOGS: BlogItem[] = [
  {
    title: "Launching Scrolfed on My Birthday (29 November 2026) — Malawi's Creator-First Platform",
    slug: 'launching-scrolfed-creator-platform-malawi',
    excerpt:
      'On November 29, 2026, I shipped Scrolfed — a creator-first social platform with PayChangu MWK payouts, vertical Reels, widescreen series, and SHA-256 contact privacy.',
    content:
      "<p>On November 29, 2026, to mark my birthday, I released my biggest engineering project to date: <strong>Scrolfed</strong> (<a href='https://scrolfed.petedianotech.workers.dev' target='_blank' rel='noopener noreferrer'>scrolfed.petedianotech.workers.dev</a>).</p><p>Verified Scrolfers earn directly via fan tips and Creator Passes settled straight through <strong>PayChangu</strong> in Malawi Kwacha (MWK).</p>",
    category: 'Creator Platform',
    tags: ['Scrolfed', 'PayChangu', 'Birthday Launch', 'Malawi Tech'],
    published: true,
    readTime: '5 min read',
    views: 0,
  },
  {
    title: 'From Mulanje, Malawi to Production — Building Software & Field Electronics',
    slug: 'from-mulanje-malawi-to-the-world',
    excerpt:
      'Growing up in Dzenje, Mulanje sparked my obsession with how software and real electronics work together. Here is how I taught myself both.',
    content:
      '<p>Growing up in Dzenje, Mulanje, I taught myself full-stack web engineering alongside electronics soldering and hardware sensor design.</p>',
    category: 'Personal Journey',
    tags: ['Mulanje', 'Petediano', 'Software Engineering'],
    published: true,
    readTime: '4 min read',
    views: 0,
  },
  {
    title: 'Engineering the 4-Way Automatic Flood Alert System for River Communities',
    slug: 'automatic-flood-alert-system-malawi',
    excerpt:
      'How water-level probes, high-decibel sirens, flashing red LEDs, and automated SMS alerts protect families during heavy storms.',
    content:
      '<p>When riverbank sensors detect rapidly rising water crossing safety thresholds, the unit triggers an outdoor siren, flashing red LEDs, automated SMS alerts, and mobile app warnings.</p>',
    category: 'Hardware & IoT',
    tags: ['IoT', 'Water Sensors', 'Community Safety'],
    published: true,
    readTime: '5 min read',
    views: 0,
  },
];

const POPULAR_TAGS = [
  'Scrolfed',
  'Next.js',
  'React',
  'TypeScript',
  'Flutter',
  'Kotlin',
  'C++',
  'Python',
  'Firebase',
  'Hardware',
  'Sensors',
  'PayChangu',
  'Malawi',
];

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'blogs' | 'messages' | 'settings'>('overview');

  // Data States
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [settings, setSettings] = useState<ProfileSettings>({
    phone: '+265 98 706 6051',
    email: 'peterleodamiano@gmail.com',
    whatsapp: '265987066051',
    availabilityStatus: 'Available for Software, Mobile & Hardware Commissions',
    announcementText: 'Flagship release: Scrolfed published 29 November 2026.',
    announcementActive: false,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [confirmSeedMode, setConfirmSeedMode] = useState<'projects' | 'blogs' | null>(null);

  // Overview Chart Switcher
  const [chartType, setChartType] = useState<'area' | 'bar'>('bar');

  // Filters & Search
  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState<'all' | 'web' | 'mobile' | 'ai' | 'hardware' | 'other'>('all');
  const [blogSearch, setBlogSearch] = useState('');
  const [blogStatusFilter, setBlogStatusFilter] = useState<'all' | 'published' | 'drafts'>('all');
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'unread' | 'read'>('all');

  // Project Modal
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState<ProjectItem>({
    title: '',
    subtitle: '',
    description: '',
    category: 'web',
    liveUrl: '',
    githubUrl: '',
    imageUrl: '',
    status: 'Live',
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');

  // Blog Modal
  const [editingBlog, setEditingBlog] = useState<BlogItem | null>(null);
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [blogForm, setBlogForm] = useState<BlogItem>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    category: 'Software Engineering',
    tags: ['Next.js', 'Malawi'],
    published: true,
    readTime: '4 min read',
    views: 0,
  });
  const [blogTagInput, setBlogTagInput] = useState('');

  // Inquiry Selection
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [mobileMessageViewOpen, setMobileMessageViewOpen] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const copyToClipboard = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast(`Copied ${label} to clipboard`);
    }
  };

  // ImgBB Proxy Upload
  const uploadToImgBB = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const json = await res.json();
    if (res.ok && json.url) return json.url;
    throw new Error(json.error || 'Image upload failed.');
  };

  // Multi-Mode Gemini AI Blog Assistant
  const handleGeminiAiAssist = async (mode: 'polish' | 'seo_title' | 'summary' | 'fix_errors') => {
    if (!blogForm.title.trim() && !blogForm.content.trim()) {
      showToast('Enter a title or article draft before running Gemini AI.', 'error');
      return;
    }

    setIsAiLoading(mode);
    try {
      const res = await fetch('/api/gemini/blog-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: blogForm.title,
          content: blogForm.content,
          action: mode,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedTitle = mode === 'summary' ? blogForm.title : data.title || blogForm.title;
        const updatedSlug =
          mode === 'summary' ? blogForm.slug : generateUniqueSlug(updatedTitle, editingBlog?.id);
        setBlogForm((prev) => ({
          ...prev,
          title: updatedTitle,
          slug: updatedSlug || prev.slug,
          excerpt: mode === 'seo_title' ? prev.excerpt : data.excerpt || prev.excerpt,
          content: mode === 'summary' || mode === 'seo_title' ? prev.content : data.content || prev.content,
        }));
        showToast(`Gemini (${data.modelUsed || 'flash-lite'}) updated your draft.`);
      } else {
        showToast(data.error || 'AI generation failed.', 'error');
      }
    } catch (err: any) {
      showToast('AI Assistant Error: ' + err.message, 'error');
    } finally {
      setIsAiLoading(null);
    }
  };

  const generateUniqueSlug = (title: string, currentId?: string): string => {
    const baseSlug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'post';

    const existingBlogs = blogs.length > 0 ? blogs : DEFAULT_BLOGS;
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (existingBlogs.some((b) => b.slug === uniqueSlug && b.id !== currentId)) {
      counter++;
      uniqueSlug = `${baseSlug}-${counter}`;
    }
    return uniqueSlug;
  };

  const handleTitleChange = (title: string) => {
    const slug = generateUniqueSlug(title, editingBlog?.id);
    setBlogForm({ ...blogForm, title, slug });
  };

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firestore real-time subscriptions
  useEffect(() => {
    if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) return;

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), orderBy('order', 'asc')),
      (snapshot) => {
        const list: ProjectItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as Omit<ProjectItem, 'id'>) });
        });
        setProjects(list);
      },
      (err) => console.warn('Projects snapshot fallback:', err.message)
    );

    const unsubBlogs = onSnapshot(
      query(collection(db, 'blogs'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const list: BlogItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as Omit<BlogItem, 'id'>) });
        });
        setBlogs(list);
      },
      (err) => console.warn('Blogs snapshot fallback:', err.message)
    );

    const unsubInquiries = onSnapshot(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const list: InquiryItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as Omit<InquiryItem, 'id'>) });
        });
        setInquiries(list);
      },
      (err) => console.warn('Inquiries snapshot fallback:', err.message)
    );

    const unsubSettings = onSnapshot(doc(db, 'profile_settings', 'current'), (docSnap) => {
      if (docSnap.exists()) {
        setSettings((prev) => ({ ...prev, ...(docSnap.data() as Partial<ProfileSettings>) }));
      }
    });

    return () => {
      unsubProjects();
      unsubBlogs();
      unsubInquiries();
      unsubSettings();
    };
  }, [user]);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(err.message || 'Could not sign in with Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const executeSeedDefaults = async (kind: 'projects' | 'blogs') => {
    setIsSaving(true);
    setConfirmSeedMode(null);
    try {
      if (kind === 'projects') {
        const projectsCol = collection(db, 'projects');
        for (const item of DEFAULT_PROJECTS) {
          await addDoc(projectsCol, {
            ...item,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Loaded 7 portfolio systems into Firestore.');
      } else {
        const blogsCol = collection(db, 'blogs');
        for (const item of DEFAULT_BLOGS) {
          await addDoc(blogsCol, {
            ...item,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Loaded default journal posts into Firestore.');
      }
    } catch (err: any) {
      showToast('Error loading defaults: ' + err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Reorder live Firestore projects
  const handleMoveProjectOrder = async (index: number, direction: 'up' | 'down') => {
    if (projects.length < 2) {
      showToast('Sync systems to Firestore first to reorder.', 'error');
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const currentItem = projects[index];
    const swapItem = projects[targetIndex];
    if (!currentItem.id || !swapItem.id) return;

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'projects', currentItem.id), { order: targetIndex + 1 });
      batch.update(doc(db, 'projects', swapItem.id), { order: index + 1 });
      await batch.commit();
      showToast(`Moved "${currentItem.title}" ${direction}.`);
    } catch (err: any) {
      showToast('Failed to reorder: ' + err.message, 'error');
    }
  };

  // Project CRUD
  const openProjectModal = (project?: ProjectItem) => {
    if (project) {
      setEditingProject(project);
      setProjectForm({ ...project });
    } else {
      setEditingProject(null);
      setProjectForm({
        title: '',
        subtitle: '',
        description: '',
        category: 'web',
        liveUrl: '',
        githubUrl: '',
        imageUrl: '',
        status: 'Live',
        tags: ['Next.js', 'TypeScript'],
        order: (projects.length > 0 ? projects.length : DEFAULT_PROJECTS.length) + 1,
      });
    }
    setTagInput('');
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      showToast('Please enter a project title.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const cleanData = {
        ...projectForm,
        updatedAt: serverTimestamp(),
      };
      if (editingProject?.id) {
        await updateDoc(doc(db, 'projects', editingProject.id), cleanData);
        showToast('System updated in Firestore.');
      } else {
        await addDoc(collection(db, 'projects'), {
          ...cleanData,
          order: projectForm.order || projects.length + 1,
          createdAt: serverTimestamp(),
        });
        showToast('New system published.');
      }
      setIsProjectModalOpen(false);
    } catch (err: any) {
      showToast('Error saving system: ' + err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async (id?: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
      showToast('System deleted.');
    } catch (err: any) {
      showToast('Error deleting system: ' + err.message, 'error');
    }
  };

  const handleAddTag = (tagToAdd?: string) => {
    const tag = (tagToAdd || tagInput).trim();
    if (!tag) return;
    if (!projectForm.tags.includes(tag)) {
      setProjectForm({ ...projectForm, tags: [...projectForm.tags, tag] });
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setProjectForm({
      ...projectForm,
      tags: projectForm.tags.filter((t) => t !== tagToRemove),
    });
  };

  // Blog CRUD
  const openBlogModal = (blog?: BlogItem) => {
    if (blog) {
      setEditingBlog(blog);
      setBlogForm({ ...blog });
    } else {
      setEditingBlog(null);
      setBlogForm({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        coverImage: '',
        category: 'Software Engineering',
        tags: ['Next.js', 'Malawi'],
        published: true,
        readTime: '4 min read',
        views: 0,
      });
    }
    setBlogTagInput('');
    setIsBlogModalOpen(true);
  };

  const handleToggleBlogPublished = async (blog: BlogItem) => {
    if (!blog.id) {
      showToast('Sync sample posts to Firestore first to edit publish status.', 'error');
      return;
    }
    try {
      await updateDoc(doc(db, 'blogs', blog.id), {
        published: !blog.published,
        updatedAt: serverTimestamp(),
      });
      showToast(!blog.published ? 'Article published live.' : 'Article moved to drafts.');
    } catch (err: any) {
      showToast('Error toggling status: ' + err.message, 'error');
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim() || !blogForm.content.trim()) {
      showToast('Please enter both an article title and content.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const slug = blogForm.slug.trim() || generateUniqueSlug(blogForm.title, editingBlog?.id);
      if (editingBlog?.id) {
        await updateDoc(doc(db, 'blogs', editingBlog.id), {
          ...blogForm,
          slug,
          updatedAt: serverTimestamp(),
        });
        showToast('Blog post updated.');
      } else {
        await addDoc(collection(db, 'blogs'), {
          ...blogForm,
          slug,
          views: blogForm.views ?? 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('New blog post published.');
      }
      setIsBlogModalOpen(false);
    } catch (err: any) {
      showToast('Error saving blog: ' + err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBlog = async (id?: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'blogs', id));
      showToast('Blog post deleted.');
    } catch (err: any) {
      showToast('Error deleting blog: ' + err.message, 'error');
    }
  };

  const handleRemoveBlogTag = (tagToRemove: string) => {
    setBlogForm({
      ...blogForm,
      tags: blogForm.tags.filter((t) => t !== tagToRemove),
    });
  };

  // Inquiries
  const handleToggleInquiryRead = async (inquiry: InquiryItem) => {
    if (!inquiry.id) return;
    try {
      await updateDoc(doc(db, 'inquiries', inquiry.id), { read: !inquiry.read });
      if (selectedInquiry?.id === inquiry.id) {
        setSelectedInquiry({ ...selectedInquiry, read: !inquiry.read });
      }
      showToast(inquiry.read ? 'Marked as unread' : 'Marked as read');
    } catch (err: any) {
      showToast(err.message || 'Error updating message', 'error');
    }
  };

  const handleDeleteInquiry = async (id?: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      showToast('Inquiry deleted.');
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(null);
        setMobileMessageViewOpen(false);
      }
    } catch (err: any) {
      showToast('Error deleting inquiry: ' + err.message, 'error');
    }
  };

  const handleExportInquiriesCSV = () => {
    if (inquiries.length === 0) {
      showToast('No inquiries available to export.', 'error');
      return;
    }
    const headers = ['Name', 'Email', 'Phone', 'Service', 'Status', 'Date', 'Message'];
    const rows = inquiries.map((inq) => [
      `"${(inq.name || '').replace(/"/g, '""')}"`,
      `"${(inq.email || '').replace(/"/g, '""')}"`,
      `"${(inq.phone || '').replace(/"/g, '""')}"`,
      `"${(inq.service || '').replace(/"/g, '""')}"`,
      inq.read ? 'Read' : 'Unread',
      `"${formatDate(inq.createdAt)}"`,
      `"${(inq.message || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `peter-damiano-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${inquiries.length} inquiries to CSV.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'profile_settings', 'current'), settings, { merge: true });
      showToast('Portfolio settings updated live.');
    } catch (err: any) {
      showToast('Error saving settings: ' + err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Computed Data
  const activeProjectsSource = projects.length > 0 ? projects : DEFAULT_PROJECTS;
  const activeBlogsSource = blogs.length > 0 ? blogs : DEFAULT_BLOGS;

  const displayProjectsList = useMemo(() => {
    return activeProjectsSource.filter((item) => {
      const matchSearch =
        projectSearch === '' ||
        item.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(projectSearch.toLowerCase()) ||
        item.tags.some((t) => t.toLowerCase().includes(projectSearch.toLowerCase()));
      const matchCat = projectCategoryFilter === 'all' || item.category === projectCategoryFilter;
      return matchSearch && matchCat;
    });
  }, [activeProjectsSource, projectSearch, projectCategoryFilter]);

  const displayBlogsList = useMemo(() => {
    return activeBlogsSource.filter((item) => {
      const matchSearch =
        blogSearch === '' ||
        item.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(blogSearch.toLowerCase()) ||
        item.tags.some((t) => t.toLowerCase().includes(blogSearch.toLowerCase()));
      const matchStatus =
        blogStatusFilter === 'all' ||
        (blogStatusFilter === 'published' && item.published) ||
        (blogStatusFilter === 'drafts' && !item.published);
      return matchSearch && matchStatus;
    });
  }, [activeBlogsSource, blogSearch, blogStatusFilter]);

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      if (inquiryFilter === 'unread') return !inq.read;
      if (inquiryFilter === 'read') return inq.read;
      return true;
    });
  }, [inquiries, inquiryFilter]);

  const unreadMessagesCount = inquiries.filter((i) => !i.read).length;

  const totalBlogViews = useMemo(
    () => activeBlogsSource.reduce((sum, b) => sum + (b.views || 0), 0),
    [activeBlogsSource]
  );

  const topPerformingBlog = useMemo(() => {
    if (activeBlogsSource.length === 0) return null;
    return [...activeBlogsSource].sort((a, b) => (b.views || 0) - (a.views || 0))[0];
  }, [activeBlogsSource]);

  const avgBlogViews = useMemo(() => {
    if (activeBlogsSource.length === 0) return 0;
    return Math.round(totalBlogViews / activeBlogsSource.length);
  }, [activeBlogsSource, totalBlogViews]);

  const trafficChartData = useMemo(() => {
    return activeBlogsSource.map((b, i) => ({
      name: b.title.length > 20 ? b.title.slice(0, 20) + '…' : b.title,
      views: b.views || 0,
      date: `#${i + 1}`,
    }));
  }, [activeBlogsSource]);

  const seoAudit = useMemo(() => {
    const publishedCount = activeBlogsSource.filter((b) => b.published).length;
    const missingExcerpts = activeBlogsSource.filter((b) => !b.excerpt?.trim()).length;
    const missingProjectsUrls = activeProjectsSource.filter((p) => !p.liveUrl && !p.githubUrl).length;
    const scrolfedPresent = activeProjectsSource.some((p) => p.title.toLowerCase().includes('scrolfed'));
    return { publishedCount, missingExcerpts, missingProjectsUrls, scrolfedPresent };
  }, [activeBlogsSource, activeProjectsSource]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Recently';
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return 'Recently';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090A0C] text-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-10 h-10 border-2 border-[#F2B705] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-mono text-gray-300">Verifying administrator access...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#090A0C] text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-md bg-[#111318] rounded-2xl p-8 border border-white/10 shadow-2xl flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-xl bg-[#090A0C] border border-white/15 text-[#F2B705] flex items-center justify-center mb-6">
            <ShieldCheck className="w-7 h-7" />
          </div>

          <p className="font-mono text-xs text-[#F2B705] mb-2">Portfolio Console</p>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight mb-2">Admin Sign In</h1>
          <p className="text-sm text-gray-300 mb-8 leading-relaxed max-w-xs">
            Sign in with your verified Google account to manage projects, journal articles, images, and client inquiries.
          </p>

          {authError && (
            <div className="w-full bg-red-500/10 text-red-300 p-3.5 rounded-lg text-xs mb-6 flex items-start gap-2.5 border border-red-500/25 text-left">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-3.5 px-6 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-sm transition-colors flex items-center justify-center gap-3 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#111" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z" />
              <path fill="#111" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
              <path fill="#111" d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.4 0 12.8s.6 4.5 1.6 6.4l3.7-2.9z" />
              <path fill="#111" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16c1.9 3.8 5.8 7 10.4 7z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="mt-8 pt-6 border-t border-white/10 w-full flex items-center justify-between text-xs font-mono text-gray-400">
            <span>Persistent session</span>
            <Link href="/" className="text-gray-300 hover:text-[#F2B705] transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isAuthorized = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#090A0C] text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-md bg-[#111318] rounded-2xl p-8 border border-red-500/25 shadow-2xl flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center mb-5 border border-red-500/25">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h1 className="font-display text-xl font-bold text-red-400 mb-2">Access Restricted</h1>
          <p className="text-sm text-gray-300 mb-6 leading-relaxed">
            Signed in as {user.email}. Only the verified portfolio owner can access this console.
          </p>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-3 px-6 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 font-semibold text-xs transition-colors flex items-center justify-center gap-2 mb-4 border border-red-500/30 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out & Switch Account</span>
          </button>

          <Link href="/" className="text-xs font-mono text-gray-400 hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F4F4F6] font-sans selection:bg-[#F2B705]/30 pb-24 md:pb-16 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090A0C]/95 backdrop-blur-md px-4 sm:px-8 md:px-12 h-16 flex items-center">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display font-bold text-base sm:text-lg text-white tracking-tight whitespace-nowrap">
              Peter Damiano
            </span>
            <span aria-hidden="true" className="text-gray-600">·</span>
            <span className="font-mono text-xs text-[#F2B705] whitespace-nowrap">Admin Console</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111318] hover:bg-[#171A21] text-xs font-medium text-gray-200 border border-white/10 transition-colors whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#F2B705]" />
              <span className="hidden sm:inline">Live Portfolio</span>
              <ExternalLink className="w-3 h-3 text-gray-400 hidden sm:inline" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              className="p-2 rounded-lg bg-[#111318] hover:bg-red-500/15 text-gray-300 hover:text-red-400 transition-colors border border-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 md:px-12 pt-6 flex-1 w-full">
        {/* Desktop Navigation Segmented Bar */}
        <div className="hidden md:flex items-center justify-between border-b border-white/10 pb-4 mb-8 gap-4">
          <div className="flex items-center gap-1 bg-[#111318] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'overview' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'projects' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span className="tabular-nums">Systems ({activeProjectsSource.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('blogs')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'blogs' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="tabular-nums">Journal ({activeBlogsSource.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'messages' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="tabular-nums">
                Inquiries ({inquiries.length}
                {unreadMessagesCount > 0 ? ` · ${unreadMessagesCount} new` : ''})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'settings' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>

          <span className="text-xs font-mono text-gray-400">
            Firestore Live Sync · {ADMIN_EMAIL}
          </span>
        </div>

        {/* Confirm Seed Banner */}
        {confirmSeedMode && (
          <div className="mb-6 p-4 rounded-xl bg-[#14171F] border border-[#F2B705]/40 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-gray-200">
              Load default {confirmSeedMode === 'projects' ? '7 portfolio systems' : '3 journal articles'} into your live Firestore database?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmSeedMode(null)}
                className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-gray-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => executeSeedDefaults(confirmSeedMode)}
                className="px-4 py-2 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black text-xs font-bold cursor-pointer"
              >
                Confirm Load
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="studio-surface rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="font-mono text-xs text-[#F2B705] mb-1.5">Portfolio Command Center</p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mb-1.5">
                  Welcome back, Peter Damiano
                </h1>
                <p className="text-sm text-gray-400 leading-relaxed max-w-2xl">
                  Manage live systems, track real Firestore reader views, audit SEO readiness, and respond to inquiries.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => openBlogModal()}
                  className="px-5 py-3 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Write New Article</span>
                </button>
              </div>
            </div>

            {/* 4-Column KPI Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className="studio-surface studio-surface-hover p-5 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-mono">Production Systems</span>
                  <Layers className="w-4 h-4 text-[#F2B705]" />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {activeProjectsSource.length}
                </div>
                <span className="text-xs text-gray-400 group-hover:text-[#F2B705] mt-1 inline-flex items-center gap-1 transition-colors">
                  Manage list <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('blogs')}
                className="studio-surface studio-surface-hover p-5 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-mono">Total Reader Views</span>
                  <Users className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {totalBlogViews}
                </div>
                <span className="text-xs text-gray-400 mt-1 block tabular-nums">
                  Across {activeBlogsSource.length} articles
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className="studio-surface studio-surface-hover p-5 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-mono">Client Inquiries</span>
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {inquiries.length}
                </div>
                <span className="text-xs text-[#F2B705] font-medium mt-1 block tabular-nums">
                  {unreadMessagesCount} unread
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="studio-surface studio-surface-hover p-5 rounded-xl text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-xs font-mono">SEO & AI Index</span>
                  <Lock className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="font-display text-base sm:text-lg font-bold text-emerald-400">
                  llms.txt · JSON-LD Ready
                </div>
                <span className="text-xs text-gray-400 mt-1 block">Server ImgBB & Gemini active</span>
              </button>
            </div>

            {/* Real-Time Reader Analytics + Chart Switcher */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 studio-surface rounded-2xl p-6 sm:p-7 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-[#F2B705] font-mono text-xs mb-1">
                      <TrendingUp className="w-4 h-4" />
                      <span>Real Firestore Reader Analytics</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-white">Article Traffic & Views</h2>
                  </div>

                  {/* Interactive Chart Type Switcher */}
                  <div className="flex items-center gap-1 bg-[#090A0C] p-1 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setChartType('bar')}
                      className={`px-3 py-1.5 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
                        chartType === 'bar' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <BarChart2 className="w-3.5 h-3.5" /> Bar
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartType('area')}
                      className={`px-3 py-1.5 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
                        chartType === 'area' ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <AreaChartIcon className="w-3.5 h-3.5" /> Trend
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="bg-[#090A0C] p-3.5 rounded-xl border border-white/10">
                    <span className="font-mono text-gray-400 block">Total Views</span>
                    <span className="font-display text-xl font-bold text-white tabular-nums">{totalBlogViews}</span>
                  </div>
                  <div className="bg-[#090A0C] p-3.5 rounded-xl border border-white/10">
                    <span className="font-mono text-gray-400 block">Average / Article</span>
                    <span className="font-display text-xl font-bold text-white tabular-nums">{avgBlogViews}</span>
                  </div>
                  <div className="bg-[#090A0C] p-3.5 rounded-xl border border-white/10">
                    <span className="font-mono text-gray-400 block">Top Article</span>
                    <span className="font-semibold text-[#F2B705] line-clamp-1">
                      {topPerformingBlog ? topPerformingBlog.title : 'None'}
                    </span>
                  </div>
                </div>

                {/* Recharts Viewport */}
                <div className="w-full h-60 pt-2">
                  <ErrorBoundary fallbackTitle="Traffic Graph Notice">
                    <ResponsiveContainer width="100%" height="100%">
                      {chartType === 'bar' ? (
                        <BarChart data={trafficChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0f" />
                          <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tickLine={false} />
                          <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} allowDecimals={false} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#111318',
                              borderColor: 'rgba(255,255,255,0.15)',
                              borderRadius: '0.5rem',
                              color: '#fff',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="views" fill="#F2B705" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      ) : (
                        <AreaChart data={trafficChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="goldViews" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#F2B705" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#F2B705" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0f" />
                          <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tickLine={false} />
                          <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} allowDecimals={false} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#111318',
                              borderColor: 'rgba(255,255,255,0.15)',
                              borderRadius: '0.5rem',
                              color: '#fff',
                              fontSize: '12px',
                            }}
                          />
                          <Area type="monotone" dataKey="views" stroke="#F2B705" strokeWidth={2.5} fill="url(#goldViews)" />
                        </AreaChart>
                      )}
                    </ResponsiveContainer>
                  </ErrorBoundary>
                </div>

                {/* Article View Breakdown List */}
                <div className="space-y-2 pt-3 border-t border-white/10">
                  {activeBlogsSource.map((item, idx) => {
                    const views = item.views || 0;
                    const maxViews = Math.max(...activeBlogsSource.map((b) => b.views || 0), 1);
                    const pct = Math.round((views / maxViews) * 100);
                    return (
                      <div key={item.id || idx} className="py-2 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-gray-200 font-medium truncate">
                            <span className="font-mono text-gray-500 mr-2 tabular-nums">0{idx + 1}.</span>
                            {item.title}
                          </span>
                          <span className="font-mono text-[#F2B705] font-bold shrink-0 tabular-nums">
                            {views} views
                          </span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-[#F2B705] h-full rounded-full transition-all" style={{ width: `${Math.max(pct, 3)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SEO & AI Crawler Health Panel */}
              <div className="lg:col-span-4 studio-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center gap-2 text-[#38BDF8] font-mono text-xs mb-1">
                    <FileCheck2 className="w-4 h-4" />
                    <span>Search & AI Discovery</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white mb-4">SEO Readiness Audit</h2>

                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#090A0C] border border-white/10 flex items-center justify-between">
                      <span className="text-gray-300">Scrolfed Top Achievement</span>
                      <span className={seoAudit.scrolfedPresent ? 'text-emerald-400 font-mono font-bold' : 'text-amber-400 font-mono'}>
                        {seoAudit.scrolfedPresent ? 'Verified' : 'Missing'}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#090A0C] border border-white/10 flex items-center justify-between">
                      <span className="text-gray-300">Published Journal Posts</span>
                      <span className="text-white font-mono font-bold tabular-nums">{seoAudit.publishedCount}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#090A0C] border border-white/10 flex items-center justify-between">
                      <span className="text-gray-300">Posts Missing Excerpts</span>
                      <span className={`font-mono font-bold tabular-nums ${seoAudit.missingExcerpts === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {seoAudit.missingExcerpts}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#090A0C] border border-white/10 flex items-center justify-between">
                      <span className="text-gray-300">AI Crawler Context</span>
                      <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className="text-[#F2B705] hover:underline font-mono">
                        /llms.txt ↗
                      </a>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2">
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Robots policy allows Google, Bing, GPTBot, ClaudeBot, and PerplexityBot indexing for maximum visibility.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-gray-300 hover:text-white underline"
                    >
                      Inspect sitemap.xml
                    </a>
                    <span className="text-gray-600">·</span>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-gray-300 hover:text-white underline"
                    >
                      Inspect robots.txt
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SYSTEMS */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="studio-surface p-5 sm:p-7 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white tracking-tight">Portfolio Systems Manager</h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                  Add, edit, reorder, or upload screenshots via ImgBB.
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {projects.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmSeedMode('projects')}
                    disabled={isSaving}
                    className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs sm:text-sm flex items-center gap-2 border border-white/15 cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4 text-[#F2B705]" />
                    <span>Sync Initial 7</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openProjectModal()}
                  className="px-4 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search systems by title, tech, or tags..."
                  className="w-full bg-[#111318] border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F2B705]"
                />
                {projectSearch && (
                  <button type="button" onClick={() => setProjectSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/10 overflow-x-auto">
                {(['all', 'web', 'mobile', 'ai', 'hardware', 'other'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProjectCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors cursor-pointer ${
                      projectCategoryFilter === cat ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    {cat.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {displayProjectsList.map((item, index) => (
                <div key={item.id || index} className="studio-surface rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    {item.imageUrl && (
                      <div className="w-full h-40 rounded-xl overflow-hidden mb-4 relative border border-white/10 bg-[#090A0C]">
                        <Image src={item.imageUrl} alt={item.title} fill className="object-cover" unoptimized />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-gray-400 mb-3">
                      <span className="uppercase">{item.category} · Order #{item.order || index + 1}</span>
                      <span className={item.status === 'Live' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                        {item.status}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-xs font-mono text-[#38BDF8] mb-2">{item.subtitle}</p>
                    <p className="text-sm text-gray-300 leading-relaxed mb-4 line-clamp-3">{item.description}</p>
                    <p className="text-xs font-mono text-gray-500 mb-5">{item.tags.join(' · ')}</p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {projects.length > 1 && projectSearch === '' && projectCategoryFilter === 'all' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMoveProjectOrder(index, 'up')}
                            disabled={index === 0}
                            title="Move Up"
                            className="p-2 rounded-lg bg-[#090A0C] border border-white/10 text-gray-300 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveProjectOrder(index, 'down')}
                            disabled={index === displayProjectsList.length - 1}
                            title="Move Down"
                            className="p-2 rounded-lg bg-[#090A0C] border border-white/10 text-gray-300 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      {item.liveUrl && (
                        <a href={item.liveUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-[#F2B705] hover:underline flex items-center gap-1 ml-1">
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openProjectModal(item)}
                        className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/15 text-gray-200 border border-white/10 flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      {item.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 border border-white/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BLOG SECTION */}
        {activeTab === 'blogs' && (
          <div className="space-y-6">
            <div className="studio-surface p-5 sm:p-7 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white tracking-tight">Journal & SEO Articles</h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                  Write posts with Gemini AI human-voice editing, React 19 WYSIWYG formatting, and real Firestore views.
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {blogs.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmSeedMode('blogs')}
                    disabled={isSaving}
                    className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs sm:text-sm flex items-center gap-2 border border-white/15 cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4 text-[#F2B705]" />
                    <span>Load Sample Posts</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openBlogModal()}
                  className="px-4 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Write New Post</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={blogSearch}
                  onChange={(e) => setBlogSearch(e.target.value)}
                  placeholder="Search articles by title, category, or tags..."
                  className="w-full bg-[#111318] border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#F2B705]"
                />
                {blogSearch && (
                  <button type="button" onClick={() => setBlogSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/10">
                {(['all', 'published', 'drafts'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setBlogStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono capitalize cursor-pointer ${
                      blogStatusFilter === status ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayBlogsList.map((blog, index) => (
                <div key={blog.id || index} className="studio-surface rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    {blog.coverImage && (
                      <div className="w-full h-36 rounded-xl overflow-hidden mb-4 relative border border-white/10 bg-[#090A0C]">
                        <Image src={blog.coverImage} alt={blog.title} fill className="object-cover" unoptimized />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-gray-400 mb-3">
                      <span className="text-[#F2B705] truncate">{blog.category}</span>
                      <span className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {blog.views ?? 0}
                        </span>
                        <span>·</span>
                        <span className={blog.published ? 'text-emerald-400' : 'text-amber-400'}>
                          {blog.published ? 'Published' : 'Draft'}
                        </span>
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-white mb-2 line-clamp-2">{blog.title}</h3>
                    <p className="text-sm text-gray-300 leading-relaxed mb-4 line-clamp-3">{blog.excerpt}</p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleBlogPublished(blog)}
                      className="font-mono text-gray-400 hover:text-[#F2B705] transition-colors cursor-pointer"
                    >
                      {blog.published ? 'Move to Draft' : 'Publish Live'}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openBlogModal(blog)}
                        className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/15 text-gray-200 border border-white/10 flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      {blog.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(blog.id)}
                          aria-label={`Delete ${blog.title}`}
                          className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 border border-white/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: INQUIRIES */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div className="studio-surface p-5 sm:p-7 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white tracking-tight">Client Inquiries & Leads</h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                  Direct messages sent from your portfolio contact form.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-[#090A0C] p-1 rounded-lg border border-white/10">
                  {(['all', 'unread', 'read'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setInquiryFilter(f)}
                      className={`px-3 py-1.5 rounded text-xs font-mono capitalize cursor-pointer ${
                        inquiryFilter === f ? 'bg-[#F2B705] text-black font-bold' : 'text-gray-300 hover:text-white'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportInquiriesCSV}
                  className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-200 border border-white/10 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#F2B705]" /> Export CSV
                </button>
              </div>
            </div>

            {inquiries.length === 0 ? (
              <div className="studio-surface rounded-2xl p-14 text-center">
                <MessageSquare className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                <h3 className="font-display text-lg font-bold text-white mb-1">No Inquiries Yet</h3>
                <p className="text-sm text-gray-400 max-w-sm mx-auto">
                  Visitor messages submitted through your portfolio contact section will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className={`lg:col-span-5 space-y-3 ${mobileMessageViewOpen ? 'hidden lg:block' : 'block'}`}>
                  {filteredInquiries.map((inq) => {
                    const isSelected = selectedInquiry?.id === inq.id;
                    return (
                      <div
                        key={inq.id}
                        onClick={() => {
                          setSelectedInquiry(inq);
                          setMobileMessageViewOpen(true);
                        }}
                        className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#171A21] border-[#F2B705]'
                            : !inq.read
                            ? 'bg-[#111318] border-[#F2B705]/40'
                            : 'bg-[#111318] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="font-display font-bold text-sm text-white truncate">
                            {inq.name} {!inq.read && <span className="text-[#F2B705] font-mono text-[11px] ml-1">· Unread</span>}
                          </span>
                          <span className="text-xs font-mono text-gray-400 shrink-0">{formatDate(inq.createdAt)}</span>
                        </div>
                        {inq.service && <span className="text-xs font-mono text-[#38BDF8] block mb-1">{inq.service}</span>}
                        <p className="text-xs sm:text-sm text-gray-300 line-clamp-2">{inq.message}</p>
                      </div>
                    );
                  })}
                </div>

                <div className={`lg:col-span-7 ${!mobileMessageViewOpen ? 'hidden lg:block' : 'block'}`}>
                  {selectedInquiry ? (
                    <div className="studio-surface rounded-2xl p-6 sm:p-8 space-y-6 sticky top-24">
                      <button
                        type="button"
                        onClick={() => setMobileMessageViewOpen(false)}
                        className="lg:hidden flex items-center gap-1.5 text-xs font-mono text-[#F2B705]"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back to inbox
                      </button>

                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/10">
                        <div>
                          <h3 className="font-display text-xl font-bold text-white">{selectedInquiry.name}</h3>
                          <p className="text-xs font-mono text-gray-400 mt-1">
                            {selectedInquiry.service || 'General Inquiry'} · Received {formatDate(selectedInquiry.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleInquiryRead(selectedInquiry)}
                            className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/15 text-xs font-semibold text-gray-200 border border-white/10 cursor-pointer"
                          >
                            {selectedInquiry.read ? 'Mark Unread' : 'Mark Read'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(selectedInquiry.id)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 border border-white/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedInquiry.email && (
                          <div className="p-3.5 rounded-xl bg-[#090A0C] border border-white/10 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Mail className="w-4 h-4 text-[#F2B705] shrink-0" />
                              <span className="text-xs font-mono text-gray-200 truncate">{selectedInquiry.email}</span>
                            </div>
                            <button type="button" onClick={() => copyToClipboard(selectedInquiry.email!, 'email')} className="p-1.5 text-gray-400 hover:text-white cursor-pointer">
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        {selectedInquiry.phone && (
                          <div className="p-3.5 rounded-xl bg-[#090A0C] border border-white/10 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span className="text-xs font-mono text-emerald-400 truncate">{selectedInquiry.phone}</span>
                            </div>
                            <button type="button" onClick={() => copyToClipboard(selectedInquiry.phone!, 'phone')} className="p-1.5 text-gray-400 hover:text-white cursor-pointer">
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="p-5 rounded-xl bg-[#090A0C] border border-white/10 text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                        {selectedInquiry.message}
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {selectedInquiry.phone && (
                          <a
                            href={`https://wa.me/${selectedInquiry.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-5 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-xs sm:text-sm"
                          >
                            Reply on WhatsApp
                          </a>
                        )}
                        {selectedInquiry.email && (
                          <a
                            href={`mailto:${selectedInquiry.email}?subject=Re: Portfolio Inquiry`}
                            className="px-5 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs sm:text-sm flex items-center gap-2"
                          >
                            <Mail className="w-4 h-4" /> Reply via Email
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="studio-surface rounded-2xl p-14 text-center text-gray-400 text-sm">
                      Select an inquiry from the list to read or reply.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto">
            <div className="studio-surface rounded-2xl p-6 sm:p-10 space-y-6">
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <div>
                  <h2 className="font-display text-xl font-bold text-white tracking-tight">Portfolio Settings</h2>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1">
                    Updates sync live to your public portfolio homepage.
                  </p>
                </div>
                <Sliders className="w-5 h-5 text-[#F2B705]" />
              </div>

              <div className="p-4 rounded-xl bg-[#090A0C] border border-white/10 space-y-1.5 text-xs text-gray-300">
                <p className="font-semibold text-emerald-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Server-Side Security Active
                </p>
                <p>ImgBB uploads and Gemini AI keys are secured server-side via environment secrets.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-gray-300 mb-1.5">Display Phone</label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-[#F2B705]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-gray-300 mb-1.5">WhatsApp Digits</label>
                    <input
                      type="text"
                      value={settings.whatsapp}
                      onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                      className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-[#F2B705]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Contact Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-[#F2B705]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Availability Status Line</label>
                  <input
                    type="text"
                    value={settings.availabilityStatus}
                    onChange={(e) => setSettings({ ...settings, availabilityStatus: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                  />
                </div>

                <div className="pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono text-gray-300">Top Announcement Strip</label>
                    <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.announcementActive}
                        onChange={(e) => setSettings({ ...settings, announcementActive: e.target.checked })}
                        className="accent-[#F2B705] w-4 h-4 cursor-pointer"
                      />
                      <span>Display on Homepage</span>
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={settings.announcementText}
                    onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg p-3.5 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-sm transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090A0C]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex items-center justify-around">
        {[
          { id: 'overview', label: 'Overview', icon: Layers },
          { id: 'projects', label: 'Systems', icon: Cpu },
          { id: 'blogs', label: 'Journal', icon: BookOpen },
          { id: 'messages', label: 'Inbox', icon: MessageSquare },
          { id: 'settings', label: 'Settings', icon: Sliders },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id as any);
                if (item.id === 'messages') setMobileMessageViewOpen(false);
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 cursor-pointer ${
                active ? 'text-[#F2B705] font-bold' : 'text-gray-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* PROJECT ADD/EDIT MODAL */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#111318] border border-white/15 rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">
                {editingProject ? 'Edit Portfolio System' : 'Add Portfolio System'}
              </h3>
              <button type="button" onClick={() => setIsProjectModalOpen(false)} className="p-1.5 text-gray-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Project Title *</label>
                <input
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Subtitle</label>
                <input
                  type="text"
                  value={projectForm.subtitle}
                  onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                  className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-2.5 text-sm text-[#38BDF8] focus:outline-none focus:border-[#F2B705]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Category</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value as any })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                  >
                    <option value="web">Web</option>
                    <option value="mobile">Mobile</option>
                    <option value="ai">AI</option>
                    <option value="hardware">Hardware</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as any })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                  >
                    <option value="Live">Live</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Beta">Beta</option>
                    <option value="Restricted">Restricted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Screenshot (ImgBB Upload)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={projectForm.imageUrl || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, imageUrl: e.target.value })}
                    className="flex-1 bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
                    placeholder="https://i.ibb.co/..."
                  />
                  <label className="px-4 py-2 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setIsUploadingImage(true);
                        try {
                          const url = await uploadToImgBB(file);
                          setProjectForm({ ...projectForm, imageUrl: url });
                          showToast('Image uploaded via ImgBB.');
                        } catch (err: any) {
                          showToast(err.message || 'Upload failed.', 'error');
                        } finally {
                          setIsUploadingImage(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="w-full bg-[#090A0C] border border-white/15 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Live URL</label>
                  <input
                    type="url"
                    value={projectForm.liveUrl || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">GitHub URL</label>
                  <input
                    type="url"
                    value={projectForm.githubUrl || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Tags</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {POPULAR_TAGS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleAddTag(t)}
                      className={`text-xs px-2.5 py-1 rounded border cursor-pointer ${
                        projectForm.tags.includes(t) ? 'bg-[#F2B705]/20 text-[#F2B705] border-[#F2B705]/40' : 'bg-[#090A0C] text-gray-300 border-white/10'
                      }`}
                    >
                      + {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add tag..."
                    className="flex-1 bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                  />
                  <button type="button" onClick={() => handleAddTag()} className="px-4 py-2 rounded-lg bg-white/10 text-xs font-semibold text-white">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {projectForm.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-xs text-gray-200">
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(tag)} className="text-gray-400 hover:text-red-400 font-bold cursor-pointer">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setIsProjectModalOpen(false)} className="px-5 py-2.5 rounded-lg bg-white/5 text-gray-300 text-xs font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="px-6 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs cursor-pointer">
                  {isSaving ? 'Saving...' : 'Save System'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BLOG ADD/EDIT MODAL WITH MULTI-MODE GEMINI AI & REACT 19 WYSIWYG */}
      {isBlogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#111318] border border-white/15 rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">
                {editingBlog ? 'Edit Journal Article' : 'Write New Article'}
              </h3>
              <button type="button" onClick={() => setIsBlogModalOpen(false)} className="p-1.5 text-gray-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-4">
              {/* Gemini AI Multi-Action Toolbar */}
              <div className="p-4 rounded-xl bg-[#090A0C] border border-[#F2B705]/30 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-[#F2B705]" />
                    Gemini AI Human-Voice Editor (3.5 Flash Lite)
                  </span>
                  {isAiLoading && <span className="font-mono text-xs text-[#F2B705]">Running AI...</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'polish', label: 'Full Polish & Rewrite' },
                      { id: 'seo_title', label: 'Suggest SEO Title' },
                      { id: 'summary', label: 'Generate Summary' },
                      { id: 'fix_errors', label: 'Fix Grammar Only' },
                    ] as const
                  ).map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      disabled={isAiLoading !== null}
                      onClick={() => handleGeminiAiAssist(action.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        action.id === 'polish'
                          ? 'bg-[#F2B705] hover:bg-[#eab308] text-black font-bold'
                          : 'bg-white/10 hover:bg-white/15 text-gray-200 border border-white/10'
                      }`}
                    >
                      {isAiLoading === action.id ? 'Working...' : action.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Article Title *</label>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white font-semibold focus:outline-none focus:border-[#F2B705]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Unique URL Slug</label>
                  <input
                    type="text"
                    required
                    value={blogForm.slug}
                    onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3.5 py-2.5 text-xs text-[#38BDF8] font-mono focus:outline-none focus:border-[#F2B705]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Category</label>
                  <input
                    type="text"
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F2B705]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Cover Image (ImgBB Upload)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={blogForm.coverImage || ''}
                    onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                    className="flex-1 bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
                    placeholder="https://i.ibb.co/..."
                  />
                  <label className="px-4 py-2 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setIsUploadingImage(true);
                        try {
                          const url = await uploadToImgBB(file);
                          setBlogForm({ ...blogForm, coverImage: url });
                          showToast('Cover image uploaded.');
                        } catch (err: any) {
                          showToast(err.message || 'Upload failed.', 'error');
                        } finally {
                          setIsUploadingImage(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Read Time</label>
                  <input
                    type="text"
                    value={blogForm.readTime}
                    onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-300 mb-1.5">Views (Firestore)</label>
                  <input
                    type="number"
                    min="0"
                    value={blogForm.views ?? 0}
                    onChange={(e) => setBlogForm({ ...blogForm, views: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full bg-[#090A0C] border border-white/15 rounded-lg px-3.5 py-2 text-xs text-[#F2B705] font-mono tabular-nums"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blogForm.published}
                      onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })}
                      className="accent-[#F2B705] w-4 h-4 cursor-pointer"
                    />
                    <span>Publish Live</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">SEO Excerpt *</label>
                <textarea
                  rows={2}
                  required
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full bg-[#090A0C] border border-white/15 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-[#F2B705]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Full Article Content *</label>
                <ErrorBoundary fallbackTitle="Editor Notice">
                  <RichWYSIWYGEditor
                    value={blogForm.content}
                    onChange={(content) => setBlogForm({ ...blogForm, content })}
                    placeholder="Write or paste formatted text..."
                    minHeight="250px"
                  />
                </ErrorBoundary>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1.5">Tags</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {POPULAR_TAGS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        if (!blogForm.tags.includes(t)) {
                          setBlogForm({ ...blogForm, tags: [...blogForm.tags, t] });
                        }
                      }}
                      className="text-xs px-2.5 py-1 rounded bg-[#090A0C] text-gray-300 border border-white/10 cursor-pointer"
                    >
                      + {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={blogTagInput}
                    onChange={(e) => setBlogTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (blogTagInput.trim() && !blogForm.tags.includes(blogTagInput.trim())) {
                          setBlogForm({ ...blogForm, tags: [...blogForm.tags, blogTagInput.trim()] });
                          setBlogTagInput('');
                        }
                      }
                    }}
                    placeholder="Custom tag..."
                    className="flex-1 bg-[#090A0C] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (blogTagInput.trim() && !blogForm.tags.includes(blogTagInput.trim())) {
                        setBlogForm({ ...blogForm, tags: [...blogForm.tags, blogTagInput.trim()] });
                        setBlogTagInput('');
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-white/10 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {blogForm.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-xs text-gray-200">
                      {tag}
                      <button type="button" onClick={() => handleRemoveBlogTag(tag)} className="text-gray-400 hover:text-red-400 font-bold cursor-pointer">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setIsBlogModalOpen(false)} className="px-5 py-2.5 rounded-lg bg-white/5 text-gray-300 text-xs font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="px-6 py-2.5 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-bold text-xs cursor-pointer">
                  {isSaving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-20 md:bottom-8 right-6 z-50 px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-medium border ${
            toastType === 'error'
              ? 'bg-[#171112] border-red-500/40 text-red-200'
              : 'bg-[#111318] border-[#F2B705]/40 text-white'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${toastType === 'error' ? 'text-red-400' : 'text-[#F2B705]'}`} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
