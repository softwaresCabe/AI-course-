/** Lightweight placeholder shown while a signed-in page loads its data. */
export default function PageSkeleton({ variant = 'page' }: { variant?: 'page' | 'lesson' }) {
  const bar = 'animate-pulse rounded-xl bg-canvas-line/70';
  return (
    <div className="container-x py-10" aria-busy="true" aria-label="Loading">
      <div className={`${bar} h-4 w-32`} />
      <div className={`${bar} mt-4 h-9 w-2/3 max-w-xl`} />
      <div className={`${bar} mt-3 h-5 w-1/2 max-w-md`} />
      {variant === 'lesson' ? (
        <div className={`${bar} mt-8 aspect-[16/10] w-full max-w-4xl !rounded-3xl sm:aspect-[16/9]`} />
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((k) => <div key={k} className={`${bar} h-40 !rounded-2xl`} />)}
        </div>
      )}
    </div>
  );
}
