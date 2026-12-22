import { z } from "zod";

export const TopicSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  question: z.string().min(1),      // the plate's headline question
  description: z.string().min(1),
  collection: z.string().min(1),
  estimatedMinutes: z.number().int().positive(),
  status: z.enum(["published", "coming-soon"]),
  learningObjectives: z.array(z.string().min(1)),
  relatedTopics: z.array(z.string()),
  plate: z.object({
    size: z.enum(["hero", "tall", "wide", "medium", "small"]),
    stock: z.enum(["paper", "ink", "ochre", "clay", "film"]),
  }),
});

export const CollectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  line: z.string().min(1),
  concepts: z.array(z.object({ name: z.string().min(1), topic: z.string().optional() })).min(1),
});

export type Topic = z.infer<typeof TopicSchema>;
export type TopicStatus = Topic["status"];
export type Collection = z.infer<typeof CollectionSchema>;

// Digital Printouts: rolls of frames. Local JPEGs only, so no external or javascript: URLs reach an <img>.
export const FrameSchema = z.object({
  src: z.string().regex(/^\/images\/[a-z0-9/_-]+\.jpe?g$/i),
  alt: z.string().trim().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().optional(),
});
export const RollSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  caption: z.string().optional(),
  /** The photo that fills the screen before the strip: its place on the roll (from 1; the first if left out), and where to centre the crop. */
  opener: z.object({ frame: z.number().int().min(1), focus: z.string().regex(/^\d+% \d+%$/).optional() }).optional(),
  frames: z.array(FrameSchema).min(1),
});
export const QuoteSchema = z.object({ text: z.string().trim().min(1), by: z.string().min(1), role: z.string().min(1) });
export const DigitalPrintoutsSchema = z.object({
  hero: z.object({ title: z.string().min(1), lede: z.string().min(1), cover: FrameSchema.omit({ alt: true, caption: true }) }),
  quotes: z.array(QuoteSchema).min(1),
  empty: z.string().min(1),
  closing: z.string().min(1),
  rolls: z.array(RollSchema),
});

export type Frame = z.infer<typeof FrameSchema>;
export type Roll = z.infer<typeof RollSchema>;
export type DigitalPrintouts = z.infer<typeof DigitalPrintoutsSchema>;
export type Quote = z.infer<typeof QuoteSchema>;
