export type EmailContent = {
  heading: string;
  paragraphs: string[];
  action?: { label: string; url: string };
  footnote?: string;
};

const PAGE = "#FBF8F4";
const INK = "#231F1C";
const MUTED = "#7A716A";
const ACCENT = "#EC6A3C";
const ACCENT_INK = "#A8411C";

/**
 * Escapes text for safe use in HTML content and attributes.
 * @param value raw text
 * @returns escaped text
 */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Renders a plain, warm email in the Pawdopt style.
 * @param content heading, body paragraphs, optional button and footnote
 * @returns matching html and plain-text bodies
 */
export function renderEmail(content: EmailContent): {
  html: string;
  text: string;
} {
  const { heading, paragraphs, action, footnote } = content;
  const body = paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:${INK}">${escapeHtml(p)}</p>`,
    )
    .join("");
  const button = action
    ? `<p style="margin:24px 0"><a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:${ACCENT_INK};color:#FFFFFF;font-size:16px;font-weight:600;text-decoration:none">${escapeHtml(action.label)}</a></p>`
    : "";
  const note = footnote
    ? `<p style="margin:24px 0 0;font-size:14px;line-height:20px;color:${MUTED}">${escapeHtml(footnote)}</p>`
    : "";
  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:${PAGE};font-family:Inter,Helvetica,Arial,sans-serif"><div style="max-width:480px;margin:0 auto"><p style="margin:0 0 24px;font-size:20px;font-weight:700;color:${ACCENT}">Pawdopt</p><h1 style="margin:0 0 16px;font-size:24px;line-height:32px;color:${INK}">${escapeHtml(heading)}</h1>${body}${button}${note}</div></body></html>`;

  const text = [
    heading,
    ...paragraphs,
    ...(action ? [`${action.label}: ${action.url}`] : []),
    ...(footnote ? [footnote] : []),
  ].join("\n\n");
  return { html, text };
}
