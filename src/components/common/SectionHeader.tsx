interface SectionHeaderProps {
  kicker: string;
  title: string;
  text?: string;
  center?: boolean;
}

export function SectionHeader({ kicker, title, text, center = false }: SectionHeaderProps) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">{kicker}</p>
      <h2 className="mt-3 text-3xl font-bold leading-[1.15] text-ink sm:text-[2.5rem]">{title}</h2>
      {text && <p className="mt-4 text-slate-600">{text}</p>}
    </div>
  );
}
