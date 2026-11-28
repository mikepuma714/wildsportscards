import { Breadcrumbs } from "./breadcrumbs";

export function ContentPage({
  title,
  intro,
  href,
  children,
}: {
  title: string;
  intro?: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ name: title, href }]} />
      <div className="mx-auto mt-10 max-w-3xl">
        <h1 className="font-display text-5xl font-extrabold uppercase italic sm:text-6xl">{title}</h1>
        {intro && <p className="mt-4 text-lg text-ink/70">{intro}</p>}
        <div className="prose prose-lg mt-10 max-w-none prose-headings:font-display prose-headings:uppercase prose-headings:italic prose-headings:font-extrabold prose-a:text-pine-700">
          {children}
        </div>
      </div>
    </div>
  );
}
