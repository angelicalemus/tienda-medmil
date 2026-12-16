import { NoiseOverlay, WaveBackground } from "@caeher/meridian-ui";

export const STORE_WAVE = ["#fb7185", "#f472b6", "#fdba74"] as const;

export function FxHero({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`fx-surface overflow-hidden rounded-3xl bg-neutral-950 px-5 py-6 text-white sm:px-8 sm:py-9 ${className ?? ""}`}>
      <WaveBackground colors={STORE_WAVE} intensity={0.7} speed={0.2} edges="bottom" layer="under" />
      <NoiseOverlay layer="under" opacity={0.22} />
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-200">{eyebrow}</p>
      <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 max-w-md text-sm text-white/75">{description}</p>}
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </section>
  );
}
