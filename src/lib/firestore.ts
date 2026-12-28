import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  setDoc, getDoc, orderBy, query, serverTimestamp, writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';
import { toExternalUrl } from './utils';
import type { PricingConfig } from '@/data/pricing';
import type { Project, Skill, PortfolioContent, CVData, AboutHighlight, BeyondSkill, ContactData, BlogPost, ProjectDev, SchedulerItem, Testimonial, Certification } from '@/types/portfolio';

// ── Projects ────────────────────────────────────────────────────────────────

export async function getProjects(): Promise<Project[]> {
  const q = query(collection(db, 'projects'), orderBy('order'));
  const snap = await getDocs(q);
  return snap.docs.map(d => {
    const p = { id: d.id, ...d.data() } as Project;
    return {
      ...p,
      demo: toExternalUrl(p.demo),
      github: toExternalUrl(p.github),
      ...(p.game && {
        game: {
          ...p.game,
          playUrl: toExternalUrl(p.game.playUrl),
          landingUrl: toExternalUrl(p.game.landingUrl),
          downloadUrl: toExternalUrl(p.game.downloadUrl),
        },
      }),
    };
  });
}

export async function addProject(project: Omit<Project, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'projects'), {
    ...project,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProject(id: string, data: Partial<Project>): Promise<void> {
  // Firestore rejects `undefined` values — strip them so optional fields
  // (e.g. status/featured) can be cleared from the admin form.
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  await updateDoc(doc(db, 'projects', id), { ...clean, updatedAt: serverTimestamp() });
}

export async function deleteProject(id: string): Promise<void> {
  await deleteDoc(doc(db, 'projects', id));
}

// ── Skills ───────────────────────────────────────────────────────────────────

export async function getSkills(): Promise<Skill[]> {
  const q = query(collection(db, 'skills'), orderBy('order'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Skill));
}

export async function addSkill(skill: Omit<Skill, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'skills'), skill);
  return ref.id;
}

export async function updateSkill(id: string, data: Partial<Skill>): Promise<void> {
  await updateDoc(doc(db, 'skills', id), data);
}

export async function deleteSkill(id: string): Promise<void> {
  await deleteDoc(doc(db, 'skills', id));
}

// ── Tools ─────────────────────────────────────────────────────────────────────

export async function getTools(): Promise<string[]> {
  const snap = await getDoc(doc(db, 'content', 'tools'));
  if (snap.exists()) return (snap.data().items as string[]) ?? [];
  return [];
}

export async function setTools(tools: string[]): Promise<void> {
  await setDoc(doc(db, 'content', 'tools'), { items: tools });
}

// ── Portfolio content (hero / about) ─────────────────────────────────────────

export async function getContent(): Promise<PortfolioContent | null> {
  const snap = await getDoc(doc(db, 'content', 'main'));
  if (snap.exists()) return snap.data() as PortfolioContent;
  return null;
}

export async function saveContent(data: Partial<PortfolioContent>): Promise<void> {
  await setDoc(doc(db, 'content', 'main'), data, { merge: true });
}

// ── About highlights ──────────────────────────────────────────────────────────

export async function getHighlights(): Promise<AboutHighlight[] | null> {
  const snap = await getDoc(doc(db, 'content', 'highlights'));
  if (snap.exists()) return snap.data().items as AboutHighlight[];
  return null;
}

export async function saveHighlights(items: AboutHighlight[]): Promise<void> {
  await setDoc(doc(db, 'content', 'highlights'), { items });
}

// ── Pricing config (Admin -> Pricing, consumed by /estimate) ─────────────────

export async function getPricing(): Promise<PricingConfig | null> {
  const snap = await getDoc(doc(db, 'content', 'pricing'));
  if (snap.exists()) return snap.data() as PricingConfig;
  return null;
}

export async function savePricing(cfg: PricingConfig): Promise<void> {
  await setDoc(doc(db, 'content', 'pricing'), cfg);
}

// ── Beyond Code (off-the-clock skills) ───────────────────────────────────────

export async function getBeyondSkills(): Promise<BeyondSkill[] | null> {
  const snap = await getDoc(doc(db, 'content', 'beyond'));
  if (snap.exists()) return snap.data().items as BeyondSkill[];
  return null;
}

export async function saveBeyondSkills(items: BeyondSkill[]): Promise<void> {
  await setDoc(doc(db, 'content', 'beyond'), { items });
}

// ── Contact ───────────────────────────────────────────────────────────────────

export async function getContactData(): Promise<ContactData | null> {
  const snap = await getDoc(doc(db, 'content', 'contact'));
  if (snap.exists()) {
    const c = snap.data() as ContactData;
    return {
      ...c,
      github: toExternalUrl(c.github),
      linkedin: toExternalUrl(c.linkedin),
      instagram: toExternalUrl(c.instagram),
      locationUrl: toExternalUrl(c.locationUrl),
    };
  }
  return null;
}

export async function saveContactData(data: ContactData): Promise<void> {
  await setDoc(doc(db, 'content', 'contact'), data);
}

// ── Blog posts ────────────────────────────────────────────────────────────────

export async function getBlogPosts(): Promise<BlogPost[]> {
  const q = query(collection(db, 'blog'), orderBy('order'));
  const snap = await getDocs(q);
  return snap.docs.map(d => {
    const post = { id: d.id, ...d.data() } as BlogPost;
    return { ...post, link: toExternalUrl(post.link) };
  });
}

export async function addBlogPost(post: Omit<BlogPost, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'blog'), { ...post, createdAt: serverTimestamp() });
  return ref.id;
}

export async function updateBlogPost(id: string, data: Partial<BlogPost>): Promise<void> {
  await updateDoc(doc(db, 'blog', id), data);
}

export async function deleteBlogPost(id: string): Promise<void> {
  await deleteDoc(doc(db, 'blog', id));
}

// ── Develop / project dev notes (admin-only) ─────────────────────────────────
// Stored as a single doc mapping projectId → ProjectDev.

export async function getDevelopData(): Promise<Record<string, ProjectDev>> {
  const snap = await getDoc(doc(db, 'content', 'develop'));
  if (snap.exists()) return (snap.data().items as Record<string, ProjectDev>) ?? {};
  return {};
}

export async function saveDevelopData(items: Record<string, ProjectDev>): Promise<void> {
  await setDoc(doc(db, 'content', 'develop'), { items });
}

// ── CV ────────────────────────────────────────────────────────────────────────

export async function getCV(): Promise<CVData | null> {
  const snap = await getDoc(doc(db, 'content', 'cv'));
  if (snap.exists()) {
    const cv = snap.data() as CVData;
    return {
      ...cv,
      header: cv.header && {
        ...cv.header,
        linkedin: toExternalUrl(cv.header.linkedin),
        portfolio: toExternalUrl(cv.header.portfolio),
        github: toExternalUrl(cv.header.github),
      },
      projects: cv.projects?.map(p => ({
        ...p,
        liveUrl: toExternalUrl(p.liveUrl),
        githubUrl: toExternalUrl(p.githubUrl),
      })),
    };
  }
  return null;
}

export async function saveCV(data: CVData): Promise<void> {
  await setDoc(doc(db, 'content', 'cv'), data);
}

// ── Testimonials ─────────────────────────────────────────────────────────────

export async function getTestimonials(): Promise<Testimonial[]> {
  const snap = await getDoc(doc(db, 'content', 'testimonials'));
  if (snap.exists()) return (snap.data().items as Testimonial[]) ?? [];
  return [];
}

export async function saveTestimonials(items: Testimonial[]): Promise<void> {
  await setDoc(doc(db, 'content', 'testimonials'), { items });
}

// ── Certifications ────────────────────────────────────────────────────────────

export async function getCertifications(): Promise<Certification[]> {
  const snap = await getDoc(doc(db, 'content', 'certifications'));
  if (snap.exists()) {
    const items = (snap.data().items as Certification[]) ?? [];
    return items.map(c => ({ ...c, url: toExternalUrl(c.url) }));
  }
  return [];
}

export async function saveCertifications(items: Certification[]): Promise<void> {
  await setDoc(doc(db, 'content', 'certifications'), { items });
}

// ── File uploads ──────────────────────────────────────────────────────────────

export async function uploadProjectImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop();
  const storageRef = ref(storage, `projects/${Date.now()}.${ext}`);
  const snap = await uploadBytes(storageRef, file);
  return getDownloadURL(snap.ref);
}

export async function uploadCV(file: File): Promise<string> {
  const ext = file.name.split('.').pop();
  const storageRef = ref(storage, `cv/resume.${ext}`);
  const snap = await uploadBytes(storageRef, file);
  return getDownloadURL(snap.ref);
}

// ── Seed helpers (run once from admin) ───────────────────────────────────────

export async function seedSkills(skills: Omit<Skill, 'id'>[]): Promise<void> {
  await Promise.all(
    skills.map((s, i) => addDoc(collection(db, 'skills'), { ...s, order: i }))
  );
}

export async function seedTools(tools: string[]): Promise<void> {
  await setTools(tools);
}

// ── Batch project order update ─────────────────────────────────────────────────

export async function updateProjectsOrder(ordered: { id: string; order: number }[]): Promise<void> {
  const batch = writeBatch(db);
  ordered.forEach(({ id, order }) => {
    batch.update(doc(db, 'projects', id), { order, updatedAt: serverTimestamp() });
  });
  await batch.commit();
}

// ── Batch ranking write (Admin → Rank projects) ───────────────────────────────
// Writes `order` and `rating` together on purpose: the ranked order is the only
// source of truth, so the manual-order view, the top-rated view and the
// homepage's top-4 slice can never drift apart.

export async function saveProjectRanking(
  ordered: { id: string; order: number; rating: number }[],
): Promise<void> {
  const batch = writeBatch(db);
  ordered.forEach(({ id, order, rating }) => {
    batch.update(doc(db, 'projects', id), { order, rating, updatedAt: serverTimestamp() });
  });
  await batch.commit();
}

// ── Vault comments mirror (written by scripts/sync-to-vault.mjs) ────────────
// content/vault-comments.meta = { items: { folder: { mirror, updatedAt } }, catalog: [{folder, doc}], syncedAt }

export interface VaultCommentsFile {
  mirror?: string;   // current text (may contain unsynced admin edits)
  disk?: string;     // text as last written to the real comments.md
  updatedAt?: string;
}
export interface VaultCommentsMeta {
  items: Record<string, VaultCommentsFile>;
  catalog: { folder: string; doc: string }[];
  syncedAt?: string;
}

export async function getVaultComments(): Promise<VaultCommentsMeta> {
  const snap = await getDoc(doc(db, 'content', 'vault-comments.meta'));
  if (!snap.exists()) return { items: {}, catalog: [] };
  const d = snap.data() as VaultCommentsMeta;
  return { items: d.items ?? {}, catalog: d.catalog ?? [], syncedAt: d.syncedAt };
}

export async function saveVaultComments(items: Record<string, VaultCommentsFile>): Promise<void> {
  // Do NOT touch syncedAt here — only scripts/sync-to-vault.mjs owns it.
  // Pending-edit detection compares a folder's updatedAt against syncedAt.
  await setDoc(doc(db, 'content', 'vault-comments.meta'), { items }, { merge: true });
}

// ── Scheduler ─────────────────────────────────────────────────────────────────

export async function getSchedulerItems(): Promise<SchedulerItem[]> {
  const q = query(collection(db, 'scheduler'), orderBy('createdAt'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as SchedulerItem));
}

export async function addSchedulerItem(item: Omit<SchedulerItem, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'scheduler'), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateSchedulerItem(id: string, data: Partial<SchedulerItem>): Promise<void> {
  await updateDoc(doc(db, 'scheduler', id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteSchedulerItem(id: string): Promise<void> {
  await deleteDoc(doc(db, 'scheduler', id));
}
