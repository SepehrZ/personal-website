import Link from 'next/link';

/* The "Back to website" bar at the top of every project page. */
export function SiteBar({ page }: { page: string }) {
  return (
    <div className="sitebar" role="navigation" aria-label="Website">
      {/* every section has its own root layout, so this is a full page load and there is no use in loading the home page in advance */}
      <Link className="home" href="/#projects" prefetch={false}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Back to website
      </Link>
      <span className="where"><i>Sepehr.$H / Projects / </i>{page}</span>
    </div>
  );
}
