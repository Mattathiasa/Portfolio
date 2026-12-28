// ── Project media ──────────────────────────────────────────────────────────────

export type ImageDevice = 'desktop' | 'mobile' | 'app';
export type ImageFit = 'cover' | 'contain';

export interface ProjectImage {
  url: string;
  device: ImageDevice;   // how the image is framed/displayed
  aspect: string;        // 'auto' | '16/9' | '9/16' | '1/1' | '4/3' | '3/4' | custom 'W/H'
  fit: ImageFit;         // object-fit when shown
}

// Sensible defaults applied when a device is chosen.
export const DEVICE_DEFAULTS: Record<ImageDevice, { aspect: string; fit: ImageFit }> = {
  desktop: { aspect: '16/9', fit: 'cover' },
  mobile:  { aspect: '9/16', fit: 'contain' },
  app:     { aspect: '9/16', fit: 'contain' },
};

export const ASPECT_PRESETS = ['auto', '16/9', '4/3', '1/1', '3/4', '9/16'] as const;

// Normalize any project (old or new) into a rich ProjectImage[] gallery.
export function toProjectMedia(
  p: { media?: ProjectImage[]; images?: string[]; image?: string },
): ProjectImage[] {
  if (p.media && p.media.length) {
    // Backfill any missing fields so callers can rely on them.
    return p.media.map(m => ({
      url: m.url,
      device: m.device ?? 'desktop',
      aspect: m.aspect ?? 'auto',
      fit: m.fit ?? 'cover',
    }));
  }
  const urls = p.images && p.images.length ? p.images : p.image ? [p.image] : [];
  return urls.map(url => ({ url, device: 'desktop' as ImageDevice, aspect: 'auto', fit: 'cover' as ImageFit }));
}

// Everything the /games pages show beyond the regular project fields. Links left
// empty simply don't get a button.
export interface GameInfo {
  show: boolean;          // listed on /games?
  about: string;          // what the game is, written for players
  howToPlay: string[];    // one step per entry
  players: string;        // e.g. "2 to 6 players"
  platform: string;       // e.g. "Browser", "Android"
  playUrl: string;        // empty = the project's live demo link
  landingUrl: string;
  downloadUrl: string;
  downloadNote: string;   // e.g. "Android APK", or how to install from the browser
  offline: boolean;       // broken or down for now: hides the play button
}

export interface Project {
  id?: string;
  title: string;
  description: string;
  longDescription: string;
  image: string;          // cover image (kept = media[0].url for backward compatibility)
  images?: string[];      // legacy gallery (kept = media.map(url) for backward compatibility)
  media?: ProjectImage[]; // rich gallery: per-image device / aspect / fit
  visible?: boolean;      // shown on the public site? (undefined = visible)
  tags: string[];
  techStack: string[];
  challenges: string;
  category: string[];
  status?: string;        // lifecycle status shown as a badge on the card (e.g. 'Live', 'In Development')
  featured?: boolean;     // pinned as the hero project at the top of the projects page
  rating?: number;        // 1-5 star rating shown on the card (undefined = treated as 5)
  github: string;
  demo: string;
  demoNote?: string;      // e.g. "Guest demo: demo@example.com / demo123" or "demo on request"
  order: number;
  game?: GameInfo;        // player-facing details for the /games pages (undefined = src/data/games.ts defaults)
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Skill {
  id?: string;
  name: string;
  level: number;
  order: number;
}

export interface AboutStat {
  number: string;
  label: string;
}

export interface PortfolioContent {
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  currentlyWorking?: string;
  siteInitials?: string;
  aboutHeading?: string;
  aboutSubtitle?: string;
  aboutBody1?: string;
  aboutBody2?: string;
  aboutImage?: string;
  aboutStats?: AboutStat[];
  aboutCta?: string;
  skillsHeading?: string;
  skillsSubtitle?: string;
  blogHeading?: string;
  blogSubtitle?: string;
  blogViewAllText?: string;
  contactHeading?: string;
  contactSubtitle?: string;
  footerBio?: string;
  cvUrl?: string;

  // ── Site copy (redesign) — all additive keys on content/main ──────────────
  // Navigation / brand
  brandLabel?: string;
  navWork?: string;
  navGames?: string;
  navAbout?: string;
  navExperience?: string;
  navStack?: string;
  navContact?: string;
  navResume?: string;
  navEstimate?: string;
  navHire?: string;
  // Hero
  heroHeadline?: string;
  heroCtaPrimary?: string;
  heroCtaSecondary?: string;
  heroTimezone?: string;
  // Selected work
  workHeading?: string;
  workHardPartLabel?: string;
  workLiveLabel?: string;
  workSourceLabel?: string;
  workMoreText?: string;
  // Section indices / experience
  aboutIndexLabel?: string;
  experienceHeading?: string;
  experienceIndexLabel?: string;
  educationBadge?: string;
  skillsIndexLabel?: string;
  // Beyond Code (off-the-clock skills)
  beyondHeading?: string;
  beyondSubtitle?: string;
  beyondIndexLabel?: string;
  // Contact & form
  contactIndexLabel?: string;
  // Games pages
  gamesHeading?: string;
  gamesSubtitle?: string;
  gamesRatingLabel?: string;
  // Estimate page
  estimateHeading?: string;
  estimateSubtitle?: string;
  estimateDisclaimer?: string;
  estimateCta?: string;
  contactEstimateLink?: string;
  formHeading?: string;
  formIntro?: string;
  formName?: string;
  formEmail?: string;
  formSubject?: string;
  formMessage?: string;
  formSubmit?: string;
  formSuccess?: string;
  formError?: string;
  elsewhereLabel?: string;
  directLabel?: string;
  footerCredit?: string;
  // AI chat
  chatTitle?: string;
  chatSubtitle?: string;
  chatWelcome?: string;
  chatPlaceholder?: string;
  chatCta?: string;
  chatSuggestions?: string[];
  chatSystemPrompt?: string;
}

// ── About highlights ──────────────────────────────────────────────────────────

export interface AboutHighlight {
  id: string;
  icon: string;
  title: string;
  description: string;
}

// ── Beyond Code (off-the-clock skills) ───────────────────────────────────────

export interface BeyondSkill {
  id: string;
  name: string;
  icon: string;      // lucide icon name from the BeyondCode allow-list
  rating: number;    // 1-5, half steps allowed
  note: string;      // one-line description
  years?: string;    // e.g. '6 yrs'
  link?: string;     // optional related project / video
  order: number;
}

// ── Testimonials ─────────────────────────────────────────────────────────────

export interface Testimonial {
  id?: string;
  quote: string;
  author: string;
  role: string;
  company?: string;
  avatarUrl?: string;
  order: number;
}

// ── Certifications ────────────────────────────────────────────────────────────

export interface Certification {
  id?: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
  icon?: string;
  order: number;
}

// ── Contact ───────────────────────────────────────────────────────────────────

export interface ContactData {
  email: string;
  phone: string;
  location: string;
  locationUrl: string;
  github: string;
  linkedin: string;
  instagram: string;
  availabilityText: string;
}

// ── Blog ──────────────────────────────────────────────────────────────────────

export interface BlogPost {
  id?: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string;
  readTime: string;
  link: string;
  order: number;
}

// ── Develop / project notes (admin-only) ─────────────────────────────────────

export const LIFECYCLE_STAGES = [
  'Idea', 'Planning', 'Design', 'Development', 'Testing', 'Deployment', 'Live', 'Maintenance', 'On Hold',
] as const;
export type LifecycleStage = typeof LIFECYCLE_STAGES[number];

export interface DevItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ProjectDev {
  stage: string;
  aiPrompts: DevItem[];   // AI prompts to run later
  features: DevItem[];    // comments / additional feature ideas
  todos: DevItem[];       // what to do next
  notes: string;          // freeform scratchpad
}

export const emptyProjectDev = (): ProjectDev => ({
  stage: 'Not set',
  aiPrompts: [],
  features: [],
  todos: [],
  notes: '',
});

// ── CV ────────────────────────────────────────────────────────────────────────

export interface CVHeader {
  name: string;
  role: string;
  tagline1: string;
  tagline2: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  github: string;
}

export interface CVSkill {
  label: string;
  value: string;
}

export interface CVExperience {
  id: string;
  title: string;
  badge: string;
  org: string;
  date: string;
  bullets: string[];
}

export interface CVProject {
  id: string;
  name: string;
  liveUrl: string;
  githubUrl: string;
  tech: string;
  bullets: string[];
}

export interface CVEducation {
  id: string;
  degree: string;
  school: string;
  date: string;
  gpa: string;
}

export interface CVLanguage {
  name: string;
  level: string;
}

export interface CVData {
  header: CVHeader;
  summary: string;
  skills: CVSkill[];
  experience: CVExperience[];
  projects: CVProject[];
  education: CVEducation[];
  languages: CVLanguage[];
}

// ── Scheduler ─────────────────────────────────────────────────────────────────

export type SchedulerItemType = 'meeting' | 'deadline' | 'todo' | 'project';
export type SchedulerPriority = 'high' | 'medium' | 'low';
export type SchedulerStatus = 'backlog' | 'scheduled' | 'in_progress' | 'review' | 'completed';
export type SchedulerRecurring = 'none' | 'daily' | 'weekly' | 'monthly';
export type SchedulerSortBy = 'priority' | 'date' | 'title' | 'created';

export interface SchedulerSubtask {
  id: string;
  text: string;
  done: boolean;
}

export interface SchedulerItem {
  id: string;
  title: string;
  type: SchedulerItemType;
  priority: SchedulerPriority;
  status?: SchedulerStatus;
  /** ISO date string 'YYYY-MM-DD' — undefined means unscheduled (in backlog) */
  date?: string;
  /** 'HH:mm' optional time e.g. '09:00' */
  time?: string;
  /** Duration string e.g. '30m', '1h' */
  duration?: string;
  /** Estimated time in minutes */
  estMinutes?: number;
  /** Actual logged dev time in minutes */
  actualMinutes?: number;
  /** Optional linked project ID */
  projectId?: string;
  /** GitHub / PR / Zoom / Figma link */
  link?: string;
  /** Custom tags e.g. ['frontend', 'bug'] */
  tags?: string[];
  /** Recurring rule */
  recurring?: SchedulerRecurring;
  /** Freeform notes / agenda */
  notes?: string;
  /** Subtasks / checklist */
  subtasks?: SchedulerSubtask[];
  /** When the task was completed */
  completedAt?: string;
  /** Task ID this item is blocked by */
  blockedBy?: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
