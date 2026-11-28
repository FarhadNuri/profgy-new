import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/leadSchema";
import { parsePhoneNumber, type CountryCode } from "libphonenumber-js";

export const runtime = "nodejs";

// In-memory rate limiting fallback for development / serverless instances
interface RateLimitRecord {
  count: number;
  resetAt: number;
}
const ipRateLimitMap = new Map<string, RateLimitRecord>();
const RATE_LIMIT_MAX = 5; // max 5 submissions
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

async function checkRateLimit(ip: string): Promise<boolean> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const key = `profgy_ratelimit_${ip.replace(/[^a-zA-Z0-9_]/g, "_")}`;
      const incrRes = await fetch(`${upstashUrl}/incr/${key}`, {
        headers: { Authorization: `Bearer ${upstashToken}` },
        cache: "no-store",
      });
      const data = await incrRes.json();
      const count = Number(data.result);

      if (count === 1) {
        // Set 10-minute expiry on first request
        await fetch(`${upstashUrl}/expire/${key}/600`, {
          headers: { Authorization: `Bearer ${upstashToken}` },
          cache: "no-store",
        });
      }

      return count <= RATE_LIMIT_MAX;
    } catch {
      // Fallback to in-memory check if Redis request fails
    }
  }

  // In-memory rate limiting fallback
  const now = Date.now();
  const record = ipRateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    ipRateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  record.count += 1;
  return record.count <= RATE_LIMIT_MAX;
}

function normalizePhoneNumber(rawPhone: string): string {
  try {
    const defaultCountry = (process.env.DEFAULT_COUNTRY as CountryCode) || "BD";
    const parsed = rawPhone.startsWith("+")
      ? parsePhoneNumber(rawPhone)
      : parsePhoneNumber(rawPhone, defaultCountry);

    if (parsed && parsed.isValid()) {
      return parsed.format("E.164");
    }
  } catch {
    // Return sanitized original if strict parse fails
  }
  return rawPhone.trim();
}

async function deliverLead(payload: {
  name: string;
  email: string;
  phone: string;
  social: string;
  source: string;
  pagePath: string;
  referrer: string;
  utm?: Record<string, string>;
  timestamp: string;
}) {
  const deliveryPromises: Promise<unknown>[] = [];

  // Channel 1: Email via Resend API
  const resendApiKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.LEAD_NOTIFY_EMAIL;
  if (resendApiKey && notifyEmail) {
    const fromAddress = process.env.RESEND_FROM_EMAIL || "ProfGy Leads <leads@profgy.com>";
    deliveryPromises.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [notifyEmail],
          subject: `🎯 New ProfGy Lead: ${payload.name}`,
          html: `
            <div style="font-family: sans-serif; max-width: 560px; line-height: 1.6; color: #1e1e24;">
              <h2 style="color: #7425E0; margin-bottom: 4px;">New Lead Captured</h2>
              <p style="color: #6c667a; margin-top: 0; font-size: 14px;">Submitted at ${new Date(
                payload.timestamp
              ).toLocaleString()}</p>
              <hr style="border: none; border-top: 1px solid #e5e2ed; margin: 16px 0;" />
              <p><strong>Name:</strong> ${payload.name}</p>
              <p><strong>Email:</strong> <a href="mailto:${payload.email}">${payload.email}</a></p>
              <p><strong>Phone:</strong> <a href="tel:${payload.phone}">${payload.phone}</a></p>
              <p><strong>Social / Website:</strong> ${
                payload.social ? `<a href="${payload.social}">${payload.social}</a>` : "Not provided"
              }</p>
              <hr style="border: none; border-top: 1px solid #e5e2ed; margin: 16px 0;" />
              <p style="font-size: 13px; color: #6c667a;">
                <strong>Source:</strong> ${payload.source} | <strong>Page:</strong> ${payload.pagePath}<br />
                <strong>Referrer:</strong> ${payload.referrer || "Direct"}
              </p>
            </div>
          `,
        }),
      }).catch((err) => {
        console.error("[Resend Error]:", err);
      })
    );
  }

  // Channel 2: Google Sheet Webhook URL
  const sheetWebhookUrl = process.env.LEAD_SHEET_WEBHOOK_URL;
  if (sheetWebhookUrl) {
    deliveryPromises.push(
      fetch(sheetWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch((err) => {
        console.error("[Sheet Webhook Error]:", err);
      })
    );
  }

  // Channel 3: Telegram Bot Message
  const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = process.env.TELEGRAM_CHAT_ID;
  if (telegramBotToken && telegramChatId) {
    const text = `🚀 *New ProfGy Lead!*
*Name:* ${payload.name}
*Email:* ${payload.email}
*Phone:* \`${payload.phone}\`
*Social:* ${payload.social || "None"}
*Source:* ${payload.source}
*Page:* ${payload.pagePath}
*Time:* ${new Date(payload.timestamp).toLocaleString()}`;

    deliveryPromises.push(
      fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text,
          parse_mode: "Markdown",
        }),
      }).catch((err) => {
        console.error("[Telegram Error]:", err);
      })
    );
  }

  // If no delivery channels configured, log cleanly in server console
  if (deliveryPromises.length === 0) {
    console.log("[ProfGy Lead Received (Dev/Local)]: ", {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      social: payload.social || "none",
      source: payload.source,
      page: payload.pagePath,
      timestamp: payload.timestamp,
    });
  } else {
    await Promise.allSettled(deliveryPromises);
  }
}

export async function POST(request: Request) {
  try {
    // Extract Client IP
    const forwarded = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");
    const cfIp = request.headers.get("cf-connecting-ip");
    const clientIp = (forwarded?.split(",")[0] || realIp || cfIp || "127.0.0.1").trim();

    // Check IP rate limit
    const isAllowed = await checkRateLimit(clientIp);
    if (!isAllowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload" },
        { status: 400 }
      );
    }

    // Validate body using shared schema
    const validation = leadSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          ok: false,
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      phone,
      social,
      honeypot,
      source = "modal",
      fillTimeMs,
      pagePath = "/",
      referrer = "",
      utm,
    } = validation.data;

    // Spam Protection 1: Honeypot trap
    if (honeypot && honeypot.length > 0) {
      // Silently discard spam without alerting the bot
      return NextResponse.json({ ok: true });
    }

    // Spam Protection 2: Minimum fill time (must be >= 2000ms)
    if (typeof fillTimeMs === "number" && fillTimeMs < 2000) {
      return NextResponse.json(
        { ok: false, error: "Submission completed too fast. Please try again." },
        { status: 400 }
      );
    }

    // Normalize phone number with libphonenumber-js
    const normalizedPhone = normalizePhoneNumber(phone);
    const timestamp = new Date().toISOString();

    // Context collection strictly limited to permitted attributes
    const leadContext = {
      name,
      email,
      phone: normalizedPhone,
      social: social || "",
      source,
      pagePath,
      referrer: referrer || request.headers.get("referer") || "",
      utm,
      timestamp,
    };

    // Dispatch to configured delivery channels
    await deliverLead(leadContext);

    return NextResponse.json({ ok: true, message: "Lead captured successfully" });
  } catch (error) {
    // Never leak stack trace or internal details
    return NextResponse.json(
      { ok: false, error: "Internal server error. Please try again later." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { ok: false, error: "Method Not Allowed" },
    { status: 405 }
  );
}
