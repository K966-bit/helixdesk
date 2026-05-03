"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  createKnowledgeBaseArticle,
  setKnowledgeBaseArticlePublishedState,
  updateKnowledgeBaseArticle,
} from "@/lib/knowledge-base/articles";
import { requireRole } from "@/lib/auth/guards";
import {
  knowledgeBaseArticleSchema,
  toggleKnowledgeBaseArticlePublishSchema,
  updateKnowledgeBaseArticleSchema,
} from "@/lib/validations/knowledge-base";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function getAdminKbUrl(params: {
  notice?: string;
  error?: string;
  edit?: string;
  query?: string;
} = {}): string {
  const search = new URLSearchParams();

  if (params.notice) {
    search.set("notice", params.notice);
  }

  if (params.error) {
    search.set("error", params.error);
  }

  if (params.edit) {
    search.set("edit", params.edit);
  }

  if (params.query) {
    search.set("query", params.query);
  }

  const queryString = search.toString();
  return queryString ? `/admin/kb?${queryString}` : "/admin/kb";
}

export async function createKnowledgeBaseArticleAction(formData: FormData) {
  const adminProfile = await requireRole("admin");

  const parsed = knowledgeBaseArticleSchema.safeParse({
    title: readValue(formData.get("title")),
    slug: readValue(formData.get("slug")),
    summary: readValue(formData.get("summary")) || undefined,
    content: readValue(formData.get("content")),
    tagsText: readValue(formData.get("tagsText")) || undefined,
    status: readValue(formData.get("status")),
  });

  if (!parsed.success) {
    redirect(
      getAdminKbUrl({
        error: parsed.error.issues[0]?.message ?? "Invalid article input.",
      }),
    );
  }

  const result = await createKnowledgeBaseArticle({
    actor: adminProfile,
    input: parsed.data,
  });

  if (!result.ok) {
    redirect(getAdminKbUrl({ error: result.message }));
  }

  revalidatePath("/admin/kb");
  revalidatePath("/kb");
  revalidatePath(`/kb/${result.data.slug}`);

  redirect(getAdminKbUrl({ notice: result.message }));
}

export async function updateKnowledgeBaseArticleAction(formData: FormData) {
  const adminProfile = await requireRole("admin");
  const editId = readValue(formData.get("articleId"));

  const parsed = updateKnowledgeBaseArticleSchema.safeParse({
    articleId: editId,
    title: readValue(formData.get("title")),
    slug: readValue(formData.get("slug")),
    summary: readValue(formData.get("summary")) || undefined,
    content: readValue(formData.get("content")),
    tagsText: readValue(formData.get("tagsText")) || undefined,
    status: readValue(formData.get("status")),
  });

  if (!parsed.success) {
    redirect(
      getAdminKbUrl({
        error: parsed.error.issues[0]?.message ?? "Invalid article input.",
        edit: editId || undefined,
      }),
    );
  }

  const result = await updateKnowledgeBaseArticle({
    actor: adminProfile,
    input: parsed.data,
  });

  if (!result.ok) {
    redirect(
      getAdminKbUrl({
        error: result.message,
        edit: editId || undefined,
      }),
    );
  }

  revalidatePath("/admin/kb");
  revalidatePath("/kb");
  revalidatePath(`/kb/${result.data.slug}`);

  redirect(getAdminKbUrl({ notice: result.message }));
}

export async function toggleKnowledgeBaseArticlePublishAction(formData: FormData) {
  const adminProfile = await requireRole("admin");
  const query = readValue(formData.get("query")) || undefined;

  const parsed = toggleKnowledgeBaseArticlePublishSchema.safeParse({
    articleId: readValue(formData.get("articleId")),
    nextState: readValue(formData.get("nextState")),
  });

  if (!parsed.success) {
    redirect(
      getAdminKbUrl({
        error: parsed.error.issues[0]?.message ?? "Invalid publish request.",
        query,
      }),
    );
  }

  const result = await setKnowledgeBaseArticlePublishedState({
    actor: adminProfile,
    input: parsed.data,
  });

  if (!result.ok) {
    redirect(getAdminKbUrl({ error: result.message, query }));
  }

  revalidatePath("/admin/kb");
  revalidatePath("/kb");
  revalidatePath(`/kb/${result.data.slug}`);

  redirect(getAdminKbUrl({ notice: result.message, query }));
}
