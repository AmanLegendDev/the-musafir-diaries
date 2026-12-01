
interface NotificationField {
  label: string;
  value: string | number | undefined | null;
}

interface AdminNotificationInput {
  subject: string;
  heading: string;
  reference: string;
  fields: NotificationField[];
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendAdminNotification({
  subject,
  heading,
  reference,
  fields,
}: AdminNotificationInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  const to =
    process.env.TMD_NOTIFICATION_EMAIL ||
    "themusafirdiariescontact@gmail.com";

  if (!apiKey || !from) {
    throw new Error(
      "Resend environment variables are not configured.",
    );
  }

  const rows = fields
    .map(({ label, value }) => {
      const safeValue = escapeHtml(
        String(value ?? "Not provided"),
      );

      return `
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #e8edf2;color:#64748b;font-size:13px;width:38%;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:12px 16px;border-bottom:1px solid #e8edf2;color:#071a33;font-size:14px;font-weight:600;white-space:pre-wrap;">
            ${safeValue}
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div style="background:#f4f7fb;padding:32px 12px;font-family:Arial,sans-serif;">
      <div style="max-width:650px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e5eaf0;">
        <div style="background:#071a33;padding:28px 30px;">
          <p style="margin:0 0 10px;color:#7fd8de;font-size:11px;letter-spacing:2px;text-transform:uppercase;">
            The Musafir Diaries
          </p>
          <h1 style="margin:0;color:#ffffff;font-size:24px;">
            ${escapeHtml(heading)}
          </h1>
          <p style="margin:12px 0 0;color:#cbd5e1;font-size:13px;">
            Reference: ${escapeHtml(reference)}
          </p>
        </div>

        <div style="padding:24px 30px;">
          <p style="color:#475569;font-size:14px;line-height:1.7;">
            A new request has been submitted through your website.
            Here are the complete details:
          </p>

          <table style="width:100%;border-collapse:collapse;margin-top:20px;">
            ${rows}
          </table>

          <p style="margin:28px 0 0;color:#64748b;font-size:12px;line-height:1.6;">
            This is an automated notification from The Musafir Diaries website.
          </p>
        </div>
      </div>
    </div>
  `;

  const text = [
    heading,
    `Reference: ${reference}`,
    "",
    ...fields.map(
      ({ label, value }) =>
        `${label}: ${value ?? "Not provided"}`,
    ),
  ].join("\n");

  const response = await fetch(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        text,
      }),
    },
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    console.error("RESEND_EMAIL_ERROR:", result);

    throw new Error(
      `Resend email failed with status ${response.status}.`,
    );
  }

  return result;
}
