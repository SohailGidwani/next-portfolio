/**
 * Thin accent hairline showing page scroll progress. Driven by the browser's
 * own scroll timeline (see motion.css), so it costs no script and never lags
 * the page. Render inside a header bar; it pins itself to the bottom edge.
 */
export default function ReadingProgress() {
  return (
    <div
      aria-hidden
      className="reading-progress absolute bottom-[-1px] left-0 right-0 h-px origin-left bg-accent"
      // Inline on purpose: the CSS minifier folds a stylesheet's timeline into
      // the animation shorthand, which browsers then reject.
      style={{ animationTimeline: "scroll(root)" }}
    />
  )
}
