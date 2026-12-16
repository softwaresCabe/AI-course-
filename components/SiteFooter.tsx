import Link from 'next/link';
import { brand } from '@/lib/brand';
import Logo from './Logo';

const copyrightYear = new Date().getUTCFullYear();

export default function SiteFooter() {
  const social = Object.entries(brand.social).filter(([, url]) => url);
  return (
    <footer className="no-print mt-24 bg-ink text-white/70">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{brand.tagline} Short, hands-on lessons taught by AI teachers, with certificates employers can verify.</p>
          {social.length > 0 && (
            <div className="mt-4 flex gap-3 text-sm">
              {social.map(([k, url]) => (
                <a key={k} href={url} className="capitalize hover:text-white" rel="noopener" target="_blank">
                  {k}
                </a>
              ))}
            </div>
          )}
        </div>
        <FooterCol title="Learn" links={[['AI at Work', '/courses?track=work'], ['AI Builder', '/courses?track=builder'], ['Free AI Quickstart', '/courses/ai-quickstart'], ['Free guides', '/guides']]} />
        <FooterCol title="Company" links={[['Pricing', '/pricing'], ['For teams', '/teams'], ['Verify a certificate', '/certificates'], ['How our AI teachers work', '/legal/ai-disclosure']]} />
        <FooterCol title="Legal" links={[['Terms', '/legal/terms'], ['Privacy', '/legal/privacy'], ['Refunds', '/legal/refund-policy'], ['Certificate policy', '/legal/certificate-policy']]} />
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-2 py-5 text-xs text-white/50">
          <span>© {copyrightYear} {brand.name}. All lessons are original and narrated by AI teachers.</span>
          <a href={`mailto:${brand.supportEmail}`} className="hover:text-white">{brand.supportEmail}</a>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-widest text-white">{title}</div>
      <ul className="mt-4 space-y-2 text-sm">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
