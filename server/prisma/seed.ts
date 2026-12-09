import 'dotenv/config'
import bcrypt from 'bcrypt'
import { PrismaClient } from '../src/generated/prisma/client'

const prisma = new PrismaClient()

type SeedFaculty = {
  name: string
  address: string
  latitude: number
  longitude: number
  programs: string[]
}

type SeedUniversity = {
  name: string
  emailDomain: string
  faculties: SeedFaculty[]
}

// Faculty coordinates are APPROXIMATE. Before working on the dormitory maps,
// check each one: Google Maps → right-click the building → click the coordinates to copy.
const universities: SeedUniversity[] = [
  {
    name: 'University of Sarajevo (UNSA)',
    emailDomain: 'unsa.ba',
    faculties: [
      {
        name: 'Faculty of Electrical Engineering (ETF)',
        address: 'Zmaja od Bosne bb, Sarajevo',
        latitude: 43.8566,
        longitude: 18.3966,
        programs: ['Computer Science and Informatics', 'Automatic Control and Electronics'],
      },
      {
        name: 'School of Economics and Business (SEBS)',
        address: 'Trg oslobođenja – Alija Izetbegović 1, Sarajevo',
        latitude: 43.8573,
        longitude: 18.4137,
        programs: ['Management', 'Finance'],
      },
      {
        name: 'Faculty of Science (PMF)',
        address: 'Zmaja od Bosne 33-35, Sarajevo',
        latitude: 43.8561,
        longitude: 18.3987,
        programs: ['Mathematics', 'Biology'],
      },
    ],
  },
  {
    name: 'International University of Sarajevo (IUS)',
    emailDomain: 'ius.edu.ba',
    faculties: [
      {
        name: 'Faculty of Engineering and Natural Sciences',
        address: 'Hrasnička cesta 15, Sarajevo',
        latitude: 43.8295,
        longitude: 18.3127,
        programs: ['Computer Sciences and Engineering', 'Electrical and Electronics Engineering'],
      },
      {
        name: 'Faculty of Business and Administration',
        address: 'Hrasnička cesta 15, Sarajevo',
        latitude: 43.8295,
        longitude: 18.3127,
        programs: ['Management'],
      },
    ],
  },
  {
    name: 'Sarajevo School of Science and Technology (SSST)',
    emailDomain: 'ssst.edu.ba',
    faculties: [
      {
        name: 'Faculty of Computer Science',
        address: 'Hrasnička cesta 3a, Sarajevo',
        latitude: 43.8314,
        longitude: 18.3165,
        programs: ['Computer Science'],
      },
      {
        name: 'Faculty of Economics',
        address: 'Hrasnička cesta 3a, Sarajevo',
        latitude: 43.8314,
        longitude: 18.3165,
        programs: ['Economics'],
      },
    ],
  },
  {
    name: 'International Burch University (IBU)',
    emailDomain: 'ibu.edu.ba',
    faculties: [
      {
        name: 'Faculty of Engineering, Natural and Medical Sciences',
        address: 'Francuske revolucije bb, Ilidža',
        latitude: 43.8298,
        longitude: 18.3043,
        programs: ['Information Technologies', 'Software Engineering'],
      },
      {
        name: 'Faculty of Economics and Social Sciences',
        address: 'Francuske revolucije bb, Ilidža',
        latitude: 43.8298,
        longitude: 18.3043,
        programs: ['Management'],
      },
    ],
  },
]


async function main() {
  // 1. Start clean: delete children before parents
  await prisma.rating.deleteMany()
  await prisma.appointment.deleteMany()
  await prisma.lecturePost.deleteMany()
  await prisma.emailToken.deleteMany()
  await prisma.user.deleteMany()
  await prisma.scholarship.deleteMany()
  await prisma.studentGuide.deleteMany()
  await prisma.dormitory.deleteMany()
  await prisma.studyProgram.deleteMany()
  await prisma.faculty.deleteMany()
  await prisma.university.deleteMany()

  // 2. Universities with their faculties and programs
  for (const uni of universities) {
    await prisma.university.create({
      data: {
        name: uni.name,
        emailDomain: uni.emailDomain,
        faculties: {
          create: uni.faculties.map((faculty) => ({
            name: faculty.name,
            address: faculty.address,
            latitude: faculty.latitude,
            longitude: faculty.longitude,
            programs: {
              create: faculty.programs.map((programName) => ({ name: programName })),
            },
          })),
        },
      },
    })
  }

  // 3. The admin account (ADM-01: admins only come from the seed)
  const adminProgram = await prisma.studyProgram.findFirst({
    where: { name: 'Computer Science and Informatics' },
  })
  if (!adminProgram) {
    throw new Error('Seed error: study program for the admin was not found')
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin12345'
  await prisma.user.create({
    data: {
      email: 'admin@unsa.ba',
      passwordHash: await bcrypt.hash(adminPassword, 10),
      emailVerified: true,
      firstName: 'Brucoš',
      lastName: 'Admin',
      role: 'ADMIN',
      studyProgramId: adminProgram.id,
    },
  })

  // 4. Show what was created
  console.log('Seed finished:', {
    universities: await prisma.university.count(),
    faculties: await prisma.faculty.count(),
    programs: await prisma.studyProgram.count(),
    users: await prisma.user.count(),
  })
  console.log(`Admin login: admin@unsa.ba / ${adminPassword}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })