import { CONTACT_CONFIG } from "@/lib/config/contact";
import { detectIntent } from "./intent";

import { buildAIContext } from "./context";

import {
  formatBlogs,
  formatGallery,
  formatPackages,
  formatTestimonials,
} from "./formatter";

import {
  getBlogs,
  getFeaturedPackages,
  getGalleryImages,
  getRelevantPackages,
  getTestimonials,
} from "./queries";

export async function searchKnowledge(
  message: string
) {
  const intent = detectIntent(message);

  let packages: Awaited<ReturnType<typeof getRelevantPackages>> = [];
  let blogs: Awaited<ReturnType<typeof getBlogs>> = [];
  let gallery: Awaited<ReturnType<typeof getGalleryImages>> = [];
  let testimonials: Awaited<ReturnType<typeof getTestimonials>> = [];

  switch (intent.type) {
    case "package":
    case "destination":
    case "booking":
      packages =
        await getRelevantPackages(intent);

      break;

    case "blog":
      blogs = await getBlogs();

      break;

    case "gallery":
      gallery =
        await getGalleryImages();

      break;

    case "company":
      testimonials =
        await getTestimonials();

      packages =
        await getFeaturedPackages();

      break;

    default:
      packages =
        await getFeaturedPackages();

      testimonials =
        await getTestimonials();

      break;
  }

  const context = buildAIContext({
    packages,
    blogs,
    contact: {
      phone: CONTACT_CONFIG.phone.display,
      email: CONTACT_CONFIG.email.display,
    },
  });

  return {
    intent,

    context,

    data: {
      packages,

      blogs,

      gallery,

      testimonials,
    },

    formatted: {
      packages:
        formatPackages(packages),

      blogs:
        formatBlogs(blogs),

      gallery:
        formatGallery(gallery),

      testimonials:
        formatTestimonials(
          testimonials
        ),
    },
  };
}