import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projectsCollection = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/projects" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    sector: z.string(),
    location: z.string(),
    year: z.number(),
    client: z.string().optional(),
    coverImage: image().optional(),
    gallery: z.array(image()).optional(),
    description: z.string(),
    scope: z.array(z.string()).optional(),
    stats: z.array(
      z.object({
        label: z.string(),
        value: z.string()
      })
    ).optional(),
    featured: z.boolean().default(false),
    relatedService: z.enum(['design-planning', 'residential', 'commercial', 'turnkey']).optional(),
    imageTypes: z.array(z.record(z.string())).optional(),
  })
});

const aboutCollection = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/about" }),
  schema: ({ image }) => z.object({
    seo: z.object({
      title: z.string(),
      description: z.string(),
    }),
    hero: z.object({
      kicker: z.string(),
      headingLine1: z.string(),
      headingLine2: z.string(),
      lead: z.string(),
    }),
    statements: z.object({
      studioImage: image(),
      studioImageAlt: z.string(),
      missionLabel: z.string(),
      missionText: z.string(),
      materialsImage: image(),
      materialsImageAlt: z.string(),
      visionLabel: z.string(),
      visionText: z.string(),
    }),
    leadership: z.object({
      heading: z.string(),
      founders: z.array(z.object({
        name: z.string(),
        degree: z.string().optional(),
        portrait: image(),
        portraitAlt: z.string(),
        titles: z.array(z.string()),
      })),
    }),
    story: z.object({
      heading: z.string(),
      paragraphs: z.array(z.string()),
    }),
    values: z.object({
      heading: z.string(),
      items: z.array(z.object({
        title: z.string(),
        description: z.string(),
      })),
    }),
    teamTeaser: z.object({
      kicker: z.string(),
      heading: z.string(),
      description: z.string(),
      image: image(),
      imageAlt: z.string(),
      ctaLabel: z.string(),
      ctaHref: z.string(),
      imageCaption: z.string().default('Prime Homes Team'),
      imageLinkText: z.string().default('Meet the Team'),
    }),
    anniversaryFeature: z.object({
      kicker: z.string(),
      heading: z.string(),
      description: z.string(),
      image: image(),
      imageAlt: z.string(),
      ctaLabel: z.string(),
      ctaHref: z.string(),
      imageCaption: z.string().default('Anniversary Gathering · Kannur'),
      imageLinkText: z.string().default('View Celebration'),
    }),
  }),
});

export const collections = {
  'projects': projectsCollection,
  'about': aboutCollection,
};
