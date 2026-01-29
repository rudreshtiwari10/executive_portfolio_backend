require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('🔧 Testing Gmail SMTP Configuration...\n');
console.log('Settings:');
console.log('- Host:', process.env.SMTP_HOST);
console.log('- Port:', process.env.SMTP_PORT);
console.log('- User:', process.env.SMTP_USER);
console.log('- To:', process.env.CEO_EMAIL);
console.log('\n📧 Sending test email...\n');

async function testEmail() {
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: true, // SSL
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    // Send test email
    const info = await transporter.sendMail({
      from: process.env.CEO_EMAIL,
      to: process.env.CEO_EMAIL,
      subject: '✅ Portfolio Message System - Test Email',
      text: 'This is a test email from your portfolio message system. If you receive this, Gmail SMTP is working correctly!',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; background: #f8f9fa; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
            <h1 style="color: white; margin: 0;">✅ Success!</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 10px; margin-top: 20px;">
            <h2 style="color: #333;">Gmail SMTP Configuration Working!</h2>
            <p style="color: #666; line-height: 1.6;">
              This is a test email from your portfolio message system.
            </p>
            <p style="color: #666; line-height: 1.6;">
              <strong>If you're reading this, your email configuration is working correctly!</strong>
            </p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #999; font-size: 14px;">
              System: Portfolio Message System<br>
              Time: ${new Date().toLocaleString()}<br>
              SMTP: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}
            </p>
          </div>
        </div>
      `
    });

    console.log('✅ SUCCESS! Test email sent!');
    console.log('📬 Message ID:', info.messageId);
    console.log('\n📥 Check your inbox: ' + process.env.CEO_EMAIL);
    console.log('\n💡 Tips:');
    console.log('   - Check spam/junk folder if not in inbox');
    console.log('   - Email may take 1-2 minutes to arrive');
    console.log('   - Gmail SMTP is working correctly!\n');

  } catch (error) {
    console.error('❌ ERROR sending email:');
    console.error(error.message);
    console.error('\n🔍 Possible issues:');
    console.error('1. App Password is incorrect');
    console.error('2. 2-Step Verification not enabled in Google Account');
    console.error('3. App Password was revoked');
    console.error('4. Gmail account has security restrictions');
    console.error('\n🔧 To fix:');
    console.error('- Go to: https://myaccount.google.com/apppasswords');
    console.error('- Generate a new App Password');
    console.error('- Update the password in .env file\n');
  }
}

testEmail();
