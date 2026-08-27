// Minimal, pluggable mail utility.
//
// No SMTP provider is wired up yet (no nodemailer/SendGrid/SES credentials
// in this environment). Rather than pretending an email was sent, this
// logs the real, usable reset link to the server console so the flow is
// fully functional end-to-end in development.
//
// To go live: install `nodemailer` (or your provider's SDK), add SMTP_HOST /
// SMTP_USER / SMTP_PASS / SMTP_FROM to .env, and replace the body of
// sendPasswordResetEmail with an actual send call. Nothing else in the
// forgot-password flow needs to change.
export const sendPasswordResetEmail = async (email, resetLink) => {
  console.log(
    `\n[mailer] Password reset requested for ${email}.\n` +
      `[mailer] Reset link (would be emailed in production): ${resetLink}\n`,
  );
  return true;
};
