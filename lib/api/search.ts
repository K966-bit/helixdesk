"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { GlobalSearchResult } from "@/lib/api/search-types";

export async function globalPlatformSearch(query: string): Promise<GlobalSearchResult[]> {
  const supabase = await createSupabaseServerClient();
  const searchPattern = `%${query}%`;
  
  const results: GlobalSearchResult[] = [];
  
  // Search tickets (by subject)
  const { data: tickets } = await supabase
    .from("tickets")
    .select("id, ticket_number, subject, description")
    .ilike("subject", searchPattern)
    .limit(3);
    
  if (tickets) {
      tickets.forEach(t => {
         results.push({
             id: t.id,
             type: "ticket",
             title: `Ticket #${t.ticket_number}: ${t.subject}`,
             description: t.description.length > 50 ? t.description.substring(0, 50) + "..." : t.description,
             url: `/tickets/${t.id}`
         })
      });
  }

  // Search users (by full name, email, or system ID)
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, system_id")
    .or(`full_name.ilike.${searchPattern},email.ilike.${searchPattern},system_id.ilike.${searchPattern}`)
    .limit(3);
    
  if (profiles) {
      profiles.forEach(p => {
         results.push({
             id: p.id,
             type: "user",
             title: p.full_name ?? "Unnamed user",
             description: `${String(p.role ?? "user").toUpperCase()} - ${p.email}${p.system_id ? ` - ${p.system_id}` : ""}`,
             url: `/admin/users?query=${encodeURIComponent(p.system_id ?? p.email)}`
         })
      });
  }

  const { data: knowledgeBaseArticles } = await supabase
    .from("knowledge_base_articles")
    .select("id, slug, title, summary")
    .eq("is_published", true)
    .or(`title.ilike.${searchPattern},summary.ilike.${searchPattern}`)
    .limit(3);

  if (knowledgeBaseArticles) {
    knowledgeBaseArticles.forEach((article) => {
      results.push({
        id: article.id,
        type: "knowledge_base",
        title: article.title,
        description: article.summary ?? "Knowledge base article",
        url: `/kb/${article.slug}`,
      });
    });
  }
  
  return results;
}
