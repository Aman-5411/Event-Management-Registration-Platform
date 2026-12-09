// Email utility with Ethereal fallback for development
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

let transporter: Transporter | null = null;
let isEthereal = false;

async function getTransporter(): Promise<Transporter> {
  if (transporter) return transporter;
  
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  
  // Use configured SMTP if available
  if (smtpHost && smtpPort && smtpUser && smtpPass) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort),
      secure: parseInt(smtpPort) === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    
    console.log('✅ Using configured SMTP server');
    return transporter;
  }
  
  // Fallback to Ethereal for development
  try {
    const testAccount = await nodemailer.createTestAccount();
    
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    
    isEthereal = true;
    console.log('📧 Using Ethereal test account for email');
    console.log('   User:', testAccount.user);
    
    return transporter;
  } catch (error) {
    console.error('❌ Failed to create Ethereal account:', error);
    throw new Error('Email service unavailable');
  }
}

export interface SendConfirmationEmailParams {
  to: string;
  participantName: string;
  eventName: string;
  eventDate: Date;
  eventTime: string;
  venue: string;
  mode: string;
  ticketCategory: string;
  registrationCode: string;
  confirmationUrl: string;
}

export async function sendConfirmationEmail(params: SendConfirmationEmailParams): Promise<void> {
  try {
    const transport = await getTransporter();
    
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Registration Confirmation</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #FAF9F6;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 600px; max-width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #0F5132 0%, #0A3622 100%); border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; font-family: 'Plus Jakarta Sans', sans-serif;">
                Registration Confirmed! 🎉
              </h1>
              <p style="margin: 12px 0 0; color: #ECFDF5; font-size: 16px;">
                You're all set for ${params.eventName}
              </p>
            </td>
          </tr>
          
          <!-- Greeting -->
          <tr>
            <td style="padding: 32px 40px 24px;">
              <p style="margin: 0; color: #111827; font-size: 16px; line-height: 1.5;">
                Hi <strong>${params.participantName}</strong>,
              </p>
              <p style="margin: 16px 0 0; color: #374151; font-size: 15px; line-height: 1.6;">
                Thank you for registering! Your spot is confirmed and we can't wait to see you at the event.
              </p>
            </td>
          </tr>
          
          <!-- Registration Code -->
          <tr>
            <td style="padding: 0 40px 24px;">
              <div style="background-color: #ECFDF5; border: 2px solid #0F5132; border-radius: 8px; padding: 20px; text-align: center;">
                <p style="margin: 0; color: #374151; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">
                  Your Registration Code
                </p>
                <p style="margin: 8px 0 0; color: #0F5132; font-size: 24px; font-weight: 700; font-family: 'JetBrains Mono', monospace; letter-spacing: 1px;">
                  ${params.registrationCode}
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Event Details -->
          <tr>
            <td style="padding: 0 40px 24px;">
              <h2 style="margin: 0 0 16px; color: #111827; font-size: 18px; font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif;">
                Event Details
              </h2>
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                    <span style="color: #6B7280; font-size: 14px;">📅 Date</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                    <span style="color: #111827; font-size: 14px; font-weight: 500;">
                      ${new Date(params.eventDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                    <span style="color: #6B7280; font-size: 14px;">🕐 Time</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                    <span style="color: #111827; font-size: 14px; font-weight: 500;">${params.eventTime}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB;">
                    <span style="color: #6B7280; font-size: 14px;">📍 ${params.mode === 'ONLINE' ? 'Platform' : 'Venue'}</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #E5E7EB; text-align: right;">
                    <span style="color: #111827; font-size: 14px; font-weight: 500;">${params.venue || params.mode}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0;">
                    <span style="color: #6B7280; font-size: 14px;">🎫 Ticket</span>
                  </td>
                  <td style="padding: 12px 0; text-align: right;">
                    <span style="color: #111827; font-size: 14px; font-weight: 500;">${params.ticketCategory}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- CTA Button -->
          <tr>
            <td style="padding: 0 40px 32px; text-align: center;">
              <a href="${params.confirmationUrl}" style="display: inline-block; padding: 14px 32px; background-color: #0F5132; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 15px; font-weight: 600; transition: background-color 0.2s;">
                View Your Ticket & QR Code
              </a>
            </td>
          </tr>
          
          <!-- Important Note -->
          <tr>
            <td style="padding: 0 40px 32px;">
              <div style="background-color: #FFF1ED; border-left: 4px solid #C8553D; border-radius: 4px; padding: 16px;">
                <p style="margin: 0; color: #111827; font-size: 14px; font-weight: 600;">
                  📌 Important
                </p>
                <p style="margin: 8px 0 0; color: #374151; font-size: 13px; line-height: 1.5;">
                  Please save your registration code and bring your ticket (digital or printed) to the event. You can download your QR code ticket from the confirmation page.
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #F9FAFB; border-radius: 0 0 12px 12px; text-align: center;">
              <p style="margin: 0; color: #6B7280; font-size: 13px; line-height: 1.5;">
                If you have any questions, please contact the event organizer.<br>
                This is an automated confirmation email.
              </p>
            </td>
          </tr>
        </table>
        
        <!-- Email Footer -->
        <table role="presentation" style="width: 600px; max-width: 100%; margin-top: 20px; border-collapse: collapse;">
          <tr>
            <td style="padding: 0 20px; text-align: center;">
              <p style="margin: 0; color: #9CA3AF; font-size: 12px;">
                © ${new Date().getFullYear()} Event Management Platform. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
    
    const info = await transport.sendMail({
      from: process.env.SMTP_FROM || '"Event Platform" <noreply@eventcraft.io>',
      to: params.to,
      subject: `✅ Registration Confirmed - ${params.eventName}`,
      html: htmlContent,
      text: `
Registration Confirmed!

Hi ${params.participantName},

Thank you for registering for ${params.eventName}!

Registration Code: ${params.registrationCode}

Event Details:
- Date: ${new Date(params.eventDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
- Time: ${params.eventTime}
- ${params.mode === 'ONLINE' ? 'Platform' : 'Venue'}: ${params.venue || params.mode}
- Ticket: ${params.ticketCategory}

View your ticket and QR code: ${params.confirmationUrl}

Please save your registration code and bring your ticket to the event.

If you have any questions, please contact the event organizer.
      `.trim(),
    });
    
    if (isEthereal) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('📧 Ethereal preview URL:', previewUrl);
    } else {
      console.log('✅ Confirmation email sent to:', params.to);
    }
  } catch (error) {
    // Log error but don't fail registration
    console.error('❌ Failed to send confirmation email:', error);
    console.log('⚠️  Registration completed successfully, but email failed to send');
  }
}
