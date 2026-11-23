const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  } else {
    // No SMTP configured: build the message but print it instead of sending.
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

function htmlTemplate(title, message, link) {
  const url = link ? `${process.env.CLIENT_URL || 'http://localhost:5173'}${link}` : null;
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px">
    <h2 style="margin:0 0 8px;color:#0f766e">Campus360</h2>
    <h3 style="margin:0 0 12px;color:#111827">${title}</h3>
    <p style="color:#374151;line-height:1.5">${message}</p>
    ${url ? `<p><a href="${url}" style="display:inline-block;background:#0f766e;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open in Campus360</a></p>` : ''}
    <p style="color:#9ca3af;font-size:12px">You are receiving this because you use Campus360.</p>
  </div>`;
}

/** Sends an email. Never throws: a mail failure must not break the API call. */
async function sendMail({ to, subject, message, link }) {
  if (!to || process.env.NODE_ENV === 'test') return;
  try {
    const info = await getTransporter().sendMail({
      from: process.env.MAIL_FROM || 'Campus360 <no-reply@campus360.local>',
      to,
      subject: `[Campus360] ${subject}`,
      text: message,
      html: htmlTemplate(subject, message, link),
    });
    if (!process.env.SMTP_HOST) console.log(`[mail] (not sent, no SMTP) to=${to} subject="${subject}"`);
    return info;
  } catch (err) {
    console.error('[mail] failed:', err.message);
  }
}

module.exports = { sendMail };
