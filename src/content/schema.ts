import { z } from "astro/zod";

const text = z.string().trim().min(1);
const url = z.url();

const job = z.strictObject({
  company: text,
  title: text,
  place: text.optional(),
  start: z.string().regex(/^\d{4}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}$/).nullable(),
  summary: text.optional(),
  groups: z.array(z.strictObject({ title: text, bullets: z.array(text).min(1) })).min(1),
});

const project = z.strictObject({
  name: text,
  summary: text,
  stack: z.array(text).min(1),
  links: z.array(z.strictObject({ label: text, url })).min(1),
});

export const profileSchema = z.strictObject({
  name: text,
  role: text,
  hero: z.strictObject({ sentence: text }),
  contact: z.strictObject({
    email: z.email(),
    linkedin: url,
    github: url,
    resume: text,
    location: z.strictObject({ base: text, openTo: z.array(text) }),
  }),
  work: z.array(job).min(1),
  projects: z.array(project).min(1),
  skills: z.array(z.strictObject({ title: text, items: z.array(text).min(1) })).min(1),
  education: z.strictObject({ school: text, degree: text, years: text, notes: z.array(text) }),
  meta: z.strictObject({ title: text, description: text }),
});

export type Profile = z.infer<typeof profileSchema>;
export type Job = Profile["work"][number];
export type Project = Profile["projects"][number];
