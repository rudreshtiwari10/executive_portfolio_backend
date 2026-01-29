require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('Testing Email Configuration...\n');
console.log('SMTP Settings:');
console.log('- Host:', process.env.SMTP_HOST);
console.log('- Port:', process.env.SMTP_PORT);
console.log('- User:', process.env.SMTP_USER);
console.log('- CEO Email:', process.env.CEO_EMAIL);
console.log('\nAttempting to send test email...\n');

// Create transporter
const port = parseInt(process.env.SMTP_PORT);
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: port,
  secure: port === 465, // true for 465, false for 587 (uses STARTTLS)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  debug: true, // Enable debug output
  logger: true // Enable logger
});

// Test email
const mailOptions = {
  from: process.env.CEO_EMAIL,
  to: process.env.CEO_EMAIL,
  subject: 'Portfolio Message System - Test Email',
  text: 'This is a test email from your portfolio message system. If you receive this, your email configuration is working correctly!',
  html: `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #667eea;">✅ Email System Test</h2>
      <p>This is a test email from your portfolio message system.</p>
      <p><strong>If you receive this, your email configuration is working correctly!</strong></p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #666; font-size: 14px;">
        System: Portfolio Message System<br>
        Time: ${new Date().toLocaleString()}
      </p>
    </div>
  `
};

// Send email with timeout
const timeout = setTimeout(() => {
  console.error('\n⏱️  Email sending timed out after 15 seconds');
  console.error('\nPlease verify:');
  console.error('1. Your email provider (email.com) allows SMTP access');
  console.error('2. The password provided is correct');
  console.error('3. SMTP host "smtp.email.com" is correct');
  console.error('\nYou may need to enable SMTP in your email.com account settings.');
  process.exit(1);
}, 15000);

transporter.sendMail(mailOptions, (error, info) => {
  clearTimeout(timeout);
  if (error) {
    console.error('❌ Email sending failed:');
    console.error(error.message);
    console.error('\nPossible issues:');
    console.error('1. SMTP host might be incorrect - verify with email.com documentation');
    console.error('2. Password format - remove spaces if any');
    console.error('3. SMTP access might not be enabled for your email.com account');
    console.error('4. Try these alternatives:');
    console.error('   - Use a Gmail account instead (easier setup)');
    console.error('   - Contact email.com support to enable SMTP');
    console.error('   - Use a service like SendGrid or AWS SES');
    process.exit(1);
  } else {
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('\nCheck your inbox at:', process.env.CEO_EMAIL);
    console.log('\nIf you don\'t see it:');
    console.log('- Check your spam/junk folder');
    console.log('- Wait a few minutes for delivery');
    process.exit(0);
  }
});
