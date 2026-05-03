import "server-only";

import { getAppUrl } from "@/lib/supabase/config";

import { sendResendEmail } from "./resend";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendRequesterWelcomeEmail({
  email,
  fullName,
}: {
  email: string;
  fullName: string;
}): Promise<void> {
  const dashboardUrl = `${getAppUrl()}/requester`;
  const safeName = escapeHtml(fullName);
  const safeDashboardUrl = escapeHtml(dashboardUrl);

  await sendResendEmail({
    to: email,
    subject: "Welcome to HelixDesk",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
        <p>Hello ${safeName},</p>
        <p>Your HelixDesk requester account is now active.</p>
        <p>You can create support tickets, track progress, and review updates from your requester dashboard.</p>
        <p>Open your dashboard here: <a href="${safeDashboardUrl}">${safeDashboardUrl}</a></p>
        <p>If you need help getting started, please reach out through HelixDesk support.</p>
      </div>
    `.trim(),
    text: [
      `Hello ${fullName},`,
      "",
      "Your HelixDesk requester account is now active.",
      "You can create support tickets, track progress, and review updates from your requester dashboard.",
      `Requester dashboard: ${dashboardUrl}`,
      "",
      "If you need help getting started, please reach out through HelixDesk support.",
    ].join("\n"),
  });
}
