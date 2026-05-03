import "server-only";

type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
};

function readEmailEnv(name: "RESEND_API_KEY" | "RESEND_FROM_EMAIL"): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Email delivery is not configured. Set ${name} before sending HelixDesk email notifications.`,
    );
  }

  return value;
}

export async function sendResendEmail(input: SendEmailInput): Promise<void> {
  const apiKey = readEmailEnv("RESEND_API_KEY");
  const from = readEmailEnv("RESEND_FROM_EMAIL");
  const recipients = Array.isArray(input.to) ? input.to : [input.to];

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: recipients,
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (response.ok) {
    return;
  }

  let detail = response.statusText;

  try {
    const payload = (await response.json()) as {
      message?: string;
      error?: { message?: string };
    };

    detail = payload.message ?? payload.error?.message ?? detail;
  } catch {
    // Fall back to the HTTP status text when the API response is not JSON.
  }

  throw new Error(
    `Resend email delivery failed (${response.status}). ${detail || "Unknown email delivery error."}`,
  );
}
