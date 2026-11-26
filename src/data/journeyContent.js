// ─── Narrative content for the six chapters ──────────────────────
// Every fact here comes from the resume. Elevation figures on the
// experience trail are decorative markers, not claims.

export const HERO = {
  name: 'Vivek Bisht',
  roles: 'Flutter developer / Software engineer',
  line: 'Building digital experiences through technology and creativity.',
  location: 'Dehradun, India',
};

/*
  The About card: one flowing sentence with small media tiles set
  between the words. `tile` entries reference a project slug for its
  thumbnail, or 'world' for the miniature mountain scene.
*/
export const ABOUT_FLOW = {
  intro: "Hi, nice to meet you. I'm",
  pieces: [
    { tile: 'world', large: true },
    { text: 'Vivek, a Flutter developer based in Dehradun with over two and a half years' },
    { tile: 'zofanso' },
    { text: 'of building apps for Android, iOS, Web and even Wear OS' },
    { tile: 'padelmagic' },
    { text: 'Along the way I have shipped 50+ apps to the App Store and 150+ to the Play Store' },
    { tile: 'erizo' },
    { text: 'and today I build cross platform apps at Pearl Organisation' },
    { tile: 'shift-fiji' },
  ],
};

export const WORK_INTRO = {
  label: '03 · Selected work',
  heading: 'On the build.',
  sub: 'Some of that work, from marketplaces to a smartwatch.',
};

export const STORY = {
  headingLines: ['One codebase.', 'Every screen people carry.'],
  paragraphs: [
    "I'm Vivek, a Flutter developer based in Dehradun, India. For over two and a half years I have built Android, iOS, Web and Wear OS apps with Flutter, Dart, Firebase and REST APIs.",
    'My work covers payment gateway integration, GetX state management, clean architecture and the full release cycle on the Play Store and App Store.',
  ],
  tagline: 'Apps that stay fast, feel calm and ship cleanly to every store.',
};

export const STATS = [
  { value: 2.5, decimals: 1, suffix: '+', label: 'Years building with Flutter' },
  { value: 50, suffix: '+', label: 'Apps deployed on the App Store' },
  { value: 150, suffix: '+', label: 'Apps deployed on the Play Store' },
  { value: 4, label: 'Platforms: Android, iOS, Web, Wear OS' },
];

export const CAMPS = [
  {
    marker: 'Base camp',
    elevation: '1,350 m',
    period: '2020 to 2024',
    role: 'Education',
    org: 'SGRR University · Uttaranchal University',
    summary:
      'A B.Sc. at SGRR University from 2020 to 2022, then a Master of Computer Applications at Uttaranchal University from 2022 to 2024.',
    highlight: 'MCA · CGPA 8.4 / 10',
    details: [],
  },
  {
    marker: 'Camp I',
    elevation: '2,900 m',
    period: 'Sep 2024 to Oct 2025',
    role: 'Flutter developer',
    org: 'Ftechiz Solutions Pvt. Ltd., Dehradun',
    summary:
      'Built and maintained cross platform Flutter apps for Android, iOS and Web, from ecommerce platforms to service based products.',
    highlight: '50+ App Store and 150+ Play Store deployments',
    details: [
      'Scalable architecture, reusable components and modern development practices across every app.',
      'RESTful APIs, Firebase Authentication, Cloud Firestore and push notifications in production.',
      'Owned the full release cycle: build, testing, submission, review, production release and version updates.',
    ],
  },
  {
    marker: 'High camp',
    elevation: '4,600 m',
    period: 'Present',
    role: 'Flutter developer',
    org: 'Pearl Organisation',
    summary:
      'Building and maintaining cross platform Android and iOS apps with Flutter and Dart, following clean architecture principles.',
    highlight: 'Current role',
    details: [
      'RESTful APIs, Firebase Authentication, Cloud Firestore and Firebase Cloud Messaging for secure sign in, realtime data and reliable push notifications.',
      'Complete Play Store and App Store deployment: builds, signing, testing, submissions, releases and version updates.',
      'Reusable widgets, responsive layouts and performance work for consistent apps on both platforms.',
    ],
  },
];

export const TOOLKIT = [
  { name: 'Core', items: ['Flutter', 'Dart', 'Android', 'iOS', 'Wear OS', 'REST API integration', 'Firebase'] },
  { name: 'State management', items: ['GetX', 'Provider', 'Bloc (familiar)'] },
  { name: 'Integrations', items: ['Payment gateways', 'Firebase Cloud Messaging', 'Twilio', 'Agora SDK', 'Push notifications'] },
  { name: 'Deployment', items: ['Google Play Store', 'Apple App Store', 'Production release management'] },
  { name: 'Tools', items: ['Git', 'GitHub', 'Android Studio', 'VS Code', 'Postman'] },
  { name: 'Also', items: ['Java'] },
];

export const DESTINATION = {
  headingLines: ["Let's plan", 'the next ascent.'],
  body: 'Every summit is a base camp for the next one. If you are planning an app, I would like to hear about it.',
};
