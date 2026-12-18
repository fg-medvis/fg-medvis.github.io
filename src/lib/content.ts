// Access to the content/ folder: YAML files, images, published files, and helpers for showing their values.
import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';
import { CONTENT, image, text, url, type DateValue } from './schemas';

/** Reads a YAML file from content/ and checks it against a schema; stops the build with a readable message if not. */
function readValidYaml<S extends z.ZodType>(file: string, schema: S): z.output<S> {
  let data: unknown;
  try {
    data = loadYaml(fs.readFileSync(path.join(CONTENT, file), 'utf8'));
  } catch (e) {
    throw new Error(`content/${file} is not valid YAML:\n${(e as Error).message}`);
  }
  const result = schema.safeParse(data);
  if (!result.success) throw new Error(`content/${file} has errors:\n${z.prettifyError(result.error)}`);
  return result.data;
}

const link = z.strictObject({ label: z.string(), url });

export const site = readValidYaml(
  'site.yaml',
  z.strictObject({
    name: z.string(),
    short: z.string(),
    description: z.string(),
    logo: image,
    logoOnDark: image,
    links: z.array(link),
    home: z.strictObject({
      title: z.string(),
      intro: text,
      image: image.optional(),
      picture: image.optional(), // shown next to the text
      imageCredit: z.string().optional(),
      blocks: z.array(z.strictObject({ title: z.string(), text, link })),
    }),
    intros: z.strictObject({ workshops: text, people: text }),
  })
);

export const committee = readValidYaml(
  'committee.yaml',
  z.strictObject({
    term: z.string(),
    members: z.array(
      z.strictObject({
        name: z.string(),
        title: z.string().optional(),
        role: z.string().optional(),
        affiliation: z.string(),
        url: url.optional(),
        photo: image.optional(),
        contact: z
          .strictObject({
            address: z.array(text),
            email: z.email(),
            phone: z.string().optional(),
            functions: z.array(z.string()).optional(),
          })
          .optional(),
      })
    ),
    former: z.array(z.string()),
  })
);

export const members = readValidYaml(
  'members.yaml',
  z.strictObject({
    count: z.int(),
    asOf: z.string(),
    remembrance: z.array(z.string()).optional(),
  })
);

// all images in content/images/, keyed by their path relative to it (e.g. "award/medvis-2026-p1.png")
const images = import.meta.glob<ImageMetadata>('/content/images/**/*.{png,jpg,jpeg,webp,svg}', {
  eager: true,
  import: 'default',
});
const imageMap = new Map(Object.entries(images).map(([p, img]) => [p.replace(/^\/content\/images\//, ''), img]));

export function getImage(relative: string): ImageMetadata {
  const img = imageMap.get(relative);
  if (!img) throw new Error(`There is no image content/images/${relative}`);
  return img;
}

/** URL of a file in content/files/ (e.g. "award/x.pdf" -> "/files/award/x.pdf"). */
export const fileUrl = (relative: string) => `/files/${relative}`;

// ---------------------------------------------------------------------------------------------------------------

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The Markdown subset allowed in YAML text: [links](url), **bold**, *italics* / _italics_. Returns HTML. */
export function inline(md: string): string {
  return escape(md)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<![\w*])[*_]([^*_]+)[*_](?![\w*])/g, '<em>$1</em>');
}

/** The same text without Markdown, e.g. for a description. */
export const plain = (md: string) =>
  md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|(?<!\w)[*_]|[*_](?!\w)/g, '');

const MONTHS = 'January February March April May June July August September October November December'.split(' ');

/** "16 September 2026", "September 2026", "2026"; with an end date "2–3 September 2021". */
export function formatDate(d: DateValue, end?: DateValue): string {
  if (!d.month) return String(d.year);
  const month = MONTHS[d.month - 1];
  if (!d.day) return `${month} ${d.year}`;
  if (end?.day && end.month === d.month && end.year === d.year) return `${d.day}–${end.day} ${month} ${d.year}`;
  if (end?.day && end.year === d.year) return `${d.day} ${month} – ${end.day} ${MONTHS[end.month! - 1]} ${d.year}`;
  return `${d.day} ${month} ${d.year}`;
}

/** Short form for lists: "16 Sep" / "2–3 Sep". */
export function shortDate(d: DateValue, end?: DateValue): string | undefined {
  if (!d.month) return undefined;
  const month = MONTHS[d.month - 1].slice(0, 3);
  if (!d.day) return month;
  return end?.day && end.month === d.month ? `${d.day}–${end.day} ${month}` : `${d.day} ${month}`;
}

/** Today as "YYYY-MM-DD", for comparing with DateValue.key (the site is rebuilt on every change). */
export const today = () => new Date().toISOString().slice(0, 10);

/** Whether a date (possibly only a year or month) lies before today. */
export const isPast = (d: DateValue) => d.key.padEnd(10, '-99') < today();

export const ordinal = (n: number) => ['1st', '2nd', '3rd'][n - 1] ?? `${n}th`;
