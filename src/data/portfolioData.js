// ─── Portfolio Data (single source of truth for site content) ────
//
// This is the LIVE data the site renders and the AI assistant reads. It is
// imported by `src/services/aiContext.js` and `src/components/ChatWidget.jsx`.
//
// FIELDS TO EDIT:
//   profile.name / role / bio / location / email / socials  → identity
//   experience[]   → work history
//   techStack[]    → skills, grouped by `category`
//   projects[]     → short project summaries (keep `slug` in sync with
//                    projectMeta.js + projectDetailsData.js)
//   achievements[] → awards / hackathons (optional)
//   capabilities[] → high-level specializations
export const PORTFOLIO_DATA = {
    profile: {
        name: "Vivek Bisht",
        role: "Flutter Developer",
        bio: "Flutter Developer with 2.5+ years of experience building high performance, scalable Android, iOS, Web and Wear OS applications with Flutter, Dart, Firebase and REST APIs. Proven expertise in payment gateway integration, GetX state management, and Play Store / App Store deployment.",
        location: "Dehradun, India",
        email: "vivek5832017@gmail.com",
        phone: "+91 81711 52213",
        // Add your real profile URLs. Empty values are hidden on the site.
        socials: {
            github: "https://github.com/bisVivek",
            linkedin: ""
        },
        // Put your resume at public/cv.pdf and set this to "/cv.pdf" to show a download link.
        resumeUrl: ""
    },
    experience: [
        {
            title: "Flutter Developer - Pearl Organisation",
            period: "Present",
            description: [
                "Building and maintaining cross platform Android and iOS applications using Flutter and Dart, following clean architecture principles for scalable, maintainable development.",
                "Integrating RESTful APIs, Firebase Authentication, Cloud Firestore and Firebase Cloud Messaging (FCM) for secure auth, realtime data and reliable push notifications.",
                "Managing complete Google Play Store and Apple App Store deployment: builds, signing, testing, store submissions, production releases and version updates.",
                "Implementing reusable Flutter widgets, responsive layouts and performance optimizations for consistent, high performing apps across platforms."
            ]
        },
        {
            title: "Flutter Developer - Ftechiz Solutions Pvt. Ltd., Dehradun",
            period: "Sep 2024 - Oct 2025",
            description: [
                "Developed and maintained cross platform Flutter applications for Android, iOS and Web using scalable architecture and reusable components.",
                "Integrated RESTful APIs, Firebase Authentication, Cloud Firestore and push notifications across feature rich ecommerce and service based applications.",
                "Successfully deployed and managed 50+ applications on the Apple App Store and 150+ applications on the Google Play Store, handling the complete build, testing, submission, review, release and version update cycle."
            ]
        }
    ],
    techStack: [
        { name: "Flutter", category: "Core" },
        { name: "Dart", category: "Language" },
        { name: "Android Development", category: "Platform" },
        { name: "iOS Development", category: "Platform" },
        { name: "Wear OS Development", category: "Platform" },
        { name: "REST API Integration", category: "Core" },
        { name: "Firebase", category: "Backend" },
        { name: "Cloud Firestore", category: "Backend" },
        { name: "Firebase Cloud Messaging", category: "Integrations" },
        { name: "GetX", category: "State Management" },
        { name: "Provider", category: "State Management" },
        { name: "Bloc", category: "State Management" },
        { name: "Payment Gateways", category: "Integrations" },
        { name: "Twilio", category: "Integrations" },
        { name: "Agora SDK", category: "Integrations" },
        { name: "Push Notifications", category: "Integrations" },
        { name: "Google Play Store", category: "Deployment" },
        { name: "Apple App Store", category: "Deployment" },
        { name: "Release Management", category: "Deployment" },
        { name: "Git", category: "Tools" },
        { name: "GitHub", category: "Tools" },
        { name: "Android Studio", category: "Tools" },
        { name: "VS Code", category: "Tools" },
        { name: "Postman", category: "Tools" },
        { name: "Java", category: "Language" }
    ],
    projects: [
        {
            slug: "zofanso",
            title: "Zofanso",
            category: "Multivendor Ecommerce App",
            description: "A full scale multivendor ecommerce platform for Android, iOS and Web, live on the Play Store and App Store."
        },
        {
            slug: "erizo",
            title: "Erizo",
            category: "Marketplace Ecosystem",
            description: "Scalable marketplace with dedicated customer, vendor and delivery apps, realtime dispatch and live driver tracking."
        },
        {
            slug: "padelmagic",
            title: "PadelMagic",
            category: "Wear OS Smartwatch App",
            description: "Padel tracking on the wrist with live match scoring, sensor analytics and phone sync, published on the Play Store."
        },
        {
            slug: "shift-fiji",
            title: "Shift Fiji",
            category: "Real Estate Mobile App",
            description: "A real estate app with geolocation property search, media galleries and seamless WebView integration."
        }
    ],
    achievements: [],
    capabilities: [
        "Cross platform App Development",
        "Flutter & Dart",
        "Firebase & Realtime Systems",
        "Payment Gateway Integration",
        "Wear OS Development",
        "Play Store & App Store Deployment",
        "UI/UX Implementation"
    ]
};
