import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const knowledgeBaseArticleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Title must be at least 4 characters.")
    .max(160, "Title must be 160 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugPattern, "Slug must use lowercase letters, numbers, and hyphens only."),
  summary: z
    .string()
    .trim()
    .max(320, "Summary must be 320 characters or fewer.")
    .optional(),
  content: z
    .string()
    .trim()
    .min(20, "Content must be at least 20 characters.")
    .max(20000, "Content is too long."),
  tagsText: z
    .string()
    .trim()
    .max(240, "Tags must be 240 characters or fewer.")
    .optional(),
  status: z.enum(["draft", "published"]),
});

export const updateKnowledgeBaseArticleSchema = knowledgeBaseArticleSchema.extend({
  articleId: z.uuid("Invalid article id."),
});

export const toggleKnowledgeBaseArticlePublishSchema = z.object({
  articleId: z.uuid("Invalid article id."),
  nextState: z.enum(["draft", "published"]),
});

export type KnowledgeBaseArticleInput = z.infer<typeof knowledgeBaseArticleSchema>;
export type UpdateKnowledgeBaseArticleInput = z.infer<typeof updateKnowledgeBaseArticleSchema>;
export type ToggleKnowledgeBaseArticlePublishInput = z.infer<
  typeof toggleKnowledgeBaseArticlePublishSchema
>;
