import { z } from "astro/zod";

const text = z.string().trim().min(1);
const url = z.string().url();

const job = z.object({
  company: text,
  title: text,
  place: text.optional(),
  start: z.string().regex(/^\d{4}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}$/).nullable(),
  summary: text.optional(),
  groups: z.array(z.object({ title: text, bullets: z.array(text).min(1) })).min(1),
});

const project = z.object({
  name: text,
  summary: text,
  stack: z.array(text).min(1),
  links: z.array(z.object({ label: text, url })).min(1),
});

export const profileSchema = z.object({
  name: text,
  role: text,
  hero: z.object({ headline: text, sentence: text }),
  contact: z.object({
    email: z.string().email(),
    linkedin: url,
    github: url,
    resume: text,
    location: z.object({ base: text, openTo: z.array(text) }),
  }),
  work: z.array(job).min(1),
  projects: z.array(project).min(1),
  skills: z.array(z.object({ title: text, items: z.array(text).min(1) })).min(1),
  education: z.object({ school: text, degree: text, years: text, notes: z.array(text) }),
  meta: z.object({ title: text, description: text }),
});

export type Profile = z.infer<typeof profileSchema>;
export type Job = Profile["work"][number];
export type Project = Profile["projects"][number];
