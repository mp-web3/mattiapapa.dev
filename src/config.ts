export const SITE = {
  website: "https://mattiapapa.dev/",
  author: "Mattia Papa",
  profile: "https://mattiapapa.dev/",
  desc: "Building a bidirectional AI companion. Daily experiments, failures, and learnings — documented in public.",
  title: "Mattia Papa",
  ogImage: "og-default.jpg",
  lightAndDarkMode: true,
  postPerIndex: 4,
  postPerPage: 4,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true,
  editPost: {
    enabled: false,
    text: "",
    url: "",
  },
  dynamicOgImage: true,
  dir: "ltr",
  lang: "en",
  timezone: "Europe/Rome",
} as const;
