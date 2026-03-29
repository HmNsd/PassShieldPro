import nodemailer from "nodemailer";

const RESET_CODE_EXPIRY_MINUTES = 15;

type SendPasswordResetCodeEmailInput = {
  email: string;
  code: string;
};

type SendPasswordResetCodeEmailResult = {
  debugCode?: string;
};

function getTransportConfig() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  if (!host || !port || !user || !pass || !from) {
    return null;
  }

  return {
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    from,
  };
}

export async function sendPasswordResetCodeEmail({
  email,
  code,
}: SendPasswordResetCodeEmailInput): Promise<SendPasswordResetCodeEmailResult> {
  const transportConfig = getTransportConfig();

  if (!transportConfig) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[dev-mail] Password reset code for ${email}: ${code}`);
      return { debugCode: code };
    }

    throw new Error("SMTP is not configured for password reset emails.");
  }

  const transporter = nodemailer.createTransport({
    host: transportConfig.host,
    port: transportConfig.port,
    secure: transportConfig.secure,
    auth: transportConfig.auth,
  });

  await transporter.sendMail({
    from: transportConfig.from,
    to: email,
    subject: "Your PassShieldPro password reset code",
    text: [
      "We received a request to reset your PassShieldPro login password.",
      "",
      `Verification code: ${code}`,
      `This code expires in ${RESET_CODE_EXPIRY_MINUTES} minutes.`,
      "",
      "If you did not request this, you can ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
        <h2 style="margin-bottom:12px">PassShieldPro password reset</h2>
        <p>We received a request to reset your PassShieldPro login password.</p>
        <p style="margin:24px 0;font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>
        <p>This code expires in ${RESET_CODE_EXPIRY_MINUTES} minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });

  return {};
}

export { RESET_CODE_EXPIRY_MINUTES };
