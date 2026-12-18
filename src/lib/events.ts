// Workshops and awards from the content collections, ordered and with derived values.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { isPast } from './content';

export type Workshop = CollectionEntry<'workshops'> & { title: string; year: number };
export type Award = CollectionEntry<'awards'> & { title: string; year: number };

/** All workshops, the most recent first. */
export async function getWorkshops(): Promise<Workshop[]> {
  const all = await getCollection('workshops');
  return all
    .map((w) => ({ ...w, year: w.data.date.year, title: w.data.title ?? `MedVis Workshop ${w.data.date.year}` }))
    .sort((a, b) => b.data.date.key.localeCompare(a.data.date.key) || b.id.localeCompare(a.id));
}

/** The next workshop that has not taken place yet, if any. */
export async function getNextWorkshop(): Promise<Workshop | undefined> {
  return (await getWorkshops()).filter((w) => !w.data.cancelled && !isPast(w.data.end ?? w.data.date)).pop();
}

/** All awards, the most recent first. */
export async function getAwards(): Promise<Award[]> {
  const all = await getCollection('awards');
  return all
    .map((a) => ({ ...a, year: a.data.date.year, title: `Karl-Heinz Höhne Award ${a.data.date.year}` }))
    .sort((a, b) => b.year - a.year);
}

/** content/awards/index.md: about the award and the current call. */
export async function getAwardInfo() {
  const info = await getEntry('awardInfo', 'index');
  if (!info) throw new Error('content/awards/index.md is missing');
  const call = info.data.call;
  return { ...info, open: !isPast(call.deadline) };
}
