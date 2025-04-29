import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE, // true for port 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.RESEND_API_KEY,
  },
});

async function sendEmail(to, subject, emailHtml){
  const mailOptions = {
    from: process.env.EMAIL_FROM, // Must be verified in Resend
    to:to, // Must be your verified/test email unless domain is verified
    subject: subject,
    html: emailHtml,
  };

  await transporter.sendMail(mailOptions);

}

export default sendEmail;