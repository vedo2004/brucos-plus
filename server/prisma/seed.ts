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
//what a guide should look like in the seed
type SeedGuide = {
  title: string
  category: string
  summary: string
  content: string
  officialUrl: string
  imageUrl: string
}

// LIFE-01, LIFE-02: starting guides

// Shown in every bank guide: the packages are not limited to BiH citizens,
// but international students need different documents.
const FOREIGN_STUDENT_NOTE =
  'International students: you can usually open the account too, but instead of a BiH ID card and CIPS registration you bring your passport, white card (residence registration) and temporary residence permit. Check with the branch before you go.'
const guides: SeedGuide[] = [
    {
    title: 'GRAS Student Transport Card',
    category: 'Transport',
    summary: 'Free public transport in Sarajevo Canton for full-time students, with an electronic card.',
    content: [
      'What it is',
      'An electronic card that lets full-time students ride trams, trolleybuses, buses and minibuses in Sarajevo Canton for free.',
      '',
      'Who can get it',
      'Full-time students of any university or college in Sarajevo Canton (UNSA, IUS, SSST, IBU and others).',
      '',
      'Documents you need',
      '- A certificate of full-time student status for the current academic year, issued by your university or faculty',
      '- Your ID card or student index (only shown, not kept)',
      '- One photo',
      '',
      'Where to go',
      'Bring the documents to a GRAS card issuing point: Ćumurija, Ilidža or Otoka. They make your card on the spot.',
      '',
      'Cost',
      'The card is free. Rides are then free as long as you carry the card.',
      '',
      'Important',
      '- Always carry the card when you ride. Without it you count as a passenger without a ticket and can be fined by the ticket inspector.',
      '- Renew the card at the start of every academic year with a new student status certificate. An expired card is treated the same as no card.',
    ].join('\n'),
    officialUrl: 'https://gras.ba/karte/',
    imageUrl: 'https://placehold.co/600x400?text=GRAS',
  },
    {
    title: 'Centrotrans Student Monthly Card',
    category: 'Transport',
    summary: 'Free public transport for full-time students. Apply online and pick the card up at a Centroshop.',
    content: [
      'What it is',
      'A student monthly card from Centrotrans that gives full-time students free rides on buses, minibuses, trams and trolleybuses in Sarajevo Canton, on both Centrotrans and GRAS vehicles. It is funded by Sarajevo Canton.',
      '',
      'Who can get it',
      'Full-time students of faculties in Sarajevo Canton, including first-year students.',
      '',
      'Documents you need',
      '- A photo (at least 600x600 px, JPG or PNG, max 1 MB)',
      '- The front side of your ID card (JPG or PNG, max 1 MB)',
      '- A confirmation of full-time student status from your faculty (JPG or PNG, max 1 MB)',
      '- Bring the original faculty confirmation when you pick up the card',
      '',
      'Where to go',
      'Apply online on the Centrotrans website: fill in the form, upload the three files and send it. After 5 working days, pick up the card at the Centroshop point you chose: Sarajevo bus station, Centroshop Ćumurija, or a kiosk at Baščaršija, Ciglane, Vogošća, Novi Grad, Stup or Ilidža.',
      '',
      'Cost',
      'A new card costs 2 KM. Rides are then free.',
      '',
      'Important',
      '- The card does not work on commercial and seasonal lines.',
      '- Renew the card at a Centroshop at the start of every academic year with a new proof of student status.',
      '- Questions: Viber/WhatsApp +387 62 72 11 18, weekdays 08:00–16:00.',
    ].join('\n'),
    officialUrl: 'https://centrotrans.com/gradski-prevoz/mjesecne-karte/studentske-mjesecne-karte/',
    imageUrl: 'https://placehold.co/600x400?text=Centrotrans',
  },
    {
    title: 'UniCredit Student Package',
    category: 'Banking',
    summary: 'Free current account, debit card and mobile banking for students.',
    content: [
      'What it is',
      'A student version of the UniCredit Standard package: a current account, a Debit Mastercard, mobile banking (m-ba) and internet banking (e-ba). Includes Apple Pay and Google Pay, free withdrawals at UniCredit ATMs in BiH, and yearly partner discounts for students.',
      '',
      'Who can get it',
      'Students and adult high school pupils. No monthly fee for students up to 26 who prove their student status; students over 26 renew the waiver each year with proof of status.',
      FOREIGN_STUDENT_NOTE,
      '',
      'Documents you need',
      '- ID card',
      '- CIPS registration (proof of address)',
      '- Proof of student status',
      '',
      'Where to go',
      'Apply online on the UniCredit website, or at any UniCredit branch.',
      '',
      'Cost',
      'Free with proof of student status (the regular fee is 5.49 KM per month).',
    ].join('\n'),
    officialUrl: 'https://www.unicredit.ba/ba/stanovnistvo/proizvodi_i_usluge/student_paket_racun.html',
    imageUrl: 'https://placehold.co/600x400?text=UniCredit',
  },
  {
    title: 'Raiffeisen CLUB Package',
    category: 'Banking',
    summary: 'Free youth account you can open from your phone, with a 50 KM welcome bonus until the end of 2026.',
    content: [
      'What it is',
      'A youth package with a current account, a contactless Mastercard, mobile banking with instant transfers to contacts, and Apple Pay or Google Pay.',
      '',
      'Who can get it',
      'Young people aged 14 to 26.',
      FOREIGN_STUDENT_NOTE,
      '',
      'Documents you need',
      'Not listed on the website; the app or online form asks for what is needed (usually your ID document).',
      '',
      'Where to go',
      'Open it online in about 3 minutes: in the Raiffeisen Mobile Banking app ("I want to become a bank client") or with the online form on the website.',
      '',
      'Cost',
      'Free until you start working or turn 26.',
      '',
      'Important',
      '- Welcome bonus: 50 KM for new clients with no earlier Raiffeisen account who open the package by 31 December 2026. It is paid after the package is activated and you collect the card.',
      '- Referral bonus: 50 KM for each friend who opens an account through you.',
    ].join('\n'),
    officialUrl: 'https://www.raiffeisenbank.ba/bs/marketing/raiffeisen-club/home.html',
    imageUrl: 'https://placehold.co/600x400?text=Raiffeisen',
  },
  {
    title: 'Sparkasse Full Cool Package',
    category: 'Banking',
    summary: 'Free student package with a debit card that works at Erste and Sparkasse ATMs across the region.',
    content: [
      'What it is',
      'A free bundle with a current account, a debit card, statements by email and mobile banking. Cash withdrawals are free at Erste and Sparkasse Group ATMs in many nearby countries, including Croatia, Serbia, Slovenia and Montenegro.',
      '',
      'Who can get it',
      'Students aged 14 to 26.',
      FOREIGN_STUDENT_NOTE,
      '',
      'Documents you need',
      '- A copy of your ID card or passport',
      '- CIPS or residence registration (original or certified copy, not older than 6 months)',
      '- A filled-in application form',
      '',
      'Where to go',
      'Any Sparkasse branch. You first open a current account, then ask for the Full Cool package. Free info line: 080 02 02 10.',
      '',
      'Cost',
      'Free.',
    ].join('\n'),
    officialUrl: 'https://www.sparkasse.ba/bs/stanovnistvo/racuni/paketi/full-cool',
    imageUrl: 'https://placehold.co/600x400?text=Sparkasse',
  },
  {
    title: 'ASA Banka Youth Package',
    category: 'Banking',
    summary: 'Free account, Mastercard and mobile banking for young people aged 15 to 26.',
    content: [
      'What it is',
      'A current account with no opening or maintenance fee, a specially designed Mastercard debit card, mobile banking, and statements by email.',
      '',
      'Who can get it',
      'Young people aged 15 to 26.',
      FOREIGN_STUDENT_NOTE,
      '',
      'Documents you need',
      'Not listed on the website; ask the branch (usually your ID document and proof of address).',
      '',
      'Where to go',
      'Fill in the short online form on the ASA Banka website and choose a branch; the bank contacts you to finish opening the account.',
      '',
      'Cost',
      'Free (0 KM per month).',
    ].join('\n'),
    officialUrl: 'https://www.asabanka.ba/paket-za-mlade/',
    imageUrl: 'https://placehold.co/600x400?text=ASA+Banka',
  },
  {
    title: 'Ziraat Bank Gen-Z Package',
    category: 'Banking',
    summary: 'Free account and Bankkart Gen-Z debit card for young people aged 15 to 25.',
    content: [
      'What it is',
      'A current account with a Bankkart Gen-Z debit card (contactless payments in BiH and abroad, 24/7 ATM withdrawals), the ZiraatBank BH Mobile app, and monthly statements by email.',
      '',
      'Who can get it',
      'Young people aged 15 to 25.',
      FOREIGN_STUDENT_NOTE,
      '',
      'Documents you need',
      'Not listed on the website; ask the branch (usually your ID document and proof of address).',
      '',
      'Where to go',
      'Any Ziraat Bank branch, the contact form on the website, or the customer centre at 081 920 088.',
      '',
      'Cost',
      'Free, with no hidden costs.',
    ].join('\n'),
    officialUrl: 'https://ziraatbank.ba/bs/gen-z',
    imageUrl: 'https://placehold.co/600x400?text=Ziraat+Bank',
  },
  {
    title: 'BBI Aktiv Package',
    category: 'Banking',
    summary: 'Low-cost account package for students, with free account opening and a debit card.',
    content: [
      'What it is',
      'A Bosna Bank International package with a current account, a MasterCard Debit card with no issue or annual fee, internet and mobile banking (eBBI, mBBI), statements by email, and free withdrawals at BBI and BH-network ATMs.',
      '',
      'Who can get it',
      'Mainly students (also pensioners and some other groups), who must prove their status. The package ends when you stop being a student.',
      FOREIGN_STUDENT_NOTE,
      '',
      'Documents you need',
      '- A copy of your ID card',
      '- A utility bill not older than 3 months (proof of address)',
      '- A signed application form',
      '- Proof of student status',
      '',
      'Where to go',
      'Any BBI branch.',
      '',
      'Cost',
      '3.99 KM per month.',
      '',
      'Important',
      '- Withdrawals at other banks\' ATMs cost 2.5% (at least 15 KM), so use BBI or BH-network ATMs.',
    ].join('\n'),
    officialUrl: 'https://bbi.ba/wp-content/uploads/2025/01/INFO-LIST-BBI-AKTIV-PAKET-15.01.2025.pdf',
    imageUrl: 'https://placehold.co/600x400?text=BBI',
  },
    {
    title: 'Student Health Clinic',
    category: 'Health',
    summary: 'The student clinic at Patriotske lige 36: GP, dentist, lab and specialists for students.',
    content: [
      'What it is',
      'The Student Polyclinic (Zavod za zdravstvenu zaštitu studenata Univerziteta u Sarajevu) is a health centre only for students. It has general practitioners, a dental unit, a laboratory, and specialists in gynecology, mental health, internal medicine, dermatology and ophthalmology. It also issues the medical certificate many faculties ask for at enrollment.',
      '',
      'Who can get it',
      'Students aged 18 to 27 with valid health insurance, mainly University of Sarajevo students. Students of other universities should call first.',
      'Students from Sarajevo Canton first ask their family doctor to transfer their medical records to the clinic. Students from other cantons open a file there by showing a validated health booklet.',
      'International students are usually covered by private insurance arranged with their university (for example, IUS students through Euroherc Osiguranje) and should ask their international office where to go.',
      '',
      'Documents you need',
      '- A validated health booklet (zdravstvena knjižica)',
      '- A referral from the clinic\'s GP (uputnica) for the lab and for mental health',
      '- Your ID card or student index for mental health visits',
      '',
      'Where to go',
      'Patriotske lige 36, Sarajevo. Phone: +387 33 251-870. Email: zdravljestudenata@gmail.com. General practice: weekdays 7:30–14:00. Blood is taken 7:30–9:30.',
      '',
      'Cost',
      'Visits are covered by your health insurance. The enrollment medical certificate costs 20 KM.',
      '',
      'Important',
      '- Most services need a validated health booklet, so renew its validation every year.',
      '- For blood tests, eat only a light meal 10 to 12 hours before (water is allowed).',
      '- Mental health: no appointment for the first visit, but you may have to wait; emergencies go first.',
      '- Opening hours of the specialist units may differ. Call before you go.',
    ].join('\n'),
    officialUrl: 'https://zdravljestudenata.ba/?page_id=98',
    imageUrl: 'https://placehold.co/600x400?text=Student+Clinic',
  },
    {
    title: 'BH Telecom Student NET',
    category: 'Telecom plans',
    summary: 'Student mobile packages with lots of internet, from 17 KM per month.',
    content: [
      'What it is',
      'Two mobile packages only for students, with a monthly fee:',
      '- Student NET: 17 KM per month, with mobile internet, minutes/SMS and bonus credit',
      '- Student NET+: 25 KM per month, with 60 GB at full 4G+ speed (then unlimited at lower speed), 1000 minutes/SMS, 20 KM bonus credit, 2 favourite numbers with cheaper calls, and 8.5 GB for use in Western Balkan countries',
      '',
      'Who can get it',
      'Only students who study in Bosnia and Herzegovina. This includes international students studying here.',
      '',
      'Documents you need',
      'Your ID card or passport and proof of student status. Ask the shop which certificate they accept.',
      '',
      'Where to go',
      'Any BH Telecom shop, or order online in the BH Telecom webshop.',
      '',
      'Cost',
      '17 KM (Student NET) or 25 KM (Student NET+) per month, with nothing to pay upfront.',
      '',
      'Important',
      '- You sign a 24-month contract.',
      '- Check the current amount of internet in Student NET before you sign. It has changed over time.',
      '- BH Telecom often runs promotions, such as 50% off the first 12 months. Ask in the shop what is on offer.',
    ].join('\n'),
    officialUrl: 'https://mojwebshop.bhtelecom.ba/INTERSHOP/web/BOS/BHTelecomWebShop-BHTelecom-Site/bs_BA/-/BAM/ViewProduct-Start?SKU=461600',
    imageUrl: 'https://placehold.co/600x400?text=BH+Telecom',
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

  //4. Student life guides (LIFE-01, LIFE-02)
  await prisma.studentGuide.createMany({ data: guides })

  // 5. Show what was created
  console.log('Seed finished:', {
    universities: await prisma.university.count(),
    faculties: await prisma.faculty.count(),
    programs: await prisma.studyProgram.count(),
    users: await prisma.user.count(),
    guides: await prisma.studentGuide.count(),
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