import { escapeHtml } from './html'
import { buildAbsoluteUrl } from './seo'

export const PASSWORD_RESET_SUBJECT = 'Reset your SSE Hardware password'

/** `path` is the page that sets the new password, including the one-time token. */
export function buildPasswordResetEmail(params: { name?: string | null; path: string }): string {
  const url = escapeHtml(buildAbsoluteUrl(params.path))
  const greeting = params.name?.trim() ? `Hello ${escapeHtml(params.name.trim())},` : 'Hello,'

  return `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#111827;line-height:1.5;max-width:640px;">
      <h2 style="margin:0 0 12px;color:#6b2e8e;">Reset your password</h2>
      <p style="margin:4px 0;">${greeting}</p>
      <p style="margin:4px 0;">Use the button below to set a new password for your SSE Hardware account. The link works once and expires in 1 hour.</p>
      <p style="margin:16px 0;">
        <a href="${url}" style="display:inline-block;padding:10px 16px;background:#fd4d01;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:600;">Set a new password</a>
      </p>
      <p style="margin:4px 0;font-size:13px;color:#475569;">If the button does not work, copy this link into your browser:<br>${url}</p>
      <p style="margin:12px 0 0;font-size:13px;color:#475569;">If you did not ask for this, you can ignore this email. Your password will not change.</p>
    </div>
  `.trim()
}
