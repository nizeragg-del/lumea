import { z } from 'zod';

export const BlockSchema = z.object({
  id: z.string(),
  type: z.string(),
  settings: z.record(z.string(), z.any()).default({}),
});

export type Block = z.infer<typeof BlockSchema>;

export const SectionSchema = z.object({
  id: z.string(),
  type: z.string(),
  settings: z.record(z.string(), z.any()).default({}),
  blocks: z.array(BlockSchema).default([]),
});

export type Section = z.infer<typeof SectionSchema>;

export const PageContentSchema = z.object({
  sections: z.array(SectionSchema).default([]),
});

export type PageContent = z.infer<typeof PageContentSchema>;

// Shared interface for component registration
export interface ComponentDefinition {
  type: string;
  name: string;
  icon?: string;
  category?: string;
  defaultSettings: Record<string, any>;
}
