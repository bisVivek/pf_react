// ─── Section Registry ────────────────────────────────────────────
// Single source of truth for all navigable sections in the portfolio.
//
// Every part of the app that needs to know about sections
// (intent router, chat widget, system prompt) imports from here.
// Element ids match the six chapters in src/three/journey.js.
//
// Fields:
//   - id:        Unique action identifier (used in intent router & chat widget)
//   - label:     Human-readable section name (used in system prompt context)
//   - elementId: DOM element ID to scroll to (must match the component's id prop)
//   - synonyms:  Words/phrases users might say to refer to this section.
//                Both Indonesian and English. Used for fuzzy intent matching.

export const SECTION_REGISTRY = [
  {
    id: 'scroll_to_hero',
    label: '01 The beginning / Home',
    elementId: null, // special case: scrolls to top (0)
    synonyms: [
      'home', 'atas', 'awal', 'landing', 'top', 'beginning', 'start',
      'ke atas', 'scroll atas', 'halaman utama', 'beranda',
      'paling atas', 'back to top', 'go up',
    ],
  },
  {
    id: 'scroll_to_about',
    label: '02 The journey / About',
    elementId: 'journey-section',
    synonyms: [
      'about', 'tentang', 'profil', 'profile', 'bio', 'biography', 'journey', 'story',
      'siapa', 'who', 'diri', 'perkenalan', 'introduce', 'yourself',
      'who am i', 'who is', 'ceritakan tentang', 'kamu siapa',
      'background', 'latar belakang',
    ],
  },
  {
    id: 'scroll_to_experience',
    label: '03 The experience / Career trail',
    elementId: 'experience-section',
    synonyms: [
      'experience', 'pengalaman', 'karir', 'career', 'kerja', 'work history',
      'organisasi', 'riwayat', 'pekerjaan', 'education', 'trail', 'timeline',
      'magang', 'internship', 'riwayat kerja', 'riwayat karir', 'professional',
    ],
  },
  {
    id: 'scroll_to_projects',
    label: '04 Selected work / Projects',
    elementId: 'project-section',
    synonyms: [
      'project', 'projek', 'proyek', 'portfolio', 'karya', 'work', 'selected work',
      'apps', 'list project', 'daftar project', 'semua project', 'all project',
      'show project', 'lihat project', 'apa aja project',
    ],
  },
  {
    id: 'scroll_to_tech',
    label: '05 My toolkit / Skills and tech stack',
    elementId: 'toolkit-section',
    synonyms: [
      'tech stack', 'teknologi', 'technology', 'tools', 'toolkit',
      'framework', 'bahasa pemrograman', 'programming language',
      'pakai apa', 'pake apa', 'tech', 'stack', 'skill', 'skills',
      'capabilities', 'kemampuan', 'keahlian', 'expertise',
      'skill teknis', 'technical skill',
    ],
  },
  {
    id: 'scroll_to_contact',
    label: '06 The destination / Contact',
    elementId: 'contact-section',
    synonyms: [
      'kontak', 'contact', 'hubungi', 'email', 'hire', 'destination',
      'reach out', 'linkedin', 'footer',
      'how to contact', 'cara hubungi', 'cara kontak',
      'sosial media', 'social media', 'connect',
      'rekrut', 'recruit', 'hire me',
    ],
  },
];

// ─── Derived Lookups (auto-generated from registry) ──────────────

/** Map from action ID to DOM element ID. */
export const ACTION_TO_ELEMENT = Object.fromEntries(
  SECTION_REGISTRY
    .filter(s => s.elementId !== null)
    .map(s => [s.id, s.elementId])
);

/** Section labels for the system prompt. */
export function getSectionLabels() {
  return SECTION_REGISTRY
    .map(s => `- ${s.label}`)
    .join('\n');
}
