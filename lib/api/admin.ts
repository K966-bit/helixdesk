import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminDashboardMetrics = {
  totalActiveTickets: number;
  ticketsResolvedToday: number;
  slaCompliancePercent: number;
  activeAgents: number;
  unassignedTickets: number;
  queueHealth: { label: string; value: number; note: string }[];
  weeklyVolumes: { day: string; value: number }[];
};

export type AuditLogEntry = {
  id: number;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: any;
  created_at: string;
  actor_name: string | null;
  actor_email: string | null;
};

export async function getAuditLogs(limit = 50): Promise<AuditLogEntry[] | null> {
  const supabase = await createSupabaseServerClient();
  
  try {
    const { data, error } = await supabase
      .from("audit_logs")
      .select(`
        *,
        actor:profiles (
          full_name,
          email
        )
      `)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching audit logs:", error.message);
      return null;
    }

    return (data || []).map((log: any) => ({
      ...log,
      actor_name: log.actor?.full_name || null,
      actor_email: log.actor?.email || null,
    }));
  } catch (err) {
    console.error("Unexpected error fetching audit logs:", err);
    return null;
  }
}

export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics | null> {
  const supabase = await createSupabaseServerClient();
  
  try {
    // Active tickets: new, open, pending, in_progress
    const { count: totalActiveTickets, error: activeError } = await supabase
      .from("tickets")
      .select("*", { count: "exact", head: true })
      .in("status", ["new", "open", "pending", "in_progress"]);

    // Tickets resolved today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const { count: ticketsResolvedToday, error: resolvedError } = await supabase
      .from("tickets")
      .select("*", { count: "exact", head: true })
      .in("status", ["resolved", "closed"])
      .gte("resolved_at", startOfDay.toISOString());

    // Active agents (role = agent, is_active = true)
    const { count: activeAgents, error: agentsError } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "agent")
      .eq("is_active", true);

    // Unassigned tickets
    const { count: unassignedTickets, error: unassignedError } = await supabase
      .from("tickets")
      .select("*", { count: "exact", head: true })
      .in("status", ["new", "open"])
      .is("assigned_agent_id", null);
      
    // Calculate real SLA compliance for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: slaTickets, error: slaError } = await supabase
      .from("tickets")
      .select("status, first_response_at, first_response_due_at, resolved_at, resolution_due_at, created_at")
      .gte("created_at", thirtyDaysAgo.toISOString())
      .not("first_response_due_at", "is", null);

    let slaCompliancePercent = 100;
    let breachedCount = 0;
    let healthyCount = 0;
    
    // Weekly volumes
    const volumes: Record<string, number> = {};
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return days[d.getDay()];
    });
    last7Days.forEach(day => volumes[day] = 0);

    const now = new Date();

    if (slaTickets && slaTickets.length > 0) {
      slaTickets.forEach(t => {
        // A ticket is compliant if:
        // 1. It has a first_response_at <= first_response_due_at
        // 2. OR it hasn't been responded to yet but now <= first_response_due_at
        const firstResponseBreached = t.first_response_at 
          ? new Date(t.first_response_at) > new Date(t.first_response_due_at)
          : now > new Date(t.first_response_due_at);

        // A ticket is resolution compliant if:
        // 1. It has a resolved_at <= resolution_due_at
        // 2. OR it hasn't been resolved yet but now <= resolution_due_at
        const resolutionBreached = t.resolved_at
          ? new Date(t.resolved_at) > new Date(t.resolution_due_at)
          : (t.status !== "resolved" && t.status !== "closed" && now > new Date(t.resolution_due_at));
        
        const isHealthy = !firstResponseBreached && !resolutionBreached;
        if (isHealthy) healthyCount++; else breachedCount++;
      });
      
      slaCompliancePercent = Math.round((healthyCount / slaTickets.length) * 1000) / 10;

      // Fill weekly volumes
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      slaTickets.forEach(t => {
        const ticketDate = new Date(t.created_at);
        if (ticketDate >= sevenDaysAgo) {
          const day = days[ticketDate.getDay()];
          if (volumes[day] !== undefined) volumes[day]++;
        }
      });
    }

    const queueHealthData = {
      healthy: slaTickets && slaTickets.length > 0 ? Math.round((healthyCount / slaTickets.length) * 100) : 100,
      breached: slaTickets && slaTickets.length > 0 ? Math.round((breachedCount / slaTickets.length) * 100) : 0,
    };

    const weeklyVolumes = last7Days.map(day => ({
      day,
      value: volumes[day]
    }));

    if (activeError || resolvedError || agentsError || unassignedError || slaError) {
      const errors = {
        active: activeError?.message,
        resolved: resolvedError?.message,
        agents: agentsError?.message,
        unassigned: unassignedError?.message,
        sla: slaError?.message
      };
      console.error("Error fetching admin metrics detail:", JSON.stringify(errors, null, 2));
      return null;
    }

    return {
      totalActiveTickets: totalActiveTickets ?? 0,
      ticketsResolvedToday: ticketsResolvedToday ?? 0,
      slaCompliancePercent,
      activeAgents: activeAgents ?? 0,
      unassignedTickets: unassignedTickets ?? 0,
      queueHealth: [
        { label: "Healthy", value: queueHealthData.healthy, note: "Queues operating within SLA guardrails" },
        { label: "Breached", value: queueHealthData.breached, note: "Active breaches requiring intervention" }
      ],
      weeklyVolumes,
    };
  } catch (err) {
    console.error("Error retrieving admin metrics:", err);
    return null;
  }
}
export type AdminDashboardTicket = {
  id: string;
  ticket_number: number;
  subject: string;
  priority: string;
  status: string;
  assigned_agent_id: string | null;
  agent_name: string | null;
  created_at: string;
};

export async function getAdminOverviewTickets(limit = 10): Promise<AdminDashboardTicket[] | null> {
  const supabase = await createSupabaseServerClient();
  
  try {
    const { data, error } = await supabase
      .from("tickets")
      .select(`
        id,
        ticket_number,
        subject,
        priority,
        status,
        assigned_agent_id,
        created_at,
        agent:profiles!tickets_assigned_agent_id_fkey (
          full_name
        )
      `)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching admin tickets:", error.message);
      return null;
    }

    return (data || []).map((t: any) => ({
      id: t.id,
      ticket_number: Number(t.ticket_number),
      subject: t.subject,
      priority: t.priority,
      status: t.status,
      assigned_agent_id: t.assigned_agent_id,
      agent_name: t.agent?.full_name || null,
      created_at: t.created_at,
    }));
  } catch (err) {
    console.error("Unexpected error fetching admin tickets:", err);
    return null;
  }
}
