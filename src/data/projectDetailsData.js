// --- Project Detail Data ---
// Pure data objects extracted from project detail components.
// This file is imported by aiContext.js and ChatWidget.jsx so that
// the React components (with JSX) remain lazily loaded and don't
// get pulled into the ChatWidget bundle.
//
// NOTE: store links are placeholders ("#") — replace them with the real
// App Store / Play Store URLs for each app.

export const PROJECT_DETAILS_DATA = {
  zofanso: {
    title: "Zofanso",
    category: "Multivendor Ecommerce App",
    tagline:
      "A full scale multivendor ecommerce platform for Android, iOS and Web, live on the Play Store and App Store, with complete vendor management, a multicategory catalog, cart and dynamic order tracking.",
    stack: [
      "Flutter / Dart",
      "Firebase (Auth, Firestore, FCM)",
      "Laravel REST API",
      "GetX State Management",
      "Payment Gateway Integration",
      "Play Store & App Store Deployment",
    ],
    features: [
      "Complete vendor management with a multicategory product catalog, cart, and dynamic order tracking system.",
      "Secure payment gateways and Firebase Authentication for a frictionless, safe checkout experience.",
      "GetX driven state management with optimized network requests for smooth 60 fps performance.",
      "Responsive, reusable widget architecture that works consistently across Android, iOS and Web.",
      "Full release lifecycle handled end to end: builds, signing, store submissions and version updates.",
    ],
    impact: [
      "Gives vendors a single platform to list, manage and sell across every major mobile platform.",
      "Live and serving real users on both the Google Play Store and the Apple App Store.",
      "Smooth checkout and fast catalog browsing directly support conversion and repeat purchases.",
    ],
    links: {
      live: "#",
    },
  },
  erizo: {
    title: "Erizo",
    category: "Marketplace Ecosystem",
    tagline:
      "A scalable marketplace ecosystem with dedicated customer, vendor and delivery apps on Android and iOS, realtime order dispatching, live driver tracking and instant FCM status alerts.",
    stack: [
      "Flutter / Dart",
      "Firebase (Auth, Firestore)",
      "Firebase Cloud Messaging (FCM)",
      "Laravel REST API",
      "Live Location Tracking",
      "Multi app Architecture",
    ],
    features: [
      "Three dedicated apps, customer, vendor and delivery, working together as one ecosystem.",
      "Realtime order dispatching with driver location tracking on a live map.",
      "Dynamic vendor dashboards for orders, inventory and performance at a glance.",
      "Firebase Cloud Messaging for instant order updates and automated status alerts.",
      "Modular, reusable widget architecture for fast loading times and a responsive UI on every screen.",
    ],
    impact: [
      "Keeps customers, vendors and drivers in sync the moment an order changes state.",
      "Live tracking builds delivery trust and cuts 'where is my order?' support queries.",
      "A shared component architecture lets all three apps evolve quickly without drift.",
    ],
    links: {
      live: "#",
    },
  },
  padelmagic: {
    title: "PadelMagic",
    category: "Wear OS Smartwatch App",
    tagline:
      "A specialized Wear OS smartwatch app for Padel sport tracking, published on the Google Play Store, live match scoring, wearable sensors and low latency sync with the paired phone.",
    stack: [
      "Flutter / Dart",
      "Wear OS",
      "Wearable Sensors (Heart Rate, Motion)",
      "Bluetooth Sync",
      "Cloud Data Synchronization",
    ],
    features: [
      "Custom circular watch face optimized UI with realtime match scoring and statistics display.",
      "Built in wearable sensor integration (heart rate, motion) for live workout analytics and health tracking.",
      "Low latency Bluetooth and cloud data synchronization between the smartwatch and paired smartphone.",
      "Battery conscious rendering tuned for a 1.2 inch always on display.",
    ],
    impact: [
      "Lets players keep score and track their physical effort without ever reaching for a phone.",
      "Published and live on the Google Play Store for Wear OS devices.",
      "Proves Flutter can deliver polished experiences even on the smallest screens.",
    ],
    links: {
      live: "#",
    },
  },
  "shift-fiji": {
    title: "Shift Fiji",
    category: "Real Estate Mobile App",
    tagline:
      "A real estate app for Android and iOS blending native Flutter screens with seamless WebView integration, interactive property search, geolocation filters and rich media galleries.",
    stack: [
      "Flutter / Dart",
      "WebView Integration",
      "Geolocation Services",
      "Native and web Bridge Communication",
      "Play Store & App Store Deployment",
    ],
    features: [
      "Interactive property search with geolocation filters to browse listings by area.",
      "High resolution media galleries and dynamic inquiry forms for every property.",
      "Optimized WebView caching and native bridge communication for rapid screen transitions and offline access.",
      "Production builds, signing and store deployment managed on both Google Play Store and Apple App Store.",
    ],
    impact: [
      "Brings the full website inventory into a fast, app native browsing experience.",
      "Offline caching keeps listings usable even on slow island connections.",
      "Inquiry forms route interested buyers straight to agents, shortening the sales loop.",
    ],
    links: {
      live: "#",
    },
  },
};
