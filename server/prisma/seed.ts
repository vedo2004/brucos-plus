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

// One location per campus: every faculty on the campus uses it.
// Coordinates checked in Google Maps (DORM-06 depends on them).
const IUS_CAMPUS = { address: 'Hrasnička cesta 15, Sarajevo', latitude: 43.8217, longitude: 18.3090 }
const SSST_CAMPUS = { address: 'Hrasnička cesta 3a, Sarajevo', latitude: 43.8238, longitude: 18.3083 }
const IBU_CAMPUS = { address: 'Francuske revolucije bb, Ilidža', latitude: 43.8186, longitude: 18.3120 }
const universities: SeedUniversity[] = [
  {
    name: 'University of Sarajevo (UNSA)',
    emailDomain: 'unsa.ba',
    faculties: [
      {
        name: 'Faculty of Electrical Engineering (ETF)',
        address: 'Zmaja od Bosne bb, Sarajevo',
        latitude: 43.8566,
        longitude: 18.3983,
        programs: ['Computer Science and Informatics', 'Automatic Control and Electronics'],
      },
      {
        name: 'School of Economics and Business (SEBS)',
        address: 'Trg oslobođenja – Alija Izetbegović 1, Sarajevo',
        latitude: 43.8587,
        longitude: 18.4247,
        programs: ['Management', 'Finance'],
      },
      {
        name: 'Faculty of Science (PMF)',
        address: 'Zmaja od Bosne 33-35, Sarajevo',
        latitude: 43.8542,
        longitude: 18.3946,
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
        ...IUS_CAMPUS,
        programs: [
          'Computer Sciences and Engineering',
          'Electrical and Electronics Engineering',
          'Software Engineering',
          'Artificial Intelligence and Data Engineering',
          'Genetics and Bioengineering',
          'Mechanical Engineering',
          'Architecture',
        ],
      },
      {
        name: 'Faculty of Business and Administration',
        ...IUS_CAMPUS,
        programs: [
          'Management',
          'Economics',
          'International Business and Finance',
          'Political Science and International Relations',
          'Hospitality and Tourism Management',
        ],
      },
      {
        name: 'Faculty of Arts and Social Sciences',
        ...IUS_CAMPUS,
        programs: ['Psychology', 'Visual Arts and Visual Communications Design', 'English Language and Literature'],
      },
      {
        name: 'Faculty of Law',
        ...IUS_CAMPUS,
        programs: ['Law'],
      },
      {
        name: 'Faculty of Education',
        ...IUS_CAMPUS,
        programs: [
          'English Language and Literature Teaching',
          'Computer Education and Instructional Technology',
          'Turkish Language and Literature Teaching',
        ],
      },
    ],
  },
  {
    name: 'Sarajevo School of Science and Technology (SSST)',
    emailDomain: 'ssst.edu.ba',
    // SSST's website lists programmes without faculty names; the grouping below is ours.
    faculties: [
      {
        name: 'Faculty of Computer Science',
        ...SSST_CAMPUS,
        programs: ['Computer Science', 'Game Development and Design', 'Information Systems'],
      },
      {
        name: 'Faculty of Economics',
        ...SSST_CAMPUS,
        programs: ['Economics'],
      },
      {
        name: 'Faculty of Political Science and International Relations',
        ...SSST_CAMPUS,
        programs: ['Political Science and International Relations'],
      },
      {
        name: 'Faculty of Modern Languages',
        ...SSST_CAMPUS,
        programs: ['English Language', 'German Language'],
      },
      {
        name: 'Sarajevo Medical School',
        ...SSST_CAMPUS,
        programs: ['Medicine', 'Dentistry', 'Pharmacy', 'Physiotherapy', 'Health Care'],
      },
      {
        name: 'Sarajevo Film Academy',
        ...SSST_CAMPUS,
        programs: ['Film Making'],
      },
    ],
  },
  {
    name: 'International Burch University (IBU)',
    emailDomain: 'ibu.edu.ba',
    faculties: [
      {
        name: 'Faculty of Engineering, Natural and Medical Sciences',
        ...IBU_CAMPUS,
        programs: [
          'Information Technologies',
          'Software Engineering',
          'Electrical and Electronics Engineering',
          'Genetics and Bioengineering',
          'Architecture',
          'Civil Engineering',
        ],
      },
      {
        name: 'Faculty of Economics and Social Sciences',
        ...IBU_CAMPUS,
        programs: ['Management', 'International Relations and European Studies', 'Banking and Finance'],
      },
      {
        name: 'Faculty of Education and Humanities',
        ...IBU_CAMPUS,
        programs: [
          'English Language and Literature',
          'Oriental Philology',
          'Graphic Design and Multimedia',
          'Digital Communications and Public Relations',
          'Film and Video Production',
        ],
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
    imageUrl: '/images/guides/gras.png',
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
    imageUrl: '/images/guides/centrotrans.png',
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
    imageUrl: '/images/guides/unicredit.png',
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
    imageUrl: '/images/guides/raiffeisen.png',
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
    imageUrl: '/images/guides/sparkasse.png',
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
    imageUrl: '/images/guides/asabanka.png',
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
    imageUrl: '/images/guides/ziraatbank.png',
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
      "- Withdrawals at other banks' ATMs cost 2.5% (at least 15 KM), so use BBI or BH-network ATMs.",
    ].join('\n'),
    officialUrl: 'https://bbi.ba/wp-content/uploads/2025/01/INFO-LIST-BBI-AKTIV-PAKET-15.01.2025.pdf',
    imageUrl: '/images/guides/bbi.png',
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
      "- A referral from the clinic's GP (uputnica) for the lab and for mental health",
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
    imageUrl: '/images/guides/student-clinic.png',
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
    officialUrl:
      'https://mojwebshop.bhtelecom.ba/INTERSHOP/web/BOS/BHTelecomWebShop-BHTelecom-Site/bs_BA/-/BAM/ViewProduct-Start?SKU=461600',
    imageUrl: '/images/guides/bhtelecom.png',
  },
]
// LIFE-06: places on each guide's map, linked to the guide by its title.
// Coordinates copied from Google Maps (Dec 2026).
type SeedLocation = {
  name: string
  address: string
  latitude: number
  longitude: number
}
const guideLocations: Record<string, SeedLocation[]> = {
  'GRAS Student Transport Card': [
    { name: 'GRAS card office Ćumurija', address: 'Ćumurija 4, Sarajevo', latitude: 43.857395, longitude: 18.42641 },
    { name: 'GRAS card office Ilidža', address: 'Ilidža', latitude: 43.830424, longitude: 18.309244 },
    { name: 'GRAS card office Otoka', address: 'Otoka, Sarajevo', latitude: 43.847764, longitude: 18.367421 },
  ],
  'Centrotrans Student Monthly Card': [
    { name: 'Centroshop Ćumurija', address: 'Ćumurija, Sarajevo', latitude: 43.857333, longitude: 18.426522 },
    { name: 'Sarajevo bus station', address: 'Put života 8, Sarajevo', latitude: 43.858826, longitude: 18.397002 },
    { name: 'Centroshop Ilidža', address: 'Ilidža', latitude: 43.831255, longitude: 18.308658 },
    { name: 'Centroshop Stup', address: 'Stup, Sarajevo', latitude: 43.843277, longitude: 18.328017 },
    { name: 'Centrotrans kiosk', address: 'Sarajevo', latitude: 43.845024, longitude: 18.340835 },
  ],
  'UniCredit Student Package': [
    { name: 'UniCredit Ilidža', address: 'Ilidža', latitude: 43.830371, longitude: 18.306438 },
    { name: 'UniCredit Otoka', address: 'Otoka, Sarajevo', latitude: 43.849367, longitude: 18.365517 },
    { name: 'UniCredit Maršala Tita', address: 'Maršala Tita, Sarajevo', latitude: 43.85885, longitude: 18.419653 },
  ],
  'Raiffeisen CLUB Package': [
    { name: 'Raiffeisen Baščaršija', address: 'Baščaršija, Sarajevo', latitude: 43.859333, longitude: 18.430624 },
    { name: 'Raiffeisen Zmaja od Bosne', address: 'Zmaja od Bosne, Sarajevo', latitude: 43.854831, longitude: 18.398141 },
    { name: 'Raiffeisen Ilidža', address: 'Ilidža', latitude: 43.830382, longitude: 18.305617 },
  ],
  'Sparkasse Full Cool Package': [
    { name: 'Sparkasse Ilidža', address: 'Ilidža', latitude: 43.829861, longitude: 18.303922 },
    { name: 'Sparkasse Zmaja od Bosne', address: 'Zmaja od Bosne, Sarajevo', latitude: 43.855157, longitude: 18.399615 },
    { name: 'Sparkasse Zelenih beretki', address: 'Zelenih beretki, Sarajevo', latitude: 43.858398, longitude: 18.42853 },
  ],
  'ASA Banka Youth Package': [
    { name: 'ASA Banka Strossmayerova', address: 'Strossmayerova 3, Sarajevo', latitude: 43.858952, longitude: 18.425451 },
    { name: 'ASA Banka Zmaja od Bosne', address: 'Zmaja od Bosne, Sarajevo', latitude: 43.854255, longitude: 18.389257 },
    { name: 'ASA Banka Ilidža', address: 'Ilidža', latitude: 43.8299, longitude: 18.310072 },
  ],
  'Ziraat Bank Gen-Z Package': [
    { name: 'Ziraat Bank Ilidža', address: 'Ilidža', latitude: 43.829497, longitude: 18.308853 },
    { name: 'Ziraat Bank Zmaja od Bosne', address: 'Zmaja od Bosne, Sarajevo', latitude: 43.852933, longitude: 18.389136 },
    { name: 'Ziraat Bank Ferhadija', address: 'Ferhadija, Sarajevo', latitude: 43.859303, longitude: 18.42704 },
  ],
  'BBI Aktiv Package': [
    { name: 'BBI Ferhadija', address: 'Ferhadija, Sarajevo', latitude: 43.859057, longitude: 18.425222 },
    { name: 'BBI Zmaja od Bosne', address: 'Zmaja od Bosne, Sarajevo', latitude: 43.852681, longitude: 18.383775 },
    { name: 'BBI Ilidža', address: 'Ilidža', latitude: 43.82959, longitude: 18.310103 },
  ],
  'BH Telecom Student NET': [
    { name: 'BH Telecom shop Zmaja od Bosne', address: 'Zmaja od Bosne, Sarajevo', latitude: 43.852507, longitude: 18.381531 },
    { name: 'BH Telecom shop Ilidža', address: 'Ilidža', latitude: 43.829579, longitude: 18.307201 },
  ],
  'Student Health Clinic': [
    { name: 'Student Health Clinic', address: 'Patriotske lige 36, Sarajevo', latitude: 43.869681, longitude: 18.41235 },
  ],
}
// Which study programs a scholarship is for.
// domain = the university's emailDomain; names = program names at that university.
// No names = every program of that university.
type ProgramPick = {
  domain: string
  names?: string[]
}

// What a scholarship looks like in the seed (SCH-01–04)
type SeedScholarship = {
  name: string
  provider: string
  shortDescription: string
  description: string
  eligibility: string
  amount: string
  deadline: Date
  applicationUrl: string
  openToAll: boolean
  programs: ProgramPick[]
}

// SCH-01–04: demo scholarships. Providers, links and the ZIRA, Hastor and Klika amounts are real (checked Dec 2026),
// other amounts and the eligibility lists are simplified, and every deadline except ZIRA's is a DEMO
// date. ZIRA's deadline is real and already passed, so there is one "Closed" card (SCH-04).
const scholarships: SeedScholarship[] = [
  {
    name: 'ZIRA Scholarships Fund Zijah Rašidagić',
    provider: 'ZIRA',
    shortDescription:
      '20 scholarships for ICT students: 10 for outstanding students and 10 for students from families in need.',
    description: [
      'ZIRA, a Sarajevo software company, awards 20 scholarships for the academic year: 10 for outstanding students and 10 for students from socially disadvantaged families.',
      'You apply online with a motivation letter and a CV. In the letter, say which of the two categories you apply for.',
      'Scholars also get priority for the ZIRA Talent Academy.',
    ].join('\n'),
    eligibility: [
      '- Citizen of Bosnia and Herzegovina',
      '- Full-time student of an ICT study program in BiH',
      '- Average grade of at least 7.5 in the previous year',
      '- No other scholarship and not employed',
    ].join('\n'),
    amount: '300 KM/month',
    deadline: new Date('2026-10-16T23:59:00'),
    applicationUrl: 'https://zira.recruitee.com/o/zira-scholarships-fund-zijah-rasidagic',
    openToAll: false,
    programs: [
      { domain: 'unsa.ba', names: ['Computer Science and Informatics'] },
      { domain: 'ius.edu.ba', names: ['Computer Sciences and Engineering'] },
      { domain: 'ssst.edu.ba', names: ['Computer Science'] },
      {
        domain: 'ibu.edu.ba',
        names: ['Information Technologies', 'Software Engineering'],
      },
    ],
  },
  {
    name: 'Scholarship for Exceptionally Successful Students',
    provider: 'Ministry for Science, Higher Education and Youth of Sarajevo Canton',
    shortDescription: 'Yearly scholarship from Sarajevo Canton for students with excellent grades.',
    description: [
      'Sarajevo Canton gives scholarships to its most successful students. The ministry publishes a public call on its website, and a commission ranks the applicants.',
      'After the preliminary list is published, you have a few days to file a complaint before the final list.',
    ].join('\n'),
    eligibility: [
      '- Full-time student at a higher education institution',
      '- Residence in Sarajevo Canton',
      "- High average grade (the exact limit is in each year's call)",
    ].join('\n'),
    amount: "Set in each year's public call",
    deadline: new Date('2027-01-15T23:59:00'),
    applicationUrl: 'https://mon.ks.gov.ba',
    openToAll: true,
    programs: [],
  },
  {
    name: 'IUS Scholarship for Successful Students',
    provider: 'International University of Sarajevo',
    shortDescription: 'Tuition discount for IUS students with high grades.',
    description: [
      'IUS lowers the tuition fee for students with a high grade average. The size of the discount depends on your average.',
      'Ask the Student Affairs office which documents you need for the current year.',
    ].join('\n'),
    eligibility: [
      '- Enrolled IUS student',
      '- High grade average in the previous year',
      '- No failed courses in the previous year',
    ].join('\n'),
    amount: 'Tuition discount, depends on your grade average',
    deadline: new Date('2027-03-01T23:59:00'),
    applicationUrl: 'https://www.ius.edu.ba',
    openToAll: false,
    programs: [{ domain: 'ius.edu.ba' }],
  },
  {
    name: 'Klika Foundation Scholarship',
    provider: 'Klika',
    shortDescription: 'One-time scholarship for final-year students of the University of Sarajevo.',
    description: [
      'Klika, one of the largest IT companies in BiH, gives one-time scholarships to students of public faculties through the Klika Foundation.',
      'The call is usually open in summer, for the next academic year.',
    ].join('\n'),
    eligibility: [
      '- Student of a public faculty of the University of Sarajevo',
      '- In the final year of first or second cycle studies',
    ].join('\n'),
    amount: '1000 KM (one-time)',
    deadline: new Date('2027-08-15T23:59:00'),
    applicationUrl: 'https://klika.ba',
    openToAll: false,
    programs: [{ domain: 'unsa.ba' }],
  },
  {
    name: 'Hastor Foundation Student Scholarship',
    provider: 'Hastor Foundation',
    shortDescription: 'Monthly scholarship with mentoring, for students who want to volunteer in their community.',
    description: [
      'The Hastor Foundation pays its scholarship every month of the year and adds a 13th payment for students who improve their results.',
      'Scholars meet once a month for mentoring and workshops, and volunteer in their local community.',
      'The call for students is usually published in October and you apply online.',
    ].join('\n'),
    eligibility: [
      '- Full-time student at a university in BiH',
      '- Ready to volunteer every month',
      '- Good grades and motivation (checked in an interview)',
    ].join('\n'),
    amount: '300 KM/month',
    deadline: new Date('2027-10-31T23:59:00'),
    applicationUrl: 'https://fondacijahastor.ba/stipendije/',
    openToAll: true,
    programs: [],
  },
]

// ---------- INS demo data (Phase 0) ----------
// Demo students who teach. All log in with SEED_DEMO_PASSWORD (default Student12345).
type SeedStudent = {
  key: string // short name the posts, appointments and ratings below use
  email: string
  firstName: string
  lastName: string
  program: { domain: string; name: string }
}

const demoStudents: SeedStudent[] = [
  {
    key: 'amina',
    email: 'amina.demo@unsa.ba',
    firstName: 'Amina',
    lastName: 'Hodžić',
    program: { domain: 'unsa.ba', name: 'Computer Science and Informatics' },
  },
  {
    key: 'kenan',
    email: 'kenan.demo@unsa.ba',
    firstName: 'Kenan',
    lastName: 'Delić',
    program: { domain: 'unsa.ba', name: 'Computer Science and Informatics' },
  },
  {
    key: 'lejla',
    email: 'lejla.demo@unsa.ba',
    firstName: 'Lejla',
    lastName: 'Mehić',
    program: { domain: 'unsa.ba', name: 'Finance' },
  },
]

// INS-01: one weekly time slot as written in the seed, e.g. { weekday: 4, start: '18:15', end: '20:15' }
// weekday: 1 = Monday … 7 = Sunday
type SeedSlot = {
  weekday: number
  start: string
  end: string
}

// '18:15' → 1095 (minutes after midnight), the format AvailabilitySlot stores
function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// Demo posts (INS-01). Different session lengths for testing slots, two free, one paused.
type SeedPost = {
  key: string
  owner: string // a demoStudents key
  title: string
  course: string
  description: string
  experience: string
  skills: string
  sessionLength: number // 30, 45, 60, 90 or 120
  pricePerSession: number | null // null = "Free"
  isActive: boolean // false = paused (INS-16)
  contactByEmail: boolean // INS-01, INS-05: "Also open to other times by email"
  availability: SeedSlot[] // INS-01: weekly time slots
}

const demoPosts: SeedPost[] = [
  {
    key: 'amina-prog1',
    owner: 'amina',
    title: 'Programming 1 exam prep (C++)',
    course: 'Programming 1',
    description: 'We go through old exam tasks step by step: loops, functions, arrays and pointers. Bring the tasks you are stuck on.',
    experience: '3rd year student, passed Programming 1 and 2 with a 10, tutored first-years last semester.',
    skills: 'C++, pointers, debugging',
    sessionLength: 60,
    pricePerSession: 15,
    isActive: true,
    contactByEmail: true,
    availability: [
      { weekday: 1, start: '20:00', end: '21:00' },
      { weekday: 4, start: '18:15', end: '20:15' },
    ],
  },
  {
    key: 'amina-discrete',
    owner: 'amina',
    title: 'Discrete math without panic',
    course: 'Discrete Mathematics',
    description: 'Sets, relations, graphs and proofs by induction, explained with simple examples before we solve exam tasks.',
    experience: 'Passed Discrete Mathematics with a 9.',
    skills: 'Proofs, graphs, combinatorics',
    sessionLength: 90,
    pricePerSession: null,
    isActive: true,
    contactByEmail: false,
    availability: [
      { weekday: 2, start: '16:00', end: '19:00' },
      { weekday: 6, start: '10:00', end: '11:30' },
    ],
  },
  {
    key: 'amina-ds',
    owner: 'amina',
    title: 'Data structures crash course',
    course: 'Algorithms and Data Structures',
    description: 'Lists, stacks, queues and trees in C++, with a small task for each.',
    experience: 'Helps the teaching assistant in Algorithms and Data Structures this year.',
    skills: 'C++, trees, complexity',
    sessionLength: 45,
    pricePerSession: 20,
    isActive: false,
    contactByEmail: false,
    availability: [{ weekday: 3, start: '17:00', end: '18:30' }],
  },
  {
    key: 'kenan-python',
    owner: 'kenan',
    title: 'Python from zero',
    course: 'Introduction to Programming',
    description: 'For complete beginners: variables, if/else, loops and functions, with short exercises after each topic.',
    experience: '2nd year student, built a few small Python projects.',
    skills: 'Python, problem solving',
    sessionLength: 60,
    pricePerSession: null,
    isActive: true,
    contactByEmail: true,
    availability: [
      { weekday: 1, start: '18:00', end: '20:00' },
      { weekday: 3, start: '18:00', end: '20:00' },
      { weekday: 5, start: '18:00', end: '20:00' },
    ],
  },
  {
    key: 'kenan-calculus',
    owner: 'kenan',
    title: 'Calculus I: limits and derivatives',
    course: 'Calculus I',
    description: 'Limits, derivatives and where they are used, practised on midterm-style tasks.',
    experience: 'Passed Calculus I and II with top grades.',
    skills: 'Limits, derivatives, integrals',
    sessionLength: 120,
    pricePerSession: 25,
    isActive: true,
    contactByEmail: false,
    availability: [
      { weekday: 6, start: '09:00', end: '13:00' },
      { weekday: 7, start: '10:00', end: '12:00' },
    ],
  },
  {
    key: 'lejla-accounting',
    owner: 'lejla',
    title: 'Accounting basics in 30 minutes',
    course: 'Financial Accounting',
    description: 'Short focused sessions: the balance sheet, journal entries and the most common exam mistakes.',
    experience: '3rd year Finance student, accounting demonstrator.',
    skills: 'Balance sheet, journal entries, Excel',
    sessionLength: 30,
    pricePerSession: 10,
    isActive: true,
    contactByEmail: false,
    availability: [
      { weekday: 2, start: '12:00', end: '13:30' },
      { weekday: 4, start: '12:00', end: '13:00' },
      { weekday: 5, start: '21:00', end: '22:00' },
    ],
  },
]

// Demo appointments. daysFromToday < 0 = in the past.
type SeedAppointment = {
  post: string // a demoPosts key
  student: string // a demoStudents key (who booked)
  daysFromToday: number
  startHour: number
  startMinute: number
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'CANCELLED'
  studentNote?: string
  ownerMessage?: string // decline reason (INS-07)
}

const demoAppointments: SeedAppointment[] = [
  // Completed lessons (APPROVED + over) → Lejla and Kenan may rate Amina
  { post: 'amina-prog1', student: 'lejla', daysFromToday: -7, startHour: 10, startMinute: 0, status: 'APPROVED' },
  { post: 'amina-discrete', student: 'kenan', daysFromToday: -3, startHour: 16, startMinute: 0, status: 'APPROVED' },
  // Completed, not rated yet → Amina sees "Rate instructor" for Kenan (INS-10)
  { post: 'kenan-python', student: 'amina', daysFromToday: -5, startHour: 18, startMinute: 0, status: 'APPROVED' },
  // Upcoming approved → Add to Google Calendar and Cancel (INS-12, INS-14)
  { post: 'amina-prog1', student: 'kenan', daysFromToday: 1, startHour: 9, startMinute: 0, status: 'APPROVED' },
  // Pending → shows in Kenan's Requests received and the navbar count (INS-07, INS-13)
  {
    post: 'kenan-python',
    student: 'lejla',
    daysFromToday: 2,
    startHour: 18,
    startMinute: 0,
    status: 'PENDING',
    studentNote: 'I have never programmed before.',
  },
  // Declined with a reason (INS-07)
  {
    post: 'lejla-accounting',
    student: 'amina',
    daysFromToday: 4,
    startHour: 12,
    startMinute: 0,
    status: 'DECLINED',
    ownerMessage: "I'm away that day, please pick another time.",
  },
]

// Demo ratings (INS-10): one per student per instructor
type SeedRating = {
  student: string
  instructor: string
  score: number // 1–5
}

const demoRatings: SeedRating[] = [
  { student: 'lejla', instructor: 'amina', score: 5 },
  { student: 'kenan', instructor: 'amina', score: 4 },
]

// Turns { domain, names } picks into study program ids, so the seed doesn't depend on ids.
async function findProgramIds(picks: ProgramPick[]): Promise<number[]> {
  const ids: number[] = []
  for (const pick of picks) {
    const programs = await prisma.studyProgram.findMany({
      where: {
        faculty: { university: { emailDomain: pick.domain } },
        name: pick.names ? { in: pick.names } : undefined,
      },
      select: { id: true },
    })
    // A typo in a program name would silently link nothing, so stop with a clear message
    if (programs.length === 0 || (pick.names && programs.length !== pick.names.length)) {
      throw new Error(`Seed error: study program not found for ${pick.domain}`)
    }
    ids.push(...programs.map((program) => program.id))
  }
  return ids
}

// INS demo data: one study program by university + name.
// Names repeat across universities ("Management"), so both are needed.
async function findProgramId(domain: string, name: string): Promise<number> {
  const program = await prisma.studyProgram.findFirst({
    where: { name, faculty: { university: { emailDomain: domain } } },
    select: { id: true },
  })
  if (!program) {
    throw new Error(`Seed error: study program "${name}" not found for ${domain}`)
  }
  return program.id
}

// A date N days from today at hour:minute, in the local time of the computer running the seed
function dayAt(daysFromToday: number, hour: number, minute: number): Date {
  const date = new Date()
  date.setDate(date.getDate() + daysFromToday)
  date.setHours(hour, minute, 0, 0)
  return date
}

// Reads a key from a Map; a typo in the demo data stops the seed with a clear message
function pick<T>(map: Map<string, T>, key: string): T {
  const value = map.get(key)
  if (value === undefined) {
    throw new Error(`Seed error: unknown key "${key}"`)
  }
  return value
}

//what a dormitory should look like in the seed
type SeedDorm = {
  name: string
  shortDescription: string
  description: string
  pricePerMonth: number
  address: string
  latitude: number
  longitude: number
  roomTypes: string
  amenities: string
  contact: string
  imageUrl: string
  applicationUrl: string
}

// DORM-01, DORM-02: real Sarajevo dorms. Coordinates copied from Google Maps.
// pricePerMonth = the cheapest option in KM per month (shown as "from … KM").
const dorms: SeedDorm[] = [
  {
    name: 'Studentski dom Nedžarići',
    shortDescription: 'The biggest public student dorm in Sarajevo: 960 beds, and every room has its own bathroom.',
    description: [
      'Run by the public institution Studentski centar Sarajevo in Novi Grad. All rooms are double or triple, each with its own bathroom. The dorm has its own restaurant, so meals are available on site.',
      'Places are given through a konkurs every year; you apply online. At check-in you pay the check-in costs, bring a medical certificate and show proof of rent payment.',
    ].join('\n'),
    pricePerMonth: 154,
    address: 'Aleja Bosne Srebrene bb, Sarajevo',
    latitude: 43.843386,
    longitude: 18.339704,
    roomTypes: ['Double room with private bathroom', 'Triple room with private bathroom'].join('\n'),
    amenities: ['Restaurant', 'Reading room', 'Internet café', 'Pizzeria', 'Fitness centre'].join('\n'),
    contact: 'nedzarici@studentskicentar.ba · +387 33 778 582 (Mon–Fri 8:00–20:00)',
    imageUrl: '/images/dorms/nedzarici.jpg',
    applicationUrl: 'https://prijava.studentskicentar.com',
  },
  {
    name: 'Studentsko naselje Bjelave',
    shortDescription: 'Large public dorm close to the city centre, with about 1,000 beds in nine pavilions.',
    description: [
      'Run by the public institution Studentski centar Sarajevo in the Centar municipality, within walking distance of many University of Sarajevo faculties. It has 2-, 3- and 4-bed rooms; 108 rooms have a private bathroom, the others share bathrooms on the floor. The renovated II Pavilion has 100 beds with its own canteen, reading room, internet café, laundry and fitness centre.',
      'Places are given through the same yearly konkurs as Nedžarići; you apply online. At check-in you pay the check-in costs and bring a medical certificate.',
    ].join('\n'),
    pricePerMonth: 160,
    address: 'Bardakčije 1, Sarajevo',
    latitude: 43.867636,
    longitude: 18.421501,
    roomTypes: [
      'Double room',
      'Triple room',
      'Four-bed room',
      'Some rooms with private bathroom, most with shared bathrooms',
    ].join('\n'),
    amenities: ['Restaurant', 'Reading room', 'Internet café', 'Pizzeria', 'Laundry (II Pavilion)', 'Fitness centre (II Pavilion)'].join('\n'),
    contact: 'bjelave@studentskicentar.ba · +387 33 568 641 (Mon–Fri 8:00–20:00)',
    imageUrl: '/images/dorms/bjelave.jpg',
    applicationUrl: 'https://prijava.studentskicentar.com',
  },
  {
    name: 'Studentski centar Islamske zajednice',
    shortDescription: 'Modern dorm in the old town with separate male and female pavilions, for University of Sarajevo students.',
    description: [
      'Opened in 2018 in Logavina street, close to Baščaršija. It has two pavilions, one for male and one for female students, and offers accommodation and meals.',
      'Open to all full-time University of Sarajevo students; students of the Faculty of Islamic Sciences have priority. Places are given through a konkurs published before every academic year.',
      'The full price is 400 KM per month, but many cantons subsidise their students. For example, students from Tuzla Canton pay 151 KM. Ask your canton\'s ministry of education whether it covers part of the cost.',
    ].join('\n'),
    pricePerMonth: 400,
    address: 'Logavina 75, Sarajevo',
    latitude: 43.865357,
    longitude: 18.428274,
    roomTypes: ['Rooms in separate male and female pavilions'].join('\n'),
    amenities: ['Meals included', 'Restaurant', 'Café', 'Library', 'Reading room', 'Multimedia hall', 'Recreation rooms'].join('\n'),
    contact: 'Logavina 75, Sarajevo · studentskicentariz.ba',
    imageUrl: '/images/dorms/student-center-iz.jpg',
    applicationUrl: 'https://studentskicentariz.ba',
  },
  {
    name: 'IUS Plavi Leptir (male dormitory)',
    shortDescription: 'Male dormitory on the IUS campus, a short walk from the university. Breakfast included.',
    description: [
      'Run by Ilim Yayma Cemiyeti on the campus of the International University of Sarajevo. The yearly fee covers 9 months and includes breakfast, internet, hot water and cleaning of common areas. Lunch and dinner are available at the campus cafeteria.',
      'Applying includes an interview (in person or online) and an orientation session. Fees are paid in advance in euros, plus a €100 deposit that is returned at the end of the year.',
    ].join('\n'),
    pricePerMonth: 478,
    address: 'Hrasnička cesta 15, Ilidža',
    latitude: 43.820521,
    longitude: 18.3109,
    roomTypes: [
      'VIP double room (€3,600 per year)',
      'Double room (€2,700 per year)',
      'Three-person room (€2,700 per year)',
      'Four/five-person room (€2,200 per year)',
    ].join('\n'),
    amenities: ['Breakfast included', 'Library', 'Prayer room', 'Study rooms', 'Conference room', 'Laundry', 'Table tennis and foosball'].join('\n'),
    contact: 'info@plavileptir.com · +387 33 957 470',
    imageUrl: '/images/dorms/plavi-leptir.jpg',
    applicationUrl: 'https://ius.edu.ba/en/dormitories',
  },
  {
    name: 'IUS Mehmet Çakır (female dormitory)',
    shortDescription: 'Female dormitory on the IUS campus with private bathrooms and a shared kitchen.',
    description: [
      'Four-floor dormitory on the campus of the International University of Sarajevo, within walking distance of the university. Every room has internet, a study desk, a bookshelf and its own bathroom. Four-person rooms are split into a study room and a bedroom.',
      'Each floor has laundry and ironing rooms, and there is a fully equipped kitchen for students. Security guards and cameras protect the building, and every student has her own room key.',
      'The price shown is based on the IUS male dormitory; ask the dormitory for this year\'s fees.',
    ].join('\n'),
    pricePerMonth: 478,
    address: 'Hrasnička cesta 15, Ilidža',
    latitude: 43.82084,
    longitude: 18.30989,
    roomTypes: ['Double room with bathroom', 'Four-person room (study room + bedroom) with bathroom'].join('\n'),
    amenities: ['Shared kitchen', 'Laundry and ironing rooms', 'Library', 'Study room', 'Computer room', 'TV lounge', '24/7 security'].join('\n'),
    contact: 'info@ius.edu.ba · +387 33 957 101',
    imageUrl: '/images/dorms/mehmet-cakir.jpg',
    applicationUrl: 'https://femaledormitory.ius.edu.ba/en',
  },
  {
    name: 'Studentski dom Izvor nade',
    shortDescription: 'Foundation-run dorm in Ilidža for 128 students, with two meals a day and scholarships up to 100%.',
    description: [
      'The student dorm "Prof. dr. Fikret Hadžić" is run by the Izvor nade Foundation in Ilidža. It houses 128 students in separate male and female sections, and two meals a day are included.',
      'Rooms are double or triple. Two rooms share a toilet, except on the third floor and in the newer rooms built in 2021, which have their own.',
      'Besides accommodation, the foundation offers volunteering opportunities and career orientation programs. Scholarships cover 10% to 100% of the price.',
    ].join('\n'),
    pricePerMonth: 300,
    address: 'Butmirska cesta 18d, Ilidža',
    latitude: 43.826493,
    longitude: 18.315091,
    roomTypes: ['Double room', 'Triple room', 'Two rooms share a toilet (own toilet on the third floor and in rooms built in 2021)'].join('\n'),
    amenities: ['Two meals a day', 'Cafeteria', 'Gym', 'Library', 'Volunteering opportunities', 'Career orientation programs'].join('\n'),
    contact: 'info@izvornade.com · +387 33 778 662',
    imageUrl: '/images/dorms/izvor-nade.jpg',
    applicationUrl: 'https://www.izvornade.com',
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
              create: faculty.programs.map((programName) => ({
                name: programName,
              })),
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

  // 4. Student life guides (LIFE-01, LIFE-02)
  // Every key in guideLocations must be a real guide title (catches typos)
  for (const title of Object.keys(guideLocations)) {
    if (!guides.some((guide) => guide.title === title)) {
      throw new Error(`Seed error: guideLocations has places for "${title}", but no guide has that title`)
    }
  }

  // One guide at a time, so each can be created together with its places (LIFE-06)
  for (const guide of guides) {
    await prisma.studentGuide.create({
      data: {
        ...guide,
        locations: { create: guideLocations[guide.title] ?? [] },
      },
    })
  }

  // 5. Scholarships with the study programs each one is for (SCH-01–04)
  for (const scholarship of scholarships) {
    const { programs, ...data } = scholarship
    const programIds = await findProgramIds(programs)
    await prisma.scholarship.create({
      data: {
        ...data,
        programs: { connect: programIds.map((id) => ({ id })) },
      },
    })
  }

  // 6. INS demo data: students who teach, their posts, appointments and ratings
  const demoPassword = process.env.SEED_DEMO_PASSWORD ?? 'Student12345'
  const demoPasswordHash = await bcrypt.hash(demoPassword, 10) // hashed once, the same for every demo student

  // 6a. Students. Remember each one's id and program under their key ('amina', 'kenan', 'lejla')
  const students = new Map<string, { id: number; programId: number }>()
  for (const s of demoStudents) {
    const programId = await findProgramId(s.program.domain, s.program.name)
    const user = await prisma.user.create({
      data: {
        email: s.email,
        passwordHash: demoPasswordHash,
        emailVerified: true,
        firstName: s.firstName,
        lastName: s.lastName,
        studyProgramId: programId,
        lastLoginAt: new Date(), // not null → login skips the first-login photo page (AUTH-04)
      },
    })
    students.set(s.key, { id: user.id, programId })
  }

  // 6b. Posts. Each post is in its owner's study program
  const posts = new Map<string, { id: number; sessionLength: number }>()
  for (const p of demoPosts) {
    const owner = pick(students, p.owner)
    const post = await prisma.lecturePost.create({
      data: {
        title: p.title,
        course: p.course,
        description: p.description,
        experience: p.experience,
        skills: p.skills,
        sessionLength: p.sessionLength,
        pricePerSession: p.pricePerSession,
        isActive: p.isActive,
        contactByEmail: p.contactByEmail,
        // Nested create: the slots are saved together with the post, and Prisma fills in their postId
        availability: {
          create: p.availability.map((slot) => ({
            weekday: slot.weekday,
            startMinute: toMinutes(slot.start),
            endMinute: toMinutes(slot.end),
          })),
        },
        ownerId: owner.id,
        studyProgramId: owner.programId,
      },
    })
    posts.set(p.key, { id: post.id, sessionLength: post.sessionLength })
  }

  // 6c. Appointments. End time = start + the post's session length
  for (const a of demoAppointments) {
    const post = pick(posts, a.post)
    const startTime = dayAt(a.daysFromToday, a.startHour, a.startMinute)
    const endTime = new Date(startTime.getTime() + post.sessionLength * 60_000)
    await prisma.appointment.create({
      data: {
        postId: post.id,
        studentId: pick(students, a.student).id,
        startTime,
        endTime,
        status: a.status,
        studentNote: a.studentNote,
        ownerMessage: a.ownerMessage,
      },
    })
  }

  // 6d. Ratings (INS-10). Each one has a completed lesson above (APPROVED and already over)
  for (const r of demoRatings) {
    await prisma.rating.create({
      data: {
        studentId: pick(students, r.student).id,
        instructorId: pick(students, r.instructor).id,
        score: r.score,
      },
    })
  }


  // 7. Dormitories (DORM-01, DORM-02)
  await prisma.dormitory.createMany({ data: dorms })

  // 8. Show what was created
  console.log('Seed finished:', {
    universities: await prisma.university.count(),
    faculties: await prisma.faculty.count(),
    programs: await prisma.studyProgram.count(),
    users: await prisma.user.count(),
    guides: await prisma.studentGuide.count(),
     guideLocations: await prisma.guideLocation.count(),
    scholarships: await prisma.scholarship.count(),
    lecturePosts: await prisma.lecturePost.count(),
    availabilitySlots: await prisma.availabilitySlot.count(),
    appointments: await prisma.appointment.count(),
    ratings: await prisma.rating.count(),
    dorms: await prisma.dormitory.count(),
  })
  console.log(`Admin login: admin@unsa.ba / ${adminPassword}`)
  console.log(`Demo students: ${demoStudents.map((s) => s.email).join(', ')} / ${demoPassword}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
