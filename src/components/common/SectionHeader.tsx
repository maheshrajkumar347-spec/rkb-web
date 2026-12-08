interface SectionHeaderProps {
  kicker: string;
  title: string;
  text?: string;
  center?: boolean;
}

export function SectionHeader({ kicker, title, text, center = false }: SectionHeaderProps) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">{kicker}</p>
      <h2 className="mt-3 text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-[2.5rem]">
        {title}
      </h2>
      {text && <p className="mt-4 text-base leading-relaxed text-slate-700">{text}</p>}
    </div>
  );
}
