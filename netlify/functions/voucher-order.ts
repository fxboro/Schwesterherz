import { randomBytes } from "node:crypto";

interface VoucherOrderPayload {
  voucherType?: unknown;
  selection?: unknown;
  design?: unknown;
  delivery?: unknown;
  email?: unknown;
  phone?: unknown;
  botField?: unknown;
}

interface ResendEmailPayload {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  html: string;
  text: string;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_FROM_EMAIL = "Schwesterherz <onboarding@resend.dev>";
const DEFAULT_STUDIO_EMAIL = "info@sh-pflegeoase.de";
const DEFAULT_DELIVERY = "Abholung im Studio (edle Geschenkkarte)";

const STUDIO_INFO = {
  name: "Schwesterherz – Deine Oase für Schönheit & Entspannung",
  address: "Zeithstrasse 111, 53819 Neunkirchen-Seelscheid",
  hours: "Mo–Fr: 9–18 Uhr · Sa: nach Vereinbarung",
  phone: "+49 1525 5892182",
  email: "info@sh-pflegeoase.de",
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function generateReferenceId(): string {
  const datePart = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replaceAll("-", "");

  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(4);
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `SH-${datePart}-${suffix}`;
}

function formatBerlinTimestamp(): string {
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
}

function buildBuyerEmail(params: {
  referenceId: string;
  voucherType: string;
  selection: string;
  design: string;
  delivery: string;
  phone: string;
}): { subject: string; html: string; text: string } {
  const { referenceId, voucherType, selection, design, delivery, phone } = params;
  const subject = sanitizeHeader(
    `Deine Gutschein-Anfrage bei Schwesterherz (${referenceId})`
  );

  const safeRef = escapeHtml(referenceId);
  const safeType = escapeHtml(voucherType);
  const safeSelection = escapeHtml(selection);
  const safeDesign = escapeHtml(design);
  const safeDelivery = escapeHtml(delivery);
  const safePhone = escapeHtml(phone);

  const phoneRowHtml = phone
    ? `<tr>
        <td style="padding:8px 0;color:#6b4c3b;font-size:13px;vertical-align:top;width:140px;">Rückrufnummer</td>
        <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;">${safePhone}</td>
      </tr>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="de">
  <body style="margin:0;padding:0;background-color:#faf6f4;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#3e2723;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#faf6f4;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:16px;border:1px solid #eadfd9;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px 20px;border-bottom:1px solid #f0e6e1;background-color:#fcf9f7;">
                <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6b4c3b;font-weight:600;">Schwesterherz · Neunkirchen-Seelscheid</p>
                <h1 style="margin:8px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#3e2723;font-weight:600;">
                  Vielen Dank für deine Gutschein-Anfrage!
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px;font-size:15px;line-height:1.6;color:#3e2723;">
                <p style="margin:0 0 16px;">
                  wir haben deine Gutschein-Anfrage erhalten und bereiten alles liebevoll für dich vor. Sobald deine edle Geschenkkarte abholbereit ist, melden wir uns kurz bei dir.
                </p>

                <div style="margin:20px 0;padding:18px 20px;background-color:#faf6f4;border:1px solid #eadfd9;border-radius:12px;">
                  <p style="margin:0 0 10px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#6b4c3b;font-weight:700;">
                    Deine Anfrage im Überblick
                  </p>
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                    <tr>
                      <td style="padding:8px 0;color:#6b4c3b;font-size:13px;vertical-align:top;width:140px;">Referenznummer</td>
                      <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:700;">${safeRef}</td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0;color:#6b4c3b;font-size:13px;vertical-align:top;">Gutschein-Art</td>
                      <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;">${safeType}</td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0;color:#6b4c3b;font-size:13px;vertical-align:top;">Auswahl</td>
                      <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;">${safeSelection}</td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0;color:#6b4c3b;font-size:13px;vertical-align:top;">Kartendesign</td>
                      <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;">${safeDesign}</td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0;color:#6b4c3b;font-size:13px;vertical-align:top;">Übergabe</td>
                      <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;">${safeDelivery}</td>
                    </tr>
                    ${phoneRowHtml}
                  </table>
                </div>

                <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#3e2723;">Abholung &amp; Bezahlung vor Ort</p>
                <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#574139;">
                  Du bezahlst deinen Gutschein bequem bei der Abholung in unserem Studio:<br />
                  <strong>${escapeHtml(STUDIO_INFO.address)}</strong><br />
                  ${escapeHtml(STUDIO_INFO.hours)}
                </p>

                <p style="margin:0;font-size:14px;line-height:1.6;color:#574139;">
                  Bei Rückfragen erreichst du uns jederzeit unter
                  <a href="tel:+4915255892182" style="color:#6b4c3b;font-weight:600;text-decoration:underline;">${escapeHtml(STUDIO_INFO.phone)}</a>
                  oder per Antwort auf diese E-Mail (<a href="mailto:${escapeHtml(STUDIO_INFO.email)}" style="color:#6b4c3b;font-weight:600;text-decoration:underline;">${escapeHtml(STUDIO_INFO.email)}</a>).
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;background-color:#fcf9f7;border-top:1px solid #f0e6e1;font-size:12px;color:#6b4c3b;">
                Herzliche Grüße,<br />
                <strong>Dein Schwesterherz-Team</strong>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    "Vielen Dank für deine Gutschein-Anfrage bei Schwesterherz!",
    "",
    "Wir haben deine Anfrage erhalten und bereiten deine edle Geschenkkarte für die Abholung im Studio vor. Sobald sie abholbereit ist, melden wir uns kurz bei dir.",
    "",
    "Deine Anfrage im Überblick:",
    `• Referenznummer: ${referenceId}`,
    `• Gutschein-Art: ${voucherType}`,
    `• Auswahl: ${selection}`,
    `• Kartendesign: ${design}`,
    `• Übergabe: ${delivery}`,
    ...(phone ? [`• Rückrufnummer: ${phone}`] : []),
    "",
    "Abholung & Bezahlung vor Ort:",
    STUDIO_INFO.address,
    STUDIO_INFO.hours,
    "",
    `Bei Rückfragen erreichst du uns telefonisch unter ${STUDIO_INFO.phone} oder per E-Mail an ${STUDIO_INFO.email}.`,
    "",
    "Herzliche Grüße,",
    "Dein Schwesterherz-Team",
  ];

  return { subject, html, text: textLines.join("\n") };
}

function buildStudioEmail(params: {
  referenceId: string;
  timestamp: string;
  voucherType: string;
  selection: string;
  design: string;
  delivery: string;
  email: string;
  phone: string;
}): { subject: string; html: string; text: string } {
  const { referenceId, timestamp, voucherType, selection, design, delivery, email, phone } =
    params;
  const subject = sanitizeHeader(
    `Neue Gutschein-Anfrage: ${selection} (${referenceId})`
  );

  const safeRef = escapeHtml(referenceId);
  const safeTimestamp = escapeHtml(timestamp);
  const safeType = escapeHtml(voucherType);
  const safeSelection = escapeHtml(selection);
  const safeDesign = escapeHtml(design);
  const safeDelivery = escapeHtml(delivery);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);

  const phoneTel = phone.replace(/[^\d+]/g, "");
  const phoneCellHtml = phone
    ? `<a href="tel:${escapeHtml(phoneTel)}" style="color:#6b4c3b;font-weight:600;text-decoration:underline;">${safePhone}</a>`
    : `<span style="color:#8c7368;">Nicht angegeben</span>`;

  const html = `<!DOCTYPE html>
<html lang="de">
  <body style="margin:0;padding:0;background-color:#faf6f4;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#3e2723;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#faf6f4;padding:24px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:14px;border:1px solid #eadfd9;overflow:hidden;">
            <tr>
              <td style="padding:22px 28px;border-bottom:1px solid #f0e6e1;background-color:#3e2723;color:#faf6f4;">
                <p style="margin:0;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#dcc7be;font-weight:600;">Neue Website-Bestellung</p>
                <h1 style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.3;color:#ffffff;font-weight:600;">
                  Gutschein-Anfrage: ${safeSelection}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;width:150px;border-bottom:1px solid #f3ebe7;">Referenznummer</td>
                    <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:700;border-bottom:1px solid #f3ebe7;">${safeRef}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;border-bottom:1px solid #f3ebe7;">Eingegangen am</td>
                    <td style="padding:8px 0;color:#3e2723;font-size:14px;border-bottom:1px solid #f3ebe7;">${safeTimestamp}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;border-bottom:1px solid #f3ebe7;">Gutschein-Art</td>
                    <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;border-bottom:1px solid #f3ebe7;">${safeType}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;border-bottom:1px solid #f3ebe7;">Auswahl</td>
                    <td style="padding:8px 0;color:#3e2723;font-size:14px;font-weight:600;border-bottom:1px solid #f3ebe7;">${safeSelection}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;border-bottom:1px solid #f3ebe7;">Kartendesign</td>
                    <td style="padding:8px 0;color:#3e2723;font-size:14px;border-bottom:1px solid #f3ebe7;">${safeDesign}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;border-bottom:1px solid #f3ebe7;">Übergabe</td>
                    <td style="padding:8px 0;color:#3e2723;font-size:14px;border-bottom:1px solid #f3ebe7;">${safeDelivery}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;border-bottom:1px solid #f3ebe7;">Kunden-E-Mail</td>
                    <td style="padding:8px 0;font-size:14px;border-bottom:1px solid #f3ebe7;">
                      <a href="mailto:${safeEmail}" style="color:#6b4c3b;font-weight:600;text-decoration:underline;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#6b4c3b;font-size:13px;">Telefonnummer</td>
                    <td style="padding:8px 0;font-size:14px;">${phoneCellHtml}</td>
                  </tr>
                </table>
                <p style="margin:20px 0 0;font-size:12px;color:#6b4c3b;">
                  Hinweis: Antworte direkt auf diese E-Mail, um dem Kunden zu schreiben (Reply-To ist auf ${safeEmail} gesetzt).
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    "Neue Gutschein-Anfrage über die Website",
    "",
    `• Referenznummer: ${referenceId}`,
    `• Eingegangen am: ${timestamp}`,
    `• Gutschein-Art: ${voucherType}`,
    `• Auswahl: ${selection}`,
    `• Kartendesign: ${design}`,
    `• Übergabe: ${delivery}`,
    `• Kunden-E-Mail: ${email}`,
    `• Telefonnummer: ${phone || "Nicht angegeben"}`,
  ].join("\n");

  return { subject, html, text };
}

async function sendResendEmail(
  apiKey: string,
  payload: ResendEmailPayload
): Promise<{ ok: boolean; status?: number; message?: string }> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.ok) {
    return { ok: true };
  }

  let message = `HTTP ${response.status}`;
  try {
    const errBody = (await response.json()) as { message?: string; name?: string };
    if (errBody?.message) {
      message = errBody.message;
    }
  } catch {
    // Ignore JSON parse errors on error response
  }

  return { ok: false, status: response.status, message };
}

export default async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: CORS_HEADERS,
    });
  }

  let body: VoucherOrderPayload;
  try {
    body = (await req.json()) as VoucherOrderPayload;
  } catch {
    return Response.json(
      { error: "Ungültige JSON-Anfrage." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Ungültige Anfrage." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // Honeypot check: silently accept bot submissions without sending emails
  if (typeof body.botField === "string" && body.botField.trim().length > 0) {
    return Response.json({ ok: true }, { status: 200, headers: CORS_HEADERS });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const voucherType =
    typeof body.voucherType === "string" ? body.voucherType.trim() : "";
  const selection =
    typeof body.selection === "string" ? body.selection.trim() : "";
  const design = typeof body.design === "string" ? body.design.trim() : "";
  const deliveryRaw =
    typeof body.delivery === "string" ? body.delivery.trim() : "";
  const delivery = deliveryRaw || DEFAULT_DELIVERY;
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { error: "Bitte gib eine gültige E-Mail-Adresse ein." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (voucherType !== "Behandlung" && voucherType !== "Wertgutschein") {
    return Response.json(
      { error: "Ungültige Gutschein-Art." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (!selection || selection.length > 160) {
    return Response.json(
      { error: "Bitte wähle eine gültige Gutschein-Option." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (!design || design.length > 80) {
    return Response.json(
      { error: "Bitte wähle ein Kartendesign." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (delivery.length > 120) {
    return Response.json(
      { error: "Ungültige Übergabeart." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (phone && !/^[\d\s+\-()]{6,30}$/.test(phone)) {
    return Response.json(
      { error: "Bitte gib eine gültige Telefonnummer ein." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured");
    return Response.json(
      { error: "E-Mail-Dienst ist derzeit nicht konfiguriert." },
      { status: 503, headers: CORS_HEADERS }
    );
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const studioEmail =
    process.env.STUDIO_ORDER_EMAIL?.trim() || DEFAULT_STUDIO_EMAIL;

  const referenceId = generateReferenceId();
  const timestamp = formatBerlinTimestamp();

  const buyerTemplate = buildBuyerEmail({
    referenceId,
    voucherType,
    selection,
    design,
    delivery,
    phone,
  });

  const studioTemplate = buildStudioEmail({
    referenceId,
    timestamp,
    voucherType,
    selection,
    design,
    delivery,
    email,
    phone,
  });

  const [buyerResult, studioResult] = await Promise.allSettled([
    sendResendEmail(apiKey, {
      from: fromEmail,
      to: [email],
      reply_to: studioEmail,
      subject: buyerTemplate.subject,
      html: buyerTemplate.html,
      text: buyerTemplate.text,
    }),
    sendResendEmail(apiKey, {
      from: fromEmail,
      to: [studioEmail],
      reply_to: email,
      subject: studioTemplate.subject,
      html: studioTemplate.html,
      text: studioTemplate.text,
    }),
  ]);

  let hasFailure = false;

  if (buyerResult.status === "rejected") {
    hasFailure = true;
    console.error("Resend buyer email request threw:", String(buyerResult.reason));
  } else if (!buyerResult.value.ok) {
    hasFailure = true;
    console.error(
      `Resend buyer email failed (${buyerResult.value.status}): ${buyerResult.value.message}`
    );
  }

  if (studioResult.status === "rejected") {
    hasFailure = true;
    console.error("Resend studio email request threw:", String(studioResult.reason));
  } else if (!studioResult.value.ok) {
    hasFailure = true;
    console.error(
      `Resend studio email failed (${studioResult.value.status}): ${studioResult.value.message}`
    );
  }

  if (hasFailure) {
    return Response.json(
      { error: "Die Bestätigungs-E-Mail konnte derzeit nicht zugestellt werden." },
      { status: 502, headers: CORS_HEADERS }
    );
  }

  return Response.json(
    { ok: true, referenceId },
    { status: 200, headers: CORS_HEADERS }
  );
};
