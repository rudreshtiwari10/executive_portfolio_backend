const nodemailer = require('nodemailer');

/**
 * Create email transporter
 * Configure with your email service credentials
 */
const createTransporter = () => {
  // For development, you can use a test account from Ethereal
  // For production, use real SMTP credentials (Gmail, SendGrid, AWS SES, etc.)

  if (process.env.NODE_ENV === 'production') {
    // Production configuration
    const port = parseInt(process.env.SMTP_PORT);
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: port,
      secure: port === 465, // true for 465, false for other ports (587 uses STARTTLS)
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Development configuration - using console log
    // You can configure Ethereal or other test email service here
    return {
      sendMail: async (mailOptions) => {
        console.log('\n========================================');
        console.log('📧 EMAIL NOTIFICATION (DEV MODE)');
        console.log('========================================');
        console.log('From:', mailOptions.from);
        console.log('To:', mailOptions.to);
        console.log('Subject:', mailOptions.subject);
        console.log('Text Content:');
        console.log(mailOptions.text);
        console.log('========================================\n');
        return { messageId: 'dev-mode-' + Date.now() };
      }
    };
  }
};

/**
 * Send notification email to CEO when new message is received
 */
const sendNewMessageNotification = async (message) => {
  try {
    const transporter = createTransporter();

    const adminPanelUrl = `${process.env.FRONTEND_URL || 'http://localhost:4005'}/admin/messages/${message._id}`;

    const mailOptions = {
      from: process.env.NOTIFICATION_EMAIL || 'noreply@portfolio.com',
      to: process.env.CEO_EMAIL || 'abhishek.ceo@countryedu.com',
      cc: process.env.OPERATIONS_EMAIL || 'operations@countryedu.com',
      subject: `New Message: ${message.purpose} - ${message.fullName}`,
      text: `
New Message Received
========================================

From: ${message.fullName}
Email: ${message.email}
Organization: ${message.organization || 'Not provided'}
Phone: ${message.phone || 'Not provided'}

Purpose: ${message.purpose}
${message.purposeDetail ? `Details: ${message.purposeDetail}` : ''}

Message:
${message.message}

Attachment: ${message.attachment ? 'Yes (' + message.attachment.originalName + ')' : 'No'}

Submitted: ${message.createdAt.toLocaleString()}

========================================
View and respond in admin panel:
${adminPanelUrl}
========================================
      `,
      html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
    .field { margin-bottom: 15px; }
    .label { font-weight: bold; color: #555; }
    .value { margin-top: 5px; }
    .message-box { background: white; padding: 15px; border-left: 4px solid #667eea; margin: 15px 0; }
    .footer { background: #333; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 10px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin:0;">📬 New Message Received</h2>
    </div>
    <div class="content">
      <div class="field">
        <div class="label">From:</div>
        <div class="value">${message.fullName}</div>
      </div>
      <div class="field">
        <div class="label">Email:</div>
        <div class="value"><a href="mailto:${message.email}">${message.email}</a></div>
      </div>
      ${message.organization ? `
      <div class="field">
        <div class="label">Organization:</div>
        <div class="value">${message.organization}</div>
      </div>
      ` : ''}
      ${message.phone ? `
      <div class="field">
        <div class="label">Phone:</div>
        <div class="value">${message.phone}</div>
      </div>
      ` : ''}
      <div class="field">
        <div class="label">Purpose:</div>
        <div class="value"><strong>${message.purpose}</strong></div>
      </div>
      ${message.purposeDetail ? `
      <div class="field">
        <div class="label">Details:</div>
        <div class="value">${message.purposeDetail}</div>
      </div>
      ` : ''}
      <div class="field">
        <div class="label">Message:</div>
        <div class="message-box">${message.message.replace(/\n/g, '<br>')}</div>
      </div>
      ${message.attachment ? `
      <div class="field">
        <div class="label">Attachment:</div>
        <div class="value">📎 ${message.attachment.originalName} (${(message.attachment.size / 1024).toFixed(2)} KB)</div>
      </div>
      ` : ''}
      <div class="field">
        <div class="label">Submitted:</div>
        <div class="value">${message.createdAt.toLocaleString()}</div>
      </div>
      <div style="text-align: center; margin-top: 20px;">
        <a href="${adminPanelUrl}" class="button">View & Respond in Admin Panel</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin:0;">Abhishek Singh - Portfolio Website</p>
      <p style="margin:5px 0 0 0; font-size: 12px;">This is an automated notification</p>
    </div>
  </div>
</body>
</html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Notification email sent:', info.messageId);
    return info;

  } catch (error) {
    console.error('Error sending notification email:', error);
    throw error;
  }
};

/**
 * Send response email to user
 */
const sendMessageResponse = async (message, response) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.CEO_EMAIL || 'abhishek.ceo@countryedu.com',
      to: message.email,
      cc: process.env.OPERATIONS_EMAIL || 'operations@countryedu.com',
      subject: `Re: ${message.purpose}`,
      text: `
Dear ${message.fullName},

Thank you for reaching out.

${response}

Best regards,
Abhishek Singh
Founder & CEO
CountryEdu & Abhishek & Company

Email: abhishek.ceo@countryedu.com
Operations: operations@countryedu.com

---
This is a response to your message submitted on ${message.createdAt.toLocaleDateString()}
      `,
      html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: white; padding: 30px; border: 1px solid #ddd; }
    .response { background: #f9f9f9; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; white-space: pre-wrap; }
    .signature { margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee; }
    .footer { background: #f5f5f5; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin:0;">Response to Your Message</h2>
    </div>
    <div class="content">
      <p>Dear ${message.fullName},</p>
      <p>Thank you for reaching out.</p>
      <div class="response">${response.replace(/\n/g, '<br>')}</div>
      <div class="signature">
        <p><strong>Best regards,</strong></p>
        <p>
          <strong>Abhishek Singh</strong><br>
          Founder & CEO<br>
          CountryEdu & Abhishek & Company
        </p>
        <p>
          Email: <a href="mailto:abhishek.ceo@countryedu.com">abhishek.ceo@countryedu.com</a><br>
          Operations: <a href="mailto:operations@countryedu.com">operations@countryedu.com</a>
        </p>
      </div>
    </div>
    <div class="footer">
      <p>This is a response to your message submitted on ${message.createdAt.toLocaleDateString()}</p>
    </div>
  </div>
</body>
</html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Response email sent:', info.messageId);
    return info;

  } catch (error) {
    console.error('Error sending response email:', error);
    throw error;
  }
};

module.exports = {
  sendNewMessageNotification,
  sendMessageResponse
};
