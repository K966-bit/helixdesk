import { BookOpenText, Search } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import {
  listPublishedKnowledgeBaseArticles,
  listPublishedKnowledgeBaseTags,
} from "@/lib/knowledge-base/articles";

type KnowledgeBaseIndexPageProps = {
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

export default async function KnowledgeBaseIndexPage({
  searchParams,
}: KnowledgeBaseIndexPageProps) {
  const params = await searchParams;
  const query = readSingleValue(params.query)?.trim() ?? null;
  const tag = readSingleValue(params.tag)?.trim() ?? null;
  const [articles, tags] = await Promise.all([
    listPublishedKnowledgeBaseArticles({ query, tag }),
    listPublishedKnowledgeBaseTags(),
  ]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.95),_rgba(244,241,235,0.95)_45%,_rgba(236,232,224,0.98)_100%)] text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[1240px] flex-col px-4 pb-16 pt-8 sm:px-6 lg:px-10">
        <header className="dashboard-panel overflow-hidden px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                HelixDesk Help Center
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-slate-900">
                Knowledge base
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Browse published guides, troubleshooting notes, and operational answers before you raise a new support ticket.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                variant="outline"
                className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
              >
                <Link href="/">Back to home</Link>
              </Button>
            </div>
          </div>

          <form action="/kb" className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="dashboard-command flex h-12 flex-1 items-center gap-3 rounded-2xl px-4">
              <Search className="size-4 text-slate-500" aria-hidden="true" />
              <input
                type="search"
                name="query"
                defaultValue={query ?? ""}
                placeholder="Search titles, summaries, or article content"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            {tag ? <input type="hidden" name="tag" value={tag} /> : null}
            <Button className="bg-[#24211e] text-white hover:bg-[#161412]">Search Articles</Button>
          </form>

          {tags.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/kb"
                className={`inline-flex rounded-full border px-3 py-1.5 text-[12px] font-medium ${
                  !tag
                    ? "border-stone-800/90 bg-[#24211e] text-white"
                    : "border-slate-200 bg-white/90 text-slate-700 hover:bg-stone-50"
                }`}
              >
                All topics
              </Link>
              {tags.map((entry) => (
                <Link
                  key={entry}
                  href={`/kb?tag=${encodeURIComponent(entry)}`}
                  className={`inline-flex rounded-full border px-3 py-1.5 text-[12px] font-medium ${
                    tag === entry
                      ? "border-stone-800/90 bg-[#24211e] text-white"
                      : "border-slate-200 bg-white/90 text-slate-700 hover:bg-stone-50"
                  }`}
                >
                  {entry}
                </Link>
              ))}
            </div>
          ) : null}
        </header>

        <section className="mt-6">
          {articles.length === 0 ? (
            <EmptyState
              title="No published articles found"
              description={
                query || tag
                  ? "Try adjusting the search term or topic filter."
                  : "Published support guides will appear here once the knowledge base is populated."
              }
              icon={BookOpenText}
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {articles.map((article) => (
                <article key={article.id} className="dashboard-panel overflow-hidden p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                      Published
                    </span>
                    {article.tags.slice(0, 3).map((entry) => (
                      <span
                        key={`${article.id}-${entry}`}
                        className="inline-flex rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700"
                      >
                        {entry}
                      </span>
                    ))}
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900 text-safe-wrap">
                    {article.title}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600 text-safe-wrap">
                    {article.summary || article.content.slice(0, 180)}
                    {article.summary || article.content.length <= 180 ? "" : "..."}
                  </p>
                  <div className="mt-5">
                    <Button
                      asChild
                      variant="outline"
                      className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
                    >
                      <Link href={`/kb/${article.slug}`}>Read article</Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
