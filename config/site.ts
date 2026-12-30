export const siteConfig = {
  // Brand
  name: "The Musafir Diaries",
  shortName: "Musafir",
  tagline: "Every Journey Begins With Trust.",

  // URLs
  url: "https://www.themusafirdiaries.com",
  basePath: "/",

  // Company
  company: {
    name: "The Musafir Diaries",
    legalName: "The Musafir Diaries",
  },

  // Contact
  contact: {
    email: "themusafirdiariescontact@gmail.com",
    phone: "+91 8262946566",
    whatsapp: "+918262946566",
  },

  // Location
  address: {
    city: "Shimla",
    state: "Himachal Pradesh",
    country: "India",
  },

  // Branding
  logo: {
    light: "/images/brand/musafir-diaries-logo.webp",
    dark: "/images/brand/musafir-diaries-logo.webp",
    icon: "/images/brand/musafir-diaries-logo-mark.webp",
    favicon: "/favicon.ico",
    og: "/og-image.jpg",
  },

  // Social
  social: {
    instagram: "https://www.instagram.com/the_musafirdiaries2026?xtok=cjdpdTF1a3J1azF3",
    facebook: "",
    linkedin: "",
    youtube: "",
    x: "",
  },

  // SEO
  seo: {
    title: "The Musafir Diaries",
    description:
      "Premium travel experiences crafted with trust, comfort and unforgettable adventures.",
    keywords: [
      "Travel Agency",
      "Travel Packages",
      "Luxury Travel",
      "Adventure Tours",
      "Holiday Packages",
      "Shimla Tours",
      "Himachal Tours",
      "The Musafir Diaries",
    ],
  },
} as const;

export type SiteConfig = typeof siteConfig;