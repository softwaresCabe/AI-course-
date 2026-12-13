import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container-x max-w-lg py-24 text-center">
      <div className="text-5xl">🧭</div>
      <h1 className="h-display mt-4 text-3xl">Page not found</h1>
      <p className="mt-2 text-ink-soft">That page doesn’t exist, or it moved.</p>
      <Link href="/courses" className="btn-primary mt-8">Browse courses</Link>
    </div>
  );
}
