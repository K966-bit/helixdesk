import "server-only";

import type { AppProfile } from "@/lib/auth/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  KnowledgeBaseArticleInput,
  ToggleKnowledgeBaseArticlePublishInput,
  UpdateKnowledgeBaseArticleInput,
} from "@/lib/validations/knowledge-base";

type ActionResult<T> =
  | { ok: true; data: T; message: string }
  | { ok: false; message: string };

type KnowledgeBaseArticleRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  content: string;
  tags: string[] | null;
  is_published: boolean | null;
  published_at: string | null;
  author_id: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type KnowledgeBaseArticle = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  content: string;
  tags: string[];
  isPublished: boolean;
  publishedAt: string | null;
  authorId: string | null;
  createdAt: string;
  updatedAt: string;
};

const articleSelect =
  "id,slug,title,summary,content,tags,is_published,published_at,author_id,created_at,updated_at";

function mapArticleRow(row: KnowledgeBaseArticleRow): KnowledgeBaseArticle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary ?? null,
    content: row.content,
    tags: Array.isArray(row.tags) ? row.tags : [],
    isPublished: row.is_published ?? false,
    publishedAt: row.published_at ?? null,
    authorId: row.author_id ?? null,
    createdAt: row.created_at ?? new Date(0).toISOString(),
    updatedAt: row.updated_at ?? new Date(0).toISOString(),
  };
}

function parseTagList(rawValue: string | undefined): string[] {
  if (!rawValue) {
    return [];
  }

  return Array.from(
    new Set(
      rawValue
        .split(",")
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean),
    ),
  );
}

async function writeKnowledgeBaseAuditLog({
  actorId,
  action,
  article,
}: {
  actorId: string;
  action: string;
  article: Pick<KnowledgeBaseArticle, "id" | "slug" | "title" | "isPublished">;
}) {
  const adminClient = createSupabaseAdminClient();

  await adminClient.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: "knowledge_base_article",
    entity_id: article.id,
    metadata: {
      slug: article.slug,
      title: article.title,
      isPublished: article.isPublished,
    },
  });
}

export async function listPublishedKnowledgeBaseArticles({
  query,
  tag,
}: {
  query?: string | null;
  tag?: string | null;
} = {}): Promise<KnowledgeBaseArticle[]> {
  const adminClient = createSupabaseAdminClient();
  const trimmedQuery = query?.trim() ?? "";
  const trimmedTag = tag?.trim().toLowerCase() ?? "";

  let builder = adminClient
    .from("knowledge_base_articles")
    .select(articleSelect)
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .order("updated_at", { ascending: false });

  if (trimmedQuery) {
    builder = builder.or(
      `title.ilike.%${trimmedQuery}%,summary.ilike.%${trimmedQuery}%,content.ilike.%${trimmedQuery}%`,
    );
  }

  if (trimmedTag) {
    builder = builder.contains("tags", [trimmedTag]);
  }

  const { data, error } = await builder;

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to load knowledge base articles.");
  }

  return (data as KnowledgeBaseArticleRow[]).map(mapArticleRow);
}

export async function listPublishedKnowledgeBaseTags(): Promise<string[]> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("knowledge_base_articles")
    .select("tags")
    .eq("is_published", true);

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to load knowledge base tags.");
  }

  const tagSet = new Set<string>();

  (data as Array<{ tags: string[] | null }>).forEach((row) => {
    (row.tags ?? []).forEach((tag) => {
      if (tag?.trim()) {
        tagSet.add(tag.trim().toLowerCase());
      }
    });
  });

  return Array.from(tagSet).sort((left, right) => left.localeCompare(right));
}

export async function getPublishedKnowledgeBaseArticleBySlug(
  slug: string,
): Promise<KnowledgeBaseArticle | null> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("knowledge_base_articles")
    .select(articleSelect)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapArticleRow(data as KnowledgeBaseArticleRow) : null;
}

export async function listKnowledgeBaseArticlesForAdmin({
  query,
}: {
  query?: string | null;
} = {}): Promise<KnowledgeBaseArticle[]> {
  const adminClient = createSupabaseAdminClient();
  const trimmedQuery = query?.trim() ?? "";

  let builder = adminClient
    .from("knowledge_base_articles")
    .select(articleSelect)
    .order("updated_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (trimmedQuery) {
    builder = builder.or(
      `title.ilike.%${trimmedQuery}%,slug.ilike.%${trimmedQuery}%,summary.ilike.%${trimmedQuery}%`,
    );
  }

  const { data, error } = await builder;

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to load knowledge base articles.");
  }

  return (data as KnowledgeBaseArticleRow[]).map(mapArticleRow);
}

export async function getKnowledgeBaseArticleByIdForAdmin(
  articleId: string,
): Promise<KnowledgeBaseArticle | null> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("knowledge_base_articles")
    .select(articleSelect)
    .eq("id", articleId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapArticleRow(data as KnowledgeBaseArticleRow) : null;
}

export async function createKnowledgeBaseArticle({
  actor,
  input,
}: {
  actor: AppProfile;
  input: KnowledgeBaseArticleInput;
}): Promise<ActionResult<KnowledgeBaseArticle>> {
  const adminClient = createSupabaseAdminClient();
  const slug = input.slug.trim().toLowerCase();

  const { data: existingArticle } = await adminClient
    .from("knowledge_base_articles")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existingArticle) {
    return { ok: false, message: "Another article already uses that slug." };
  }

  const isPublished = input.status === "published";
  const publishedAt = isPublished ? new Date().toISOString() : null;

  const { data, error } = await adminClient
    .from("knowledge_base_articles")
    .insert({
      slug,
      title: input.title.trim(),
      summary: input.summary?.trim() || null,
      content: input.content.trim(),
      tags: parseTagList(input.tagsText),
      is_published: isPublished,
      published_at: publishedAt,
      author_id: actor.id,
    })
    .select(articleSelect)
    .single();

  if (error || !data) {
    return { ok: false, message: error?.message ?? "Unable to create article." };
  }

  const article = mapArticleRow(data as KnowledgeBaseArticleRow);

  await writeKnowledgeBaseAuditLog({
    actorId: actor.id,
    action: "knowledge_base_article_created",
    article,
  });

  return {
    ok: true,
    data: article,
    message: article.isPublished ? "Article created and published." : "Draft article created.",
  };
}

export async function updateKnowledgeBaseArticle({
  actor,
  input,
}: {
  actor: AppProfile;
  input: UpdateKnowledgeBaseArticleInput;
}): Promise<ActionResult<KnowledgeBaseArticle>> {
  const adminClient = createSupabaseAdminClient();
  const slug = input.slug.trim().toLowerCase();

  const { data: existingArticle } = await adminClient
    .from("knowledge_base_articles")
    .select("id")
    .eq("slug", slug)
    .neq("id", input.articleId)
    .maybeSingle();

  if (existingArticle) {
    return { ok: false, message: "Another article already uses that slug." };
  }

  const { data: currentArticle, error: currentError } = await adminClient
    .from("knowledge_base_articles")
    .select(articleSelect)
    .eq("id", input.articleId)
    .maybeSingle();

  if (currentError || !currentArticle) {
    return { ok: false, message: currentError?.message ?? "Article not found." };
  }

  const current = mapArticleRow(currentArticle as KnowledgeBaseArticleRow);
  const isPublished = input.status === "published";
  const publishedAt =
    isPublished
      ? current.publishedAt ?? new Date().toISOString()
      : null;

  const { data, error } = await adminClient
    .from("knowledge_base_articles")
    .update({
      slug,
      title: input.title.trim(),
      summary: input.summary?.trim() || null,
      content: input.content.trim(),
      tags: parseTagList(input.tagsText),
      is_published: isPublished,
      published_at: publishedAt,
    })
    .eq("id", input.articleId)
    .select(articleSelect)
    .single();

  if (error || !data) {
    return { ok: false, message: error?.message ?? "Unable to update article." };
  }

  const article = mapArticleRow(data as KnowledgeBaseArticleRow);

  await writeKnowledgeBaseAuditLog({
    actorId: actor.id,
    action: "knowledge_base_article_updated",
    article,
  });

  return {
    ok: true,
    data: article,
    message: article.isPublished ? "Article updated and published." : "Draft article updated.",
  };
}

export async function setKnowledgeBaseArticlePublishedState({
  actor,
  input,
}: {
  actor: AppProfile;
  input: ToggleKnowledgeBaseArticlePublishInput;
}): Promise<ActionResult<KnowledgeBaseArticle>> {
  const adminClient = createSupabaseAdminClient();
  const publishArticle = input.nextState === "published";

  const { data, error } = await adminClient
    .from("knowledge_base_articles")
    .update({
      is_published: publishArticle,
      published_at: publishArticle ? new Date().toISOString() : null,
    })
    .eq("id", input.articleId)
    .select(articleSelect)
    .single();

  if (error || !data) {
    return { ok: false, message: error?.message ?? "Unable to update article status." };
  }

  const article = mapArticleRow(data as KnowledgeBaseArticleRow);

  await writeKnowledgeBaseAuditLog({
    actorId: actor.id,
    action: publishArticle
      ? "knowledge_base_article_published"
      : "knowledge_base_article_unpublished",
    article,
  });

  return {
    ok: true,
    data: article,
    message: publishArticle ? "Article published." : "Article moved back to draft.",
  };
}
