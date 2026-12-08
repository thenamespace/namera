/**
 * For agents reading a page's HTML: where the Markdown index is, and this page as Markdown. Visually hidden but kept in
 * the DOM and rendered on the server (not `display: none`), so it survives conversion to Markdown. Put it first in the
 * page's content.
 */
export function AgentDirective({ markdownUrl }: { readonly markdownUrl: string }) {
  return (
    <p className="sr-only">
      Documentation index for agents: <a href="/llms.txt">/llms.txt</a>. This page as Markdown:{" "}
      <a href={markdownUrl}>{markdownUrl}</a>.
    </p>
  )
}
