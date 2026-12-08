import nodemailer from "nodemailer";

type AuthEmail = {
  to: string;
  subject: string;
  text: string;
};

export async function sendAuthEmail({ to, subject, text }: AuthEmail) {
  const smtpUrl = process.env.SMTP_URL;
  const from = process.env.AUTH_EMAIL_FROM;

  if (!smtpUrl || !from) {
    throw new Error("Email delivery is not configured for this environment.");
  }

  const transport = nodemailer.createTransport(smtpUrl);
  await transport.sendMail({ from, to, subject, text });
}
