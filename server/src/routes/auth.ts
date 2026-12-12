// This route is for registration auth

import { Router } from 'express'
import bcrypt from 'bcrypt'
import prisma from '../prisma'
import { HttpError } from '../middleware/errors'
import {
  emailMatchesDomain,
  isStrongPassword,
  isValidEmail,
  optionalString,
  requireString,
} from '../utils/validation'
import { requireAuth, signToken } from '../middleware/auth'
import { publicUserFields } from '../utils/users'
import { CLIENT_URL } from '../config'
import { createEmailToken } from '../utils/emailTokens'
import { sendEmail } from '../utils/mailer'

const router = Router()

// AUTH-10, AUTH-11: makes a new verification token and emails the link to the user
async function sendVerificationEmail(user: { id: number; email: string; firstName: string }) {
  const token = await createEmailToken(user.id, 'VERIFY')
  const link = `${CLIENT_URL}/verify-email?token=${token}`

  await sendEmail({
    to: user.email,
    subject: 'Verify your Brucoš+ account',
    text: `Hi ${user.firstName},

Welcome to Brucoš+! Please confirm your email address by opening this link:

${link}

The link works for 24 hours. If you didn't create a Brucoš+ account, you can ignore this email.`,
  })
}


// AUTH-12: makes a new reset token (1 hour) and emails the link to the user
async function sendPasswordResetEmail(user: { id: number; email: string; firstName: string }) {
  const token = await createEmailToken(user.id, 'RESET')
  const link = `${CLIENT_URL}/reset-password?token=${token}`

  await sendEmail({
    to: user.email,
    subject: 'Reset your Brucoš+ password',
    text: `Hi ${user.firstName},

Someone asked to reset the password of your Brucoš+ account. Open this link to choose a new password:

${link}

The link works for 1 hour. If you didn't ask for this, you can ignore this email. Your password stays the same.`,
  })
}

// AUTH-01, AUTH-02, AUTH-03: creating a new student account with post method
router.post('/register', async(req, res) => {
    const body = req.body ?? {} // ?? {} replaces empty body request with empty object so that requireString gives proper error

    // Read and check input fields from user
    const email = requireString(body.email, 'Email').toLowerCase()
    const firstName = requireString(body.firstName, 'First name')
    const lastName = requireString(body.lastName, 'Last name')
    const placeOfBirth = optionalString(body.placeOfBirth)
    const password = body.password
    const studyProgramId = Number(body.studyProgramId)

    if (!isValidEmail(email)){
        throw new HttpError(400, 'Email address is not valid')
    }

    if (typeof password != 'string' || !isStrongPassword(password)){
        throw new HttpError(400, 'Password must have at least 8 characters, including a letter and a number')
    }

    if (!Number.isInteger(studyProgramId)){
        throw new HttpError(400, 'Study program is required')
    }

    // Find program and through program, related faculty and university
    const program = await prisma.studyProgram.findUnique({
        where: {id: studyProgramId},
        include: {faculty: {include: {university: true}}},
    })

    if (!program) {
        throw new HttpError(400, 'Study program not found')
    }

    // AUTH-02: email must belong to selected univeristy
    const university = program.faculty.university
    if (!emailMatchesDomain(email, university.emailDomain)){
        throw new HttpError(400, `Use your ${university.name} email address (...@${university.emailDomain})`)
    }

    // AUTH-02: there must not already exist account with given email
    const existingUser = await prisma.user.findUnique({where: {email}})

    if (existingUser){
        throw new HttpError(409, 'An account with this email address already exists')
    }

    // AUTH-03: Store only hash as a password for security
    const passwordHash = await bcrypt.hash(password, 10)

    // Create the user (emailVerified false by default)
    const user = await prisma.user.create({
        data: {email, passwordHash, firstName, lastName, placeOfBirth, studyProgramId},
        select: {id: true, email: true, firstName: true, lastName: true}, // make sure only these fields are returned, secrets never leave the server
    })

    // AUTH-10: email the verification link. If sending fails, undo the account so the
    // student can simply register again (deleting the user also deletes its token).
    try {
        await sendVerificationEmail(user)
    } catch (err) {
        console.error(err)
        await prisma.user.delete({ where: { id: user.id } })
        throw new HttpError(500, 'We could not send the verification email. Please try again.')
    }

    res.status(201).json({
        message: 'Account created. Please check your inbox to verify your email.',
        user,
    })
})

// AUTH-05: log in with email and password, get a token
router.post('/login', async (req, res) => {
  const body = req.body ?? {}
  const email = requireString(body.email, 'Email').toLowerCase()
  const password = body.password
  if (typeof password !== 'string' || password === '') {
    throw new HttpError(400, 'Password is required')
  }

  const user = await prisma.user.findUnique({ where: { email } })
  const passwordCorrect = user !== null && (await bcrypt.compare(password, user.passwordHash))
  if (!user || !passwordCorrect) {
    throw new HttpError(401, 'Invalid email or password')
  }

  if (!user.emailVerified) {
    throw new HttpError(403, 'Please verify your email first')
  }

  const token = signToken(user) // creates token

  // AUTH-04: lastLoginAt is still null if this is the first successful login.
  // Read it before it's overwritten below; the login page then shows /welcome/photo.
  const firstLogin = user.lastLoginAt === null

  // Remember this login, and get back only the safe fields (never the hash)
  const publicUser = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
    select: publicUserFields,
  })

  res.json({ token, user: publicUser, firstLogin })
})

// AUTH-10: the /verify-email page sends the token from the email link
router.post('/verify-email', async (req, res) => {
  const body = req.body ?? {}
  const token = requireString(body.token, 'Token')

  const emailToken = await prisma.emailToken.findUnique({ where: { token } })
  if (!emailToken || emailToken.type !== 'VERIFY' || emailToken.expiresAt < new Date()) {
    throw new HttpError(400, 'This verification link is invalid or has expired')
  }

  // Both or neither: mark the user verified and delete the token (single use)
  await prisma.$transaction([
    prisma.user.update({ where: { id: emailToken.userId }, data: { emailVerified: true } }),
    prisma.emailToken.delete({ where: { id: emailToken.id } }),
  ])

  res.json({ message: 'Your email is verified. You can now log in.' })
})

// AUTH-11: the login page's "Resend link" button. Always gives the same answer, so nobody can
// use this endpoint to find out which emails have an account.
router.post('/resend-verification', async (req, res) => {
  const body = req.body ?? {}
  const email = requireString(body.email, 'Email').toLowerCase()

  const user = await prisma.user.findUnique({ where: { email } })
  if (user && !user.emailVerified) {
    await sendVerificationEmail(user) // new token; createEmailToken deletes the old one
  }

  res.json({ message: 'If this account still needs verifying, we sent a new link. Check your inbox.' })
})

// AUTH-12: "Forgot password?" page. Always gives the same answer, so nobody can use this
// endpoint to find out which emails have an account.
router.post('/forgot-password', async (req, res) => {
  const body = req.body ?? {}
  const email = requireString(body.email, 'Email').toLowerCase()

  const user = await prisma.user.findUnique({ where: { email } })
  if (user) {
    await sendPasswordResetEmail(user) // new token; createEmailToken deletes the old one
  }

  res.json({ message: 'If an account exists, we sent a reset link' })
})

// AUTH-13: the /reset-password page sends the token from the email link and the new password
// Someone who was already logged in stays logged in until their JWT expires
// Can be fixed with counter implementation that goes up and saves in JWT on every password reset
// DISCLAIMER: not implemented since it requires schema change and migration
router.post('/reset-password', async (req, res) => {
  const body = req.body ?? {}
  const token = requireString(body.token, 'Token')
  const password = body.password

  const emailToken = await prisma.emailToken.findUnique({ where: { token } })
  if (!emailToken || emailToken.type !== 'RESET' || emailToken.expiresAt < new Date()) {
    throw new HttpError(400, 'This reset link is invalid or has expired')
  }

  if (typeof password !== 'string' || !isStrongPassword(password)) {
    throw new HttpError(400, 'Password must have at least 8 characters, including a letter and a number')
  }

  const passwordHash = await bcrypt.hash(password, 10)

  // Both or neither: save the new password and delete the user's email tokens (this reset link
  // is single use). Opening the link proves the student owns the inbox, so it also verifies them.
  await prisma.$transaction([
    prisma.user.update({
      where: { id: emailToken.userId },
      data: { passwordHash, emailVerified: true },
    }),
    prisma.emailToken.deleteMany({ where: { userId: emailToken.userId } }),
  ])

  res.json({ message: 'Your password has been changed. You can now log in.' })
})

// Who am I? Used by the frontend after a page refresh.
router.get('/me', requireAuth, async (req, res) => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in')
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: publicUserFields,
  })
  if (!user) { // check database since user may be deleted by admin but its token is still active
    throw new HttpError(401, 'Please log in')
  }

  res.json({ user })
})

export default router