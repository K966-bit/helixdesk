"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpenCheck,
  ChartNoAxesCombined,
  Plug,
  ShieldCheck,
  Sparkles,
  TimerReset,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export function LandingScaffold() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="overflow-hidden rounded-[2rem] border border-border/80 bg-surface p-6 shadow-[0_24px_50px_rgba(15,23,42,0.06)] sm:p-8 lg:p-12"
      >
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft/50 px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-accent">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Enterprise-ready support operations
          </p>

          <h1 className="mt-5 text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Support operations without the chaos.
            <span className="block text-accent">Route, resolve, and measure every ticket.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-text-secondary sm:text-lg">
            HelixDesk gives requesters, agents, and admins one calm system for ticket
            handling, SLA oversight, and accountable service delivery.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              asChild
              className="min-w-[170px] bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/requester" className="inline-flex items-center gap-2">
                Start Free Trial
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>

            <Button size="lg" variant="outline" asChild className="min-w-[170px] bg-surface">
              <Link href="/login">Talk to Sales</Link>
            </Button>
          </div>
        </div>

        <div id="platform" className="mt-10 rounded-[1.7rem] border border-border/70 bg-[#f7faf8] p-4 sm:p-6">
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-[0_14px_36px_rgba(15,23,42,0.05)] sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-status-critical/70" />
                <span className="size-2 rounded-full bg-status-pending/70" />
                <span className="size-2 rounded-full bg-status-resolved/70" />
              </div>
              <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Live Operations Preview</p>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <article className="rounded-xl border border-border bg-surface-alt p-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Active Tickets</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">184</p>
                  <p className="mt-1 text-xs text-text-secondary">Across requester and agent queues</p>
                </article>

                <article className="rounded-xl border border-border bg-surface-alt p-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-text-muted">SLA Risk</p>
                  <p className="mt-2 text-2xl font-semibold text-status-pending">12</p>
                  <p className="mt-1 text-xs text-text-secondary">Due in the next 2 hours</p>
                </article>
              </div>

              <div className="rounded-xl border border-border bg-surface-alt p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Queue Snapshot</h3>
                  <span className="rounded-full border border-accent/20 bg-accent-soft/45 px-2 py-0.5 text-[11px] font-medium text-accent">
                    Routing Stable
                  </span>
                </div>

                <ul className="space-y-2">
                  {[
                    {
                      title: "VPN access failing for remote sales team",
                      meta: "High priority · Assigned to Tier 2",
                      tone: "bg-status-pending/70",
                    },
                    {
                      title: "SSO callback mismatch on enterprise tenant",
                      meta: "Critical · Escalated",
                      tone: "bg-status-critical/70",
                    },
                    {
                      title: "Knowledge base permissions review",
                      meta: "Medium · In progress",
                      tone: "bg-status-open/70",
                    },
                  ].map((item) => (
                    <li
                      key={item.title}
                      className="flex items-start gap-3 rounded-lg border border-border bg-surface px-3 py-2.5"
                    >
                      <span className={`mt-1.5 size-2 rounded-full ${item.tone}`} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                        <p className="mt-0.5 text-xs text-text-secondary">{item.meta}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <section id="features" className="mt-16">
        <div className="mb-6 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.16em] text-text-muted">Capabilities</p>
          <h2 className="mt-2 text-3xl font-semibold">Built for clarity and speed</h2>
          <p className="mt-2 text-sm text-text-secondary sm:text-base">
            A modular support platform designed to keep queues healthy, teams aligned,
            and leadership informed.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <motion.article
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="surface-card lg:col-span-7"
          >
            <div className="p-6">
              <div className="mb-4 inline-flex rounded-lg bg-accent-soft/60 p-2.5 text-accent">
                <TimerReset className="size-4" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold">Smart ticket routing</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Automatically prioritize incoming requests by urgency, category, and SLA exposure so agents focus where it matters most.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-text-secondary">
                <span className="rounded-full border border-border bg-surface-alt px-2.5 py-1">Priority-aware triage</span>
                <span className="rounded-full border border-border bg-surface-alt px-2.5 py-1">Queue balancing</span>
                <span className="rounded-full border border-border bg-surface-alt px-2.5 py-1">Escalation triggers</span>
              </div>
            </div>
          </motion.article>

          <motion.article
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="surface-card lg:col-span-5"
          >
            <div className="p-6">
              <div className="mb-4 inline-flex rounded-lg bg-surface-alt p-2.5 text-accent">
                <ChartNoAxesCombined className="size-4" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold">Real-time analytics</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Monitor SLA adherence, resolution pace, and team throughput with dashboards optimized for fast decisions.
              </p>
            </div>
          </motion.article>

          <motion.article
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="surface-card lg:col-span-4"
          >
            <div className="p-6">
              <div className="mb-4 inline-flex rounded-lg bg-surface-alt p-2.5 text-accent">
                <BookOpenCheck className="size-4" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold">Knowledge base</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Publish trusted answers and reduce repetitive tickets with structured, searchable guidance.
              </p>
            </div>
          </motion.article>

          <motion.article
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="rounded-2xl border border-accent/30 bg-accent p-6 text-accent-foreground lg:col-span-4"
          >
            <div className="mb-4 inline-flex rounded-lg bg-white/16 p-2.5">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold">SLA confidence at scale</h3>
            <p className="mt-2 text-sm text-accent-foreground/90">
              Keep response and resolution commitments visible across every queue with quiet, actionable warning signals.
            </p>
          </motion.article>

          <motion.article
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="surface-card lg:col-span-4"
          >
            <div className="p-6">
              <div className="mb-4 inline-flex rounded-lg bg-surface-alt p-2.5 text-accent">
                <Plug className="size-4" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold">Seamless integrations</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Connect identity, messaging, and analytics tools without adding operational complexity.
              </p>
            </div>
          </motion.article>
        </div>
      </section>

      <section id="enterprise" className="mt-16 rounded-3xl border border-border bg-surface-alt p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.16em] text-text-muted">Enterprise Rollout</p>
            <h2 className="mt-2 text-3xl font-semibold text-foreground">
              A modern helpdesk for fast-moving teams.
            </h2>
            <p className="mt-2 text-sm text-text-secondary sm:text-base">
              Launch HelixDesk with clean workflows, stronger accountability, and measurable service quality from day one.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/requester">Get Started</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login">Talk to Sales</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
