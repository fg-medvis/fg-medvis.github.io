// Field types shared by the content files; each one checks its value and explains what is wrong.
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'astro/zod';

export const CONTENT = path.join(process.cwd(), 'content');

export const url = z.string().regex(/^(https?:\/\/|mailto:|\/)/, 'must start with https://, http://, mailto: or /');

/** Text that may contain Markdown links, **bold** and *italics*. */
export const text = z.string().min(1);

/** A file in content/images/, e.g. "award/medvis-2026-p1.png". */
export const image = z
  .string()
  .regex(/\.(svg|png|jpe?g|webp)$/i, 'must be an image (.png, .jpg, .webp or .svg)')
  .refine((f) => fs.existsSync(path.join(CONTENT, 'images', f)), {
    error: (issue) => `there is no file content/images/${issue.input}`,
  });

/** A file in content/files/, e.g. "award/medvis-2004-oeltze.pdf"; published at /files/award/medvis-2004-oeltze.pdf. */
export const pdf = z
  .string()
  .regex(/\.pdf$/i, 'must be a PDF file')
  .refine((f) => fs.existsSync(path.join(CONTENT, 'files', f)), {
    error: (issue) => `there is no file content/files/${issue.input}`,
  });

export interface DateValue {
  year: number;
  month?: number;
  day?: number;
  /** "2026-09-16", "2026-09" or "2026", for sorting and comparing */
  key: string;
}

/** A year (2026), month (2026-09) or day (2026-09-16). */
export const date = z
  .union([
    z.int().min(1990).max(2100),
    z
      .string()
      .regex(
        /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/,
        'must be a year (2026), month (2026-09) or day (2026-09-16)'
      ),
    z.date(), // YAML reads an unquoted 2026-09-16 as a date
  ])
  .transform((v): DateValue => {
    const s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
    const [year, month, day] = s.split('-').map(Number);
    return { year, month, day, key: s };
  });
