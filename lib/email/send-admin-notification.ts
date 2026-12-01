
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
          <td style="padding:13px 16px;border-bottom:1px solid #e8edf2;color:#64748b;font-size:13px;width:38%;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:13px 16px;border-bottom:1px solid #e8edf2;color:#071a33;font-size:14px;font-weight:600;white-space:pre-wrap;">
            ${safeValue}
          </td>
        </tr>
      `;
    })
    .join("");

  const websiteUrl = "https://www.themusafirdiaries.com/";
  const contactEmail = "themusafirdiariescontact@gmail.com";

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;">
        <div style="padding:36px 14px;background:#f4f7fb;">
          <div style="max-width:650px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e5eaf0;">

            <!-- Header -->
            <div style="background:#071a33;padding:32px 30px;">
              <p style="margin:0 0 12px;color:#7fd8de;font-size:11px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;">
                THE MUSAFIR DIARIES
              </p>

              <h1 style="margin:0;color:#ffffff;font-size:25px;line-height:1.35;font-weight:700;">
                ${escapeHtml(heading)}
              </h1>

              <p style="margin:14px 0 0;color:#cbd5e1;font-size:13px;">
                Reference ID: <strong style="color:#ffffff;">${escapeHtml(reference)}</strong>
              </p>
            </div>

            <!-- Main Content -->
            <div style="padding:30px;">
              <p style="margin:0 0 22px;color:#475569;font-size:14px;line-height:1.8;">
                A new request has been received through your website.
                Please find the submitted details below.
              </p>

              <table style="width:100%;border-collapse:collapse;background:#ffffff;">
                ${rows}
              </table>

              <div style="margin-top:28px;padding:18px;background:#f0f9fa;border-left:4px solid #55bfc5;border-radius:5px;">
                <p style="margin:0;color:#164e63;font-size:13px;line-height:1.7;">
                  <strong>Action required:</strong>
                  Please review this request and contact the customer to assist them with their travel plans.
                </p>
              </div>
            </div>

            <!-- Premium Footer -->
            <div style="background:#071a33;padding:30px 24px;text-align:center;">

              <p style="margin:0 0 8px;color:#7fd8de;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">
                THE JOURNEY STARTS HERE
              </p>

              <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;font-weight:600;">
                The Musafir Diaries
              </h2>

              <p style="margin:0 auto 24px;max-width:420px;color:#cbd5e1;font-size:13px;line-height:1.8;">
                Discover beautiful destinations, meaningful journeys
                and unforgettable travel experiences.
              </p>

              <div style="margin-bottom:22px;">
                <a
                  href="mailto:${contactEmail}"
                  style="display:inline-block;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;margin:5px 10px;"
                >
                  ${contactEmail}
                </a>
              </div>

              <a
                href="${websiteUrl}"
                target="_blank"
                style="display:inline-block;background:#7fd8de;color:#071a33;text-decoration:none;padding:12px 25px;border-radius:7px;font-size:13px;font-weight:bold;"
              >
                Visit Our Website →
              </a>

              <div style="height:1px;background:#263c55;margin:28px 0 18px;"></div>

              <p style="margin:0;color:#94a3b8;font-size:11px;line-height:1.7;">
                © ${new Date().getFullYear()} The Musafir Diaries.
                All rights reserved.
              </p>

              <p style="margin:8px 0 0;color:#64748b;font-size:10px;">
                This is an automated notification. Please do not reply directly to this email.
              </p>
            </div>

          </div>
        </div>
      </body>
    </html>
  `;

  const text = [
    heading,
    `Reference: ${reference}`,
    "",
    "SUBMISSION DETAILS",
    ...fields.map(
      ({ label, value }) =>
        `${label}: ${value ?? "Not provided"}`,
    ),
    "",
    "THE MUSAFIR DIARIES",
    "Discover beautiful destinations and unforgettable travel experiences.",
    "",
    `Email: ${contactEmail}`,
    `Website: ${websiteUrl}`,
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
