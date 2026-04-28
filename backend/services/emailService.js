const transporter = require('../config/email');
const Notification = require('../models/Notification');

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"HealthCare System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send error:', error.message);
    return false;
  }
};

const createNotification = async ({ recipient, type, title, message, email, relatedAppointment }) => {
  try {
    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      email,
      relatedAppointment,
    });

    if (email) {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0284c7; color: white; padding: 20px; text-align: center;">
            <h1>HealthCare System</h1>
          </div>
          <div style="padding: 20px; background: #f8fafc;">
            <h2>${title}</h2>
            <p>${message}</p>
          </div>
          <div style="padding: 10px; text-align: center; color: #64748b; font-size: 12px;">
            <p>This is an automated notification from HealthCare System</p>
          </div>
        </div>
      `;

      const sent = await sendEmail(email, title, emailHtml);
      if (sent) {
        notification.emailSent = true;
        notification.emailSentAt = new Date();
        await notification.save();
      }
    }

    return notification;
  } catch (error) {
    console.error('Notification creation error:', error.message);
  }
};

module.exports = { sendEmail, createNotification };
