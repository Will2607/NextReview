/**
 * Learning objective: consume custom @theme utilities. bg-study-brand and
 * rounded-study-card exist only after theme-example.css (or equivalent @theme
 * in an isolated app's Tailwind entry) is processed. This file does not
 * import that CSS; duplicate @import "tailwindcss" would stack Preflight.
 *
 * text-[var(--study-note-color)] reads the :root variable from that sheet,
 * which is not a generated utility namespace.
 */

export function ThemeExample() {
  return (
    <section className="mx-auto max-w-lg p-4">
      <article className="bg-study-surface text-study-text rounded-study-card border border-slate-200 p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Theme preview
        </p>
        <h2 className="mt-2 text-xl font-bold">Study brand surface</h2>
        <p className="study-theme-note mt-2 text-sm">
          Body copy uses the ordinary :root token --study-note-color via the
          .study-theme-note rule in theme-example.css.
        </p>
        <p className="mt-4 rounded-md bg-study-brand px-3 py-2 text-sm font-semibold text-white">
          bg-study-brand · published accent
        </p>
      </article>
    </section>
  );
}
