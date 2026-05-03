import { BookOpenText, CheckCircle2, ExternalLink, Search, TriangleAlert } from "lucide-react";
import Link from "next/link";

import {
  createKnowledgeBaseArticleAction,
  toggleKnowledgeBaseArticlePublishAction,
  updateKnowledgeBaseArticleAction,
} from "@/app/(dashboard)/admin/kb/actions";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { formatDateTimeForUser } from "@/lib/auth/user-preferences";
import { getUserPreferences } from "@/lib/auth/user-preferences-store";
import {
  getKnowledgeBaseArticleByIdForAdmin,
  listKnowledgeBaseArticlesForAdmin,
} from "@/lib/knowledge-base/articles";
import { cn } from "@/lib/utils";

type AdminKnowledgeBasePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readSingleValue(value: string | string[] | undefined): string | null {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

const inputClassName =
  "dashboard-command h-11 w-full rounded-xl px-4 text-sm text-slate-900 outline-none ring-black/8 transition-all duration-200 placeholder:text-slate-400 hover:border-stone-400 focus:border-stone-400 focus:ring-[3px]";

export default async function AdminKnowledgeBasePage({
  searchParams,
}: AdminKnowledgeBasePageProps) {
  const profile = await requireRole("admin");
  const preferences = await getUserPreferences(profile.id);
  const params = await searchParams;
  const notice = readSingleValue(params.notice);
  const error = readSingleValue(params.error);
  const query = readSingleValue(params.query)?.trim() ?? null;
  const editId = readSingleValue(params.edit);
  const articles = await listKnowledgeBaseArticlesForAdmin({ query });
  const editingArticle = editId
    ? await getKnowledgeBaseArticleByIdForAdmin(editId)
    : null;
  const publishedCount = articles.filter((article) => article.isPublished).length;
  const draftCount = articles.length - publishedCount;
  const allTags = Array.from(
    new Set(articles.flatMap((article) => article.tags)),
  ).sort((left, right) => left.localeCompare(right));
  const isEditing = Boolean(editingArticle);

  return (
    <div className="space-y-6">
      <section className="dashboard-panel overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Admin Control
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[0.01em] text-slate-900 sm:text-[2rem]">
              Knowledge base publishing
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Publish guided answers, product notes, and support runbooks that requesters can browse before opening new tickets.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Total Articles
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{articles.length}</p>
              </div>
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Published
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{publishedCount}</p>
              </div>
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Drafts
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{draftCount}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              asChild
              variant="outline"
              className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
            >
              <Link href="/kb">
                <ExternalLink className="size-4" aria-hidden="true" />
                Open Public KB
              </Link>
            </Button>
            {isEditing ? (
              <Button
                asChild
                variant="outline"
                className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
              >
                <Link href="/admin/kb">Create New Article</Link>
              </Button>
            ) : null}
          </div>
        </div>

        {notice ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 shadow-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="leading-6">{notice}</p>
          </div>
        ) : null}

        {error ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="leading-6">{error}</p>
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <section className="dashboard-panel overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {isEditing ? "Edit Article" : "Create Article"}
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              {isEditing ? editingArticle?.title ?? "Update article" : "Draft a new article"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Use clear titles, searchable slugs, and concise summaries so support answers stay easy to find.
            </p>
          </div>

          <form
            action={isEditing ? updateKnowledgeBaseArticleAction : createKnowledgeBaseArticleAction}
            className="space-y-5 p-6"
          >
            {isEditing ? <input type="hidden" name="articleId" value={editingArticle?.id ?? ""} /> : null}

            <div className="space-y-2">
              <label htmlFor="kb-title" className="block text-sm font-medium text-foreground">
                Title
              </label>
              <input
                id="kb-title"
                name="title"
                required
                maxLength={160}
                defaultValue={editingArticle?.title ?? ""}
                className={inputClassName}
                placeholder="Resetting your HelixDesk password"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="kb-slug" className="block text-sm font-medium text-foreground">
                Slug
              </label>
              <input
                id="kb-slug"
                name="slug"
                required
                maxLength={160}
                defaultValue={editingArticle?.slug ?? ""}
                className={inputClassName}
                placeholder="resetting-your-helixdesk-password"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="kb-summary" className="block text-sm font-medium text-foreground">
                Summary
              </label>
              <textarea
                id="kb-summary"
                name="summary"
                rows={3}
                maxLength={320}
                defaultValue={editingArticle?.summary ?? ""}
                className={cn(inputClassName, "h-auto min-h-24 resize-none py-3")}
                placeholder="A quick guide to the first-login reset flow for requesters and agents."
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="kb-content" className="block text-sm font-medium text-foreground">
                Content
              </label>
              <textarea
                id="kb-content"
                name="content"
                rows={12}
                required
                defaultValue={editingArticle?.content ?? ""}
                className={cn(inputClassName, "h-auto min-h-64 resize-y py-3")}
                placeholder="Write the full article here."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <div className="space-y-2">
                <label htmlFor="kb-tags" className="block text-sm font-medium text-foreground">
                  Tags / categories
                </label>
                <input
                  id="kb-tags"
                  name="tagsText"
                  defaultValue={editingArticle?.tags.join(", ") ?? ""}
                  className={inputClassName}
                  placeholder="passwords, onboarding, requester"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="kb-status" className="block text-sm font-medium text-foreground">
                  Status
                </label>
                <select
                  id="kb-status"
                  name="status"
                  defaultValue={editingArticle?.isPublished ? "published" : "draft"}
                  className={inputClassName}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            {allTags.length > 0 ? (
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Existing tags
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {allTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]">
                {isEditing ? "Update Article" : "Create Article"}
              </Button>
              {isEditing ? (
                <Button
                  asChild
                  variant="outline"
                  className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
                >
                  <Link href="/admin/kb">Cancel Editing</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="dashboard-panel overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Article Registry
              </p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">Knowledge base articles</h3>
              <p className="mt-1 text-sm text-slate-600">
                Search existing drafts and published articles, then refine or change publication state.
              </p>
            </div>

            <form action="/admin/kb" className="flex w-full max-w-md items-center gap-2 sm:w-auto">
              <div className="dashboard-command flex h-11 flex-1 items-center gap-2 rounded-xl px-3">
                <Search className="size-4 text-slate-500" aria-hidden="true" />
                <input
                  type="search"
                  name="query"
                  defaultValue={query ?? ""}
                  placeholder="Search by title, slug, or summary"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
              >
                Search
              </Button>
            </form>
          </div>

          {articles.length === 0 ? (
            <EmptyState
              title={query ? "No articles matched that search" : "No knowledge base articles yet"}
              description={
                query
                  ? `No knowledge base articles matched "${query}". Try a broader title or summary search.`
                  : "Create the first article to give requesters self-service guidance before they open tickets."
              }
              icon={BookOpenText}
              className="rounded-none border-0 shadow-none"
            />
          ) : (
            <div className="dashboard-data-table overflow-x-auto rounded-none border-0 shadow-none">
              <table className="min-w-full text-sm">
                <thead className="dashboard-table-head border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-4 w-[32%]">Article</th>
                    <th className="px-5 py-4 w-[18%]">Tags</th>
                    <th className="px-5 py-4 w-[12%]">Status</th>
                    <th className="px-5 py-4 w-[16%]">Updated</th>
                    <th className="px-5 py-4 text-right w-[22%]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/85">
                  {articles.map((article) => (
                    <tr key={article.id} className="dashboard-table-row align-middle">
                      <td className="px-5 py-4">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 text-safe-wrap">{article.title}</p>
                          <p className="mt-1 text-[12px] text-slate-600 text-safe-wrap break-all">
                            /kb/{article.slug}
                          </p>
                          <p className="mt-1 text-[12px] leading-5 text-slate-500 text-safe-wrap">
                            {article.summary || "No summary added yet."}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {article.tags.length > 0 ? (
                            article.tags.map((tag) => (
                              <span
                                key={`${article.id}-${tag}`}
                                className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                              >
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-[12px] text-slate-500">No tags</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]",
                            article.isPublished
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-slate-200 bg-slate-100 text-slate-500",
                          )}
                        >
                          {article.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[12px] text-slate-600">
                        {formatDateTimeForUser(article.updatedAt, preferences)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
                          >
                            <Link href={`/admin/kb?edit=${article.id}${query ? `&query=${encodeURIComponent(query)}` : ""}`}>
                              Edit
                            </Link>
                          </Button>
                          {article.isPublished ? (
                            <Button
                              asChild
                              size="sm"
                              variant="outline"
                              className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
                            >
                              <Link href={`/kb/${article.slug}`}>View</Link>
                            </Button>
                          ) : null}
                          <form action={toggleKnowledgeBaseArticlePublishAction}>
                            <input type="hidden" name="articleId" value={article.id} />
                            <input
                              type="hidden"
                              name="nextState"
                              value={article.isPublished ? "draft" : "published"}
                            />
                            <input type="hidden" name="query" value={query ?? ""} />
                            <Button
                              size="sm"
                              variant={article.isPublished ? "outline" : "default"}
                              className={
                                article.isPublished
                                  ? "border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
                                  : "bg-[#24211e] text-white hover:bg-[#161412]"
                              }
                            >
                              {article.isPublished ? "Unpublish" : "Publish"}
                            </Button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
