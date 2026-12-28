import 'server-only';
import { createHash } from 'node:crypto';
import { brand } from './brand';

// Transactional email via Resend's HTTP API. Without RESEND_API_KEY, emails are logged
// to the server console (and the sign-in link is shown on screen in development).

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Resend ignores a repeat send with the same key for 24 hours. */
  idempotencyKey?: string;
}

export const emailConfigured = () => !!process.env.RESEND_API_KEY;

export async function sendEmail(mail: Mail): Promise<{ ok: boolean; error?: string }> {
  if (!process.env.RESEND_API_KEY) {
    console.log(`\n[email:dev] to=${mail.to}\nsubject: ${mail.subject}\n${mail.text}\n`);
    return { ok: true };
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', ...(mail.idempotencyKey ? { 'Idempotency-Key': mail.idempotencyKey } : {}) },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || `${brand.name} <hello@example.com>`,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });
  if (!res.ok) {
    const error = await res.text();
    console.error('[email] send failed', res.status, error);
    return { ok: false, error };
  }
  return { ok: true };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function layout(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#F7F7FB;font-family:Inter,Arial,sans-serif;color:#0F1222">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<div style="font-weight:800;font-size:18px;color:#5B4BF5;margin-bottom:20px">⚡ ${esc(brand.name)}</div>
<div style="background:#fff;border:1px solid #E6E6F0;border-radius:16px;padding:28px">
<h1 style="font-size:20px;margin:0 0 12px">${esc(title)}</h1>${bodyHtml}</div>
<p style="font-size:12px;color:#6B7089;margin-top:20px">${esc(brand.name)} · ${esc(brand.tagline)}</p>
</div></body></html>`;
}
const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#5B4BF5;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:10px;margin:8px 0">${esc(label)}</a>`;

export function loginEmail(to: string, link: string): Mail {
  return {
    to,
    subject: `Your ${brand.name} sign-in link`,
    text: `Sign in to ${brand.name}: ${link}\n\nThis link works once and expires in 30 minutes. If you didn't ask for it, ignore this email.`,
    html: layout(
      'Your sign-in link',
      `<p style="line-height:1.6;color:#3A3F55">Tap the button to sign in. It works once and expires in 30 minutes.</p>${button(link, 'Sign in to ' + brand.name)}
<p style="font-size:12px;color:#6B7089;line-height:1.5">If you didn't ask for this, you can ignore it.</p>`,
    ),
  };
}

export function certificateEmail(to: string, name: string, courseTitle: string, certUrl: string, linkedinUrl: string): Mail {
  return {
    to,
    subject: `🎉 You earned your ${courseTitle} certificate`,
    text: `Congrats ${name}! Your certificate for ${courseTitle} is live: ${certUrl}\nAdd it to LinkedIn: ${linkedinUrl}`,
    html: layout(
      `Congrats, ${name}!`,
      `<p style="line-height:1.6;color:#3A3F55">You passed <b>${esc(courseTitle)}</b>. Your certificate has a public verification page you can share anywhere.</p>
${button(certUrl, 'View your certificate')}<br/>${button(linkedinUrl, 'Add to LinkedIn')}`,
    ),
  };
}

/** Renewal terms and how to cancel, sent when a plan starts or changes. */
export function purchaseEmail(to: string, d: { isFirst: boolean; plan: string; renewal: string; guarantee: string | null }): Mail {
  const billing = `${brand.url}/dashboard#billing`;
  const terms = `${brand.url}/legal/terms`;
  const title = d.isFirst ? `Your ${brand.name} plan is active` : `Your ${brand.name} plan has changed`;
  const cancel = `Cancel online any time: sign in, go to My learning, then Plan & billing, and select Cancel plan. Or email ${brand.supportEmail}. There is no cancellation fee, and you keep access until the end of the period you paid for.`;
  const row = (label: string, value: string) => `<p style="line-height:1.6;color:#3A3F55"><b>${label}</b><br/>${esc(value)}</p>`;
  const text = [
    `${title}. Please keep this email for your records.`,
    `Plan: ${d.plan}`,
    `Renewal: ${d.renewal}`,
    `How to cancel: ${cancel}\n${billing}`,
    ...(d.guarantee ? [`Money-back guarantee: ${d.guarantee}`] : []),
    `Terms of Service: ${terms}`,
  ].join('\n\n');
  return {
    to,
    subject: title,
    text,
    html: layout(
      title,
      `<p style="line-height:1.6;color:#3A3F55">Please keep this email for your records.</p>
${row('Plan', d.plan)}${row('Renewal', d.renewal)}${row('How to cancel', cancel)}${d.guarantee ? row('Money-back guarantee', d.guarantee) : ''}
${button(billing, 'Manage or cancel your plan')}
<p style="font-size:12px;color:#6B7089;line-height:1.5"><a href="${esc(terms)}" style="color:#6B7089">Terms of Service</a></p>`,
    ),
    idempotencyKey: 'purchase-' + createHash('sha256').update(to + text).digest('hex'),
  };
}
