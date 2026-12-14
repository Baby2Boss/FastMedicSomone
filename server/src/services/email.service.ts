
import nodemailer from "nodemailer";

// =====================================================
// EMAIL TRANSPORTER
// =====================================================

const emailUser = process.env.EMAIL_USER;
const emailPassword = process.env.EMAIL_PASSWORD;

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.EMAIL_PORT || 587),
  secure: false,
  auth: {
    user: emailUser,
    pass: emailPassword
  }
});

// =====================================================
// SEND EMAIL
// =====================================================

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({
  to,
  subject,
  html
}: SendEmailOptions): Promise<void> => {
  if (!emailUser || !emailPassword) {
    throw new Error("Email service is not configured.");
  }

  await transporter.sendMail({
    from: `"FastMedicSomone" <${emailUser}>`,
    to,
    subject,
    html
  });
};
