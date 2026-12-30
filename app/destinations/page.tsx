import { serializeJsonLd } from "@/seo/json-ld";

import type { Metadata } from "next";

import connectDB from "@/lib/db";
import Destination from "@/models/destination.model";

import DestinationHero from "@/components/destinations/listing/DestinationHero";
import DestinationListing from "./DestinationListing";
import DestinationCTA from "@/components/destinations/listing/DestinationCTA";
import DestinationFAQ from "@/components/destinations/listing/DestinationFAQ";

export const revalidate = 3600;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://www.themusafirdiaries.com";

const PAGE_URL = `${SITE_URL}/destinations`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: "Himalayan Destinations",

  description:
    "Explore Himalayan destinations including Shimla, Manali, Spiti Valley, Dharamshala, Dalhousie and more with The Musafir Diaries. Discover places, travel experiences and thoughtfully planned journeys.",

  alternates: {
    canonical: PAGE_URL,
  },

  openGraph: {
    title: "Himalayan Destinations | The Musafir Diaries",

    description:
      "Explore Himalayan destinations, mountain landscapes and memorable travel experiences with The Musafir Diaries.",

    url: PAGE_URL,

    siteName: "The Musafir Diaries",

    locale: "en_IN",

    type: "website",
  },

  twitter: {
    card: "summary_large_image",

    title: "Himalayan Destinations | The Musafir Diaries",

    description:
      "Explore Himalayan destinations, mountain landscapes and thoughtfully planned journeys with The Musafir Diaries.",
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

async function getDestinations() {
  await connectDB();

  const destinations = await Destination.find({
    status: "active",
  })
    .sort({
      featured: -1,
      featuredOrder: 1,
      createdAt: -1,
    })
    .lean();

  return JSON.parse(JSON.stringify(destinations));
}

interface DestinationsPageProps {
  searchParams?: Promise<{
    search?: string;
    state?: string;
    featured?: string;
    sort?: string;
  }>;
}

export default async function DestinationsPage({
  searchParams,
}: DestinationsPageProps) {
  const params = (await searchParams) ?? {};

  const destinations = await getDestinations();

  const destinationItems = destinations.map(
    (
      destination: {
        _id: string;
        name: string;
        slug: string;
        shortDescription?: string;
        heroImage?: string;
        state?: string;
        city?: string;
      },
      index: number,
    ) => ({
      "@type": "ListItem",
      position: index + 1,
      name: destination.name,
      url: `${PAGE_URL}/${destination.slug}`,
    }),
  );

  const faqItems = [
    {
      question: "Which Himalayan destinations can I explore?",
      answer:
        "The Musafir Diaries features Himalayan destinations including Shimla, Manali, Spiti Valley, Dharamshala, Dalhousie and other carefully selected mountain destinations.",
    },
    {
      question: "What is the best time to visit Himalayan destinations?",
      answer:
        "The best time depends on the destination and the experience you want. Spring, summer, autumn and winter each offer different landscapes and travel conditions across the Himalayas.",
    },
    {
      question: "Can I plan a customised Himalayan trip?",
      answer:
        "Yes. The Musafir Diaries can help you plan a customised Himalayan journey based on your destination preferences, travel dates, duration, interests and requirements.",
    },
    {
      question: "How long should a Himalayan trip be?",
      answer:
        "Trip duration depends on the destination. Short mountain escapes can take around 4 to 5 days, while destinations such as Spiti Valley may require a longer itinerary.",
    },
    {
      question: "Can I explore hotels and travel packages for these destinations?",
      answer:
        "Yes. Destination pages can connect you with relevant travel packages and recommended stays to help you plan your Himalayan journey.",
    },
  ];

  const structuredData = {
    "@context": "https://schema.org",

    "@graph": [
      {
        "@type": "CollectionPage",

        "@id": `${PAGE_URL}#webpage`,

        url: PAGE_URL,

        name: "Himalayan Destinations | The Musafir Diaries",

        description:
          "Explore Himalayan destinations, mountain landscapes and thoughtfully planned travel experiences with The Musafir Diaries.",

        isPartOf: {
          "@type": "WebSite",

          "@id": `${SITE_URL}#website`,

          url: SITE_URL,

          name: "The Musafir Diaries",
        },

        breadcrumb: {
          "@id": `${PAGE_URL}#breadcrumb`,
        },

        mainEntity: {
          "@id": `${PAGE_URL}#destination-list`,
        },
      },

      {
        "@type": "BreadcrumbList",

        "@id": `${PAGE_URL}#breadcrumb`,

        itemListElement: [
          {
            "@type": "ListItem",

            position: 1,

            name: "Home",

            item: SITE_URL,
          },

          {
            "@type": "ListItem",

            position: 2,

            name: "Destinations",

            item: PAGE_URL,
          },
        ],
      },

      {
        "@type": "ItemList",

        "@id": `${PAGE_URL}#destination-list`,

        name: "The Musafir Diaries Destinations",

        description:
          "Destinations available to explore through The Musafir Diaries.",

        numberOfItems: destinationItems.length,

        itemListOrder:
          "https://schema.org/ItemListOrderAscending",

        itemListElement: destinationItems,
      },

      {
        "@type": "FAQPage",

        "@id": `${PAGE_URL}#faq`,

        mainEntity: faqItems.map((faq) => ({
          "@type": "Question",

          name: faq.question,

          acceptedAnswer: {
            "@type": "Answer",

            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#FAF9F5]">
      {/* SEO STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(structuredData),
        }}
      />

      {/* DESTINATION HERO */}

      <DestinationHero />

      {/* DESTINATION SEARCH / FILTER / LISTING */}

      <DestinationListing
        destinations={destinations}
        initialSearch={params.search ?? ""}
        initialState={params.state ?? "all"}
        initialFeatured={params.featured ?? "all"}
        initialSort={params.sort ?? "featured"}
      />

      {/* DESTINATION FAQ */}

      <DestinationFAQ items={faqItems} />

      {/* FINAL JOURNEY CTA */}

      <DestinationCTA />
    </main>
  );
}

