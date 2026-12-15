import Link from 'next/link';
import { brand } from '@/lib/brand';
import Logo from './Logo';
import SiteNav from './SiteNav';

export default function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-canvas-line/80 bg-canvas/85 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-3 md:gap-6">
        <Link href="/" className="flex items-center gap-2" aria-label={`${brand.name} home`}>
          <Logo />
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
