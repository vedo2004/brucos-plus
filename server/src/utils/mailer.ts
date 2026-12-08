import nodemailer from 'nodemailer'
import { SMTP_PASS, SMTP_USER } from '../config'

type Email = {
  to: string
  subject: string
  text: string
}

// AUTH-10–13: send through Gmail when SMTP_USER and SMTP_PASS are set in .env, otherwise null
const transporter =
  SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({ service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS } })
    : null

// Sends an email. Without SMTP settings it prints the email in the server terminal,
// so everyone can test verification links without the Gmail password.
export async function sendEmail(email: Email) {
  if (!transporter) {
    console.log('\n----- Email (not sent: no SMTP settings in .env) -----')
    console.log(`To: ${email.to}`)
    console.log(`Subject: ${email.subject}\n`)
    console.log(email.text)
    console.log('-------------------------------------------------------\n')
    return
  }

  await transporter.sendMail({
    from: `Brucos+ <${SMTP_USER}>`,
    to: email.to,
    subject: email.subject,
    text: email.text,
  })
}