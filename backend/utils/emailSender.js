import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail', // you can change this depending on the provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendLowAttendanceEmail = async ({ to, studentName, subjectName, percentage }) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: `Attendance Alert: Low Attendance in ${subjectName}`,
      html: `
        <h2>Attendance Alert System</h2>
        <p>Dear ${studentName},</p>
        <p>This is an automated alert regarding your attendance.</p>
        <p>Your attendance for <strong>${subjectName}</strong> has fallen to <strong>${percentage}%</strong>.</p>
        <p>A minimum of 75% is required. Please attend the upcoming classes to avoid consequences.</p>
        <br/>
        <p>Regards,<br/>College Administration</p>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Alert email sent:', info.response);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
