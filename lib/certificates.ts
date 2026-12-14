import 'server-only';
import { q1 } from './db';
import { randomCode } from './auth';
import { brand } from './brand';

export interface Certificate {
  id: string;
  user_id: string;
  course_slug: string;
  name_on_cert: string;
  score: number;
  issued_at: string;
  revoked_at: string | null;
  [k: string]: unknown;
}

export async function issueCertificate(userId: string, courseSlug: string, name: string, score: number) {
  const existing = await q1<Certificate>('SELECT * FROM certificates WHERE user_id = $1 AND course_slug = $2', [userId, courseSlug]);
  if (existing) {
    // Keep the original issue date; record the best score.
    return (await q1<Certificate>('UPDATE certificates SET score = GREATEST(score, $2), revoked_at = NULL WHERE id = $1 RETURNING *', [existing.id, score]))!;
  }
  const id = `WS-${randomCode(4)}-${randomCode(4)}`;
  return (await q1<Certificate>(
    'INSERT INTO certificates (id, user_id, course_slug, name_on_cert, score) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [id, userId, courseSlug, name.trim().slice(0, 80), score],
  ))!;
}

export async function getCertificate(id: string) {
  if (!/^(WS|SS)-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(id)) return undefined;
  return q1<Certificate>('SELECT * FROM certificates WHERE id = $1', [id]);
}

export const certificateUrl = (id: string) => `${brand.url}/certificates/${id}`;

/** LinkedIn "Add license or certification" deep link. */
export function linkedInAddUrl(cert: Certificate, courseTitle: string) {
  const d = new Date(cert.issued_at);
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: courseTitle,
    organizationName: brand.name,
    issueYear: String(d.getUTCFullYear()),
    issueMonth: String(d.getUTCMonth() + 1),
    certUrl: certificateUrl(cert.id),
    certId: cert.id,
  });
  if (process.env.LINKEDIN_ORGANIZATION_ID) params.set('organizationId', process.env.LINKEDIN_ORGANIZATION_ID);
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}
