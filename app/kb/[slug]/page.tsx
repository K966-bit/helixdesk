import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getPublishedKnowledgeBaseArticleBySlug } from "@/lib/knowledge-base/articles";

type KnowledgeBaseArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function KnowledgeBaseArticlePage({
  params,
}: KnowledgeBaseArticlePageProps) {
  const { slug } = await params;
  const article = await getPublishedKnowledgeBaseArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.95),_rgba(244,241,235,0.95)_45%,_rgba(236,232,224,0.98)_100%)] text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[980px] flex-col px-4 pb-16 pt-8 sm:px-6 lg:px-10">
        <div className="dashboard-panel overflow-hidden p-6 sm:p-7">
          <Button
            asChild
            variant="outline"
            className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
          >
            <Link href="/kb">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to knowledge base
            </Link>
          </Button>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.02em] text-slate-900 text-safe-wrap">
            {article.title}
          </h1>

          {article.summary ? (
            <p className="mt-4 text-base leading-7 text-slate-600 text-safe-wrap">{article.summary}</p>
          ) : null}

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white/80 px-5 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.88)]">
            <div className="prose prose-slate max-w-none whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {article.content}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
