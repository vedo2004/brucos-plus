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

const router = Router()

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

    if (!isValidEmail){
        throw new HttpError(400, 'Email adress is not valid')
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

    res.status(201).json({
        message: 'Account created. Please check your inbox to verify your email.',
        user,
    })
})

export default router