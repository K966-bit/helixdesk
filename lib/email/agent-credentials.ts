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

export async function sendAgentCredentialEmail({
  email,
  fullName,
  systemId,
  temporaryPassword,
}: {
  email: string;
  fullName: string;
  systemId: string;
  temporaryPassword: string;
}): Promise<void> {
  const loginUrl = `${getAppUrl()}/?auth=true&view=agent-login`;
  const safeName = escapeHtml(fullName);
  const safeSystemId = escapeHtml(systemId);
  const safePassword = escapeHtml(temporaryPassword);
  const safeLoginUrl = escapeHtml(loginUrl);

  await sendResendEmail({
    to: email,
    subject: "Your HelixDesk Agent Account Is Ready",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
        <p>Hello ${safeName},</p>
        <p>An administrator has created your HelixDesk support account.</p>
        <p><strong>System ID:</strong> ${safeSystemId}<br /><strong>Temporary password:</strong> ${safePassword}</p>
        <p>You can sign in here: <a href="${safeLoginUrl}">${safeLoginUrl}</a></p>
        <p>You will be required to reset your password the first time you sign in.</p>
        <p>For security, do not share these credentials with anyone. If you were not expecting this message or you need help signing in, please contact your HelixDesk administrator.</p>
      </div>
    `.trim(),
    text: [
      `Hello ${fullName},`,
      "",
      "An administrator has created your HelixDesk support account.",
      `System ID: ${systemId}`,
      `Temporary password: ${temporaryPassword}`,
      `Login URL: ${loginUrl}`,
      "",
      "You will be required to reset your password the first time you sign in.",
      "For security, do not share these credentials with anyone.",
      "If you need help, please contact your HelixDesk administrator.",
    ].join("\n"),
  });
}
