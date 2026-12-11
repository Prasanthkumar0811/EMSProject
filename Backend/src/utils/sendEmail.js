
import transporter from '../config/email.js';

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    html
  };

  const result = await transporter.sendMail(mailOptions);

  return result;
};

export default sendEmail;
