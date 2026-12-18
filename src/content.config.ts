// What the Markdown files in content/ may contain in their front matter (the part between the --- lines).
// The build stops with a message naming the file and the field if a file doesn't match.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { date, image, pdf, text, url } from './lib/schemas';
import { z } from 'astro/zod';

// one file per meeting: content/workshops/2025.md (add a, b, ... if there is more than one meeting in a year)
const workshops = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/workshops' }),
  schema: z.strictObject({
    title: z.string().optional(), // default: "MedVis Workshop YEAR"
    date,
    end: date.optional(), // last day of a meeting over several days
    location: text.optional(),
    organizers: text.optional(),
    cancelled: z.boolean().optional(),
  }),
});

// one file per award: content/awards/2026.md
const awards = defineCollection({
  loader: glob({ pattern: '[0-9][0-9][0-9][0-9].md', base: './content/awards' }),
  schema: z.strictObject({
    date,
    location: text,
    cover: image.optional(), // group photo: list of all awards and top of the award page
    coverCredit: z.string().optional(),
    photos: z.array(z.strictObject({ image, caption: z.string().optional() })).optional(), // other photos
    photoCredit: z.string().optional(), // for the winners' photos and other photos
    winners: z.array(
      z.strictObject({
        place: z.int().min(1).max(3),
        name: z.string(),
        affiliation: z.string().optional(),
        photo: image.optional(), // photo of the winner at the ceremony
        image: image.optional(), // picture of the work
        works: z.array(z.strictObject({ title: z.string(), url: url.optional(), pdf: pdf.optional() })),
      })
    ),
    jury: z.array(z.string()).optional(),
    pressRelease: pdf.optional(),
    lang: z.enum(['en', 'de']).optional(), // language of the text, if not English
  }),
});

// content/awards/index.md: about the award, and the current call for submissions
const awardInfo = defineCollection({
  loader: glob({ pattern: 'index.md', base: './content/awards' }),
  schema: z.strictObject({
    sponsor: z.strictObject({ name: z.string(), url }),
    nextCall: z.int().optional(), // year of the next call, shown while no call is open
    call: z.strictObject({
      year: z.int(),
      deadline: date,
      notification: date,
      ceremony: text,
      documents: z.array(z.strictObject({ label: z.string(), pdf })),
      documentsUpdated: date.optional(),
      endowment: text,
      jury: z.array(z.string()),
    }),
  }),
});

// other pages: content/pages/NAME.md is published at /NAME/
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/pages' }),
  schema: z.strictObject({
    title: z.string(),
    description: z.string().optional(),
    lang: z.enum(['en', 'de']).default('en'),
  }),
});

export const collections = { workshops, awards, awardInfo, pages };
