# www.fg-medvis.de

Website of the GI work group _Visual Computing in Biology and Medicine_, built with [Astro](https://astro.build) and
published with GitHub Pages.

## Updating content

Everything you edit lives in `content/`; the code in `src/` rarely needs to change. Text in Markdown files and in
YAML values may contain Markdown links: `[GI](https://gi.de)`.

| What                                            | Where                                                   |
| ----------------------------------------------- | ------------------------------------------------------- |
| Home page texts, footer links, list-page intros | `content/site.yaml`                                     |
| A workshop                                      | `content/workshops/YEAR.md`                             |
| An award year (winners, photos, jury)           | `content/awards/YEAR.md`                                |
| About the award, and the current call           | `content/awards/index.md`                               |
| Committee, former speakers, speakers' contact   | `content/committee.yaml`                                |
| Member count, in memoriam                       | `content/members.yaml`                                  |
| About (mission, history, membership)            | `content/pages/about.md`                                |
| Legal notice, privacy policy                    | `content/pages/imprint.md`, `privacy.md`                |
| Images                                          | `content/images/` (`award/`, `workshop/`, `committee/`) |
| PDFs (papers, programmes, call documents)       | `content/files/`, published at `/files/…`               |

Images and PDFs are referred to by their path below `content/images/` or `content/files/`, e.g.
`image: award/medvis-2026-p1.png` or `pdf: award/medvis-2004-oeltze.pdf`. In the text of a Markdown file, an image is
included with `![Description](../images/workshop/photo.jpg)` and a PDF linked with `[Programme](/files/workshop/x.pdf)`.
Images are resized and converted automatically; just add the original.

### Adding a workshop

Create `content/workshops/2027.md` (for a second meeting in a year: `2027a.md`, `2027b.md`). The easiest way is to copy
the previous one. Only `date` is required:

```markdown
---
title: MedVis & BioVis Workshop 2027 # optional; default "MedVis Workshop 2027"
date: 2027-09-15
end: 2027-09-16 # optional, for meetings over several days
location: '[University of Somewhere](https://example.org)'
organizers: A. Person and B. Person
cancelled: true # only if it was cancelled
---

## Programme

### 10:00–11:30 – Session 1

- Speaker, Affiliation\
  Title of the talk
```

A date may also be just a month (`2027-09`) or a year (`2027`). As long as the date lies in the future, the workshop
is shown as _Next workshop_ on the home page and marked _Upcoming_ in the list; if it has no text yet, its page says
that the programme will be announced.

### A new award call and the winners

1. **Call:** in `content/awards/index.md`, update `call:` – year, deadline, notification date, jury, and the documents
   (put the PDFs in `content/files/award-call/`). Until the deadline has passed, the call is shown as open on the home
   page and at the top of the award page. Afterwards, the award page shows the year in `nextCall` instead (set it to
   the year of the next call), together with the documents of the last call.
2. **Winners:** copy the latest `content/awards/YEAR.md` to the new year and fill in date, location, winners (with
   `place`, `name`, `affiliation`, a `photo` of them at the ceremony, an `image` of their work, and their `works` with
   `url` or `pdf`) and the jury (`Name (Chair), Affiliation`). The `cover` group photo appears in the list of all
   awards and at the top of the award page; other photos go under `photos`, and `photoCredit` names the photographer.
   The text below the front matter describes the event (`lang: de` if it is in German).

### Checks

The build checks every file in `content/` and stops with a message naming the file, the field and the problem, e.g.
`content/awards/2026.md … winners[0].image: there is no file content/images/award/x.png` or
`date: must be a year (2026), month (2026-09) or day (2026-09-16)`. The allowed fields are defined in
`src/content.config.ts` (Markdown files) and `src/lib/content.ts` (YAML files).

## Working locally

Needs only [Node.js](https://nodejs.org/) 24 LTS (on Windows: `winget install OpenJS.NodeJS.LTS`). Once, after
cloning:

```sh
npm ci
```

In VS Code, accept the recommended extensions when asked, then use **Terminal → Run Task…** (**Ctrl+Shift+B** starts
the live preview):

| Task                | Command          | What it does                                      |
| ------------------- | ---------------- | ------------------------------------------------- |
| Preview site (live) | `npm start`      | opens the site in the browser, updates on save    |
| Build site          | `npm run build`  | the production site in `dist/`, as published      |
| Format files        | `npm run format` | Prettier (files are also formatted when you save) |

## Structure of the code

| Where                    | What                                                               |
| ------------------------ | ------------------------------------------------------------------ |
| `src/pages/`             | one file per page or page type (e.g. `workshops/[id].astro`)       |
| `src/layouts/Base.astro` | header, footer and everything in `<head>`                          |
| `src/components/`        | small parts used on several pages                                  |
| `src/styles/global.css`  | all styles; colors and fonts are set at the top, with a dark theme |
| `src/lib/`               | reading and checking the content                                   |
| `public/`                | files copied unchanged (`CNAME`, `robots.txt`)                     |

## Deployment

Every push to `master` runs `.github/workflows/deploy.yml`: it builds the site and publishes `dist/` to the
`gh-pages` branch, which GitHub Pages serves (Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`). The
site is also rebuilt every Monday, so that the next workshop and the state of the award call follow the calendar.
