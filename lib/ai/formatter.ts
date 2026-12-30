import type { getRelevantPackages, getBlogs, getTestimonials, getGalleryImages } from "./queries";

export function formatPackages(
  packages: Awaited<ReturnType<typeof getRelevantPackages>>
): string {
  if (!packages.length) {
    return "No packages available.";
  }

  return packages
    .map((pkg, index: number) => {
      return `
━━━━━━━━━━━━━━━━━━━━━━

PACKAGE ${index + 1}

Name:
${pkg.name}

Destination:
${pkg.destination?.name ?? "N/A"}

Category:
${pkg.category?.name ?? "N/A"}

Short Description:
${pkg.shortDescription || "-"}

Duration:
${pkg.duration || "-"}

Difficulty:
${pkg.difficulty || "-"}

Group Size:
${pkg.groupSize || "-"}

Original Price:
₹${pkg.originalPrice}

Offer Price:
₹${pkg.discountedPrice}

Highlights:
${
  pkg.highlights?.length
    ? pkg.highlights.map((h: string) => `• ${h}`).join("\n")
    : "-"
}

Included:
${
  pkg.included?.length
    ? pkg.included.map((i: string) => `• ${i}`).join("\n")
    : "-"
}

Excluded:
${
  pkg.excluded?.length
    ? pkg.excluded.map((e: string) => `• ${e}`).join("\n")
    : "-"
}

Featured:
${pkg.featured ? "Yes" : "No"}

Status:
${pkg.status}
`;
    })
    .join("\n");
}

export function formatBlogs(
  blogs: Awaited<ReturnType<typeof getBlogs>>
): string {
  if (!blogs.length) {
    return "No blogs available.";
  }

  return blogs
    .map((blog) => {
      return `
━━━━━━━━━━━━━━━━━━━━━━

Title:
${blog.title}

Excerpt:
${blog.excerpt}

Author:
${blog.author}

Read Time:
${blog.readTime} min

Category:
${blog.category?.name ?? "-"}

Tags:
${blog.tags?.join(", ") || "-"}
`;
    })
    .join("\n");
}

export function formatTestimonials(
  testimonials: Awaited<ReturnType<typeof getTestimonials>>
): string {
  if (!testimonials.length) {
    return "No testimonials available.";
  }

  return testimonials
    .map((item) => {
      return `
━━━━━━━━━━━━━━━━━━━━━━

Customer:
${item.name}

Location:
${item.location}

Trip:
${item.trip}

Rating:
${item.rating}/5

Review:
${item.review}
`;
    })
    .join("\n");
}

export function formatGallery(
  images: Awaited<ReturnType<typeof getGalleryImages>>
): string {
  if (!images.length) {
    return "No gallery images available.";
  }

  return images
    .map((image) => {
      return `
━━━━━━━━━━━━━━━━━━━━━━

Title:
${image.title}

Category:
${image.category}

Description:
${image.description}
`;
    })
    .join("\n");
}