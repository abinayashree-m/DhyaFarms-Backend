import exp from 'constants';
import fp from 'fastify-plugin';
import { Resend } from 'resend';
const resend = new Resend(process.env.EMAIL_API_KEY);

async function SendEmail( to, subject, html){
    const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to: to,
        subject: subject,
        html: html,
      });

      if (error) {
        return console.error({ error });
      }
      console.log(data);
      return data;
}

export default SendEmail;