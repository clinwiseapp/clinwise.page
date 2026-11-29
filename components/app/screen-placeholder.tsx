/** Tela ainda não portada do app mobile. `screen` é o número da tela no protótipo ClinWise-APP. */
export function ScreenPlaceholder({ screen, title, description }: { screen: string; title: string; description: string }) {
  return (
    <section className="flex flex-col gap-3 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-subtle">Tela {screen} · em construção</p>
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{title}</h1>
      <p className="max-w-prose text-muted-foreground">{description}</p>
    </section>
  );
}
