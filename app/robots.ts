import type { MetadataRoute } from 'next';
import { brand } from '@/lib/brand';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/dashboard', '/admin', '/checkout', '/auth/', '/billing/'] }],
    sitemap: `${brand.url}/sitemap.xml`,
  };
}
