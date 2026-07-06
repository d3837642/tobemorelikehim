interface PageHeroProps {
  title: string;
  lead?: string;
  centered?: boolean;
}

export function PageHero({ title, lead, centered = false }: PageHeroProps) {
  return (
    <header
      className={`space-y-4 ${centered ? "mx-auto max-w-2xl text-center" : ""}`}
    >
      <div className="space-y-3">
        <h1 className="hero-title">{title}</h1>
        <span className={`entry-ornament ${centered ? "mx-auto" : ""}`} />
      </div>
      {lead ? <p className={`hero-lead ${centered ? "mx-auto" : ""}`}>{lead}</p> : null}
    </header>
  );
}
