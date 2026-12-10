import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

type SeedFaculty = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  programs: string[];
};

type SeedUniversity = {
  name: string;
  emailDomain: string;
  faculties: SeedFaculty[];
};

// Faculty coordinates are APPROXIMATE. Before working on the dormitory maps,
// check each one: Google Maps → right-click the building → click the coordinates to copy.
const universities: SeedUniversity[] = [
  {
    name: "University of Sarajevo (UNSA)",
    emailDomain: "unsa.ba",
    faculties: [
      {
        name: "Faculty of Electrical Engineering (ETF)",
        address: "Zmaja od Bosne bb, Sarajevo",
        latitude: 43.8566,
        longitude: 18.3966,
        programs: [
          "Computer Science and Informatics",
          "Automatic Control and Electronics",
        ],
      },
      {
        name: "School of Economics and Business (SEBS)",
        address: "Trg oslobođenja – Alija Izetbegović 1, Sarajevo",
        latitude: 43.8573,
        longitude: 18.4137,
        programs: ["Management", "Finance"],
      },
      {
        name: "Faculty of Science (PMF)",
        address: "Zmaja od Bosne 33-35, Sarajevo",
        latitude: 43.8561,
        longitude: 18.3987,
        programs: ["Mathematics", "Biology"],
      },
    ],
  },
  {
    name: "International University of Sarajevo (IUS)",
    emailDomain: "ius.edu.ba",
    faculties: [
      {
        name: "Faculty of Engineering and Natural Sciences",
        address: "Hrasnička cesta 15, Sarajevo",
        latitude: 43.8295,
        longitude: 18.3127,
        programs: [
          "Computer Sciences and Engineering",
          "Electrical and Electronics Engineering",
        ],
      },
      {
        name: "Faculty of Business and Administration",
        address: "Hrasnička cesta 15, Sarajevo",
        latitude: 43.8295,
        longitude: 18.3127,
        programs: ["Management"],
      },
    ],
  },
  {
    name: "Sarajevo School of Science and Technology (SSST)",
    emailDomain: "ssst.edu.ba",
    faculties: [
      {
        name: "Faculty of Computer Science",
        address: "Hrasnička cesta 3a, Sarajevo",
        latitude: 43.8314,
        longitude: 18.3165,
        programs: ["Computer Science"],
      },
      {
        name: "Faculty of Economics",
        address: "Hrasnička cesta 3a, Sarajevo",
        latitude: 43.8314,
        longitude: 18.3165,
        programs: ["Economics"],
      },
    ],
  },
  {
    name: "International Burch University (IBU)",
    emailDomain: "ibu.edu.ba",
    faculties: [
      {
        name: "Faculty of Engineering, Natural and Medical Sciences",
        address: "Francuske revolucije bb, Ilidža",
        latitude: 43.8298,
        longitude: 18.3043,
        programs: ["Information Technologies", "Software Engineering"],
      },
      {
        name: "Faculty of Economics and Social Sciences",
        address: "Francuske revolucije bb, Ilidža",
        latitude: 43.8298,
        longitude: 18.3043,
        programs: ["Management"],
      },
    ],
  },
];
//what a guide should look like in the seed
type SeedGuide = {
  title: string;
  category: string;
  summary: string;
  content: string;
  officialUrl: string;
  imageUrl: string;
};

// LIFE-01, LIFE-02: starting guides

// Shown in every bank guide: the packages are not limited to BiH citizens,
// but international students need different documents.
const FOREIGN_STUDENT_NOTE =
  "International students: you can usually open the account too, but instead of a BiH ID card and CIPS registration you bring your passport, white card (residence registration) and temporary residence permit. Check with the branch before you go.";
const guides: SeedGuide[] = [
  {
    title: "GRAS Student Transport Card",
    category: "Transport",
    summary:
      "Free public transport in Sarajevo Canton for full-time students, with an electronic card.",
    content: [
      "What it is",
      "An electronic card that lets full-time students ride trams, trolleybuses, buses and minibuses in Sarajevo Canton for free.",
      "",
      "Who can get it",
      "Full-time students of any university or college in Sarajevo Canton (UNSA, IUS, SSST, IBU and others).",
      "",
      "Documents you need",
      "- A certificate of full-time student status for the current academic year, issued by your university or faculty",
      "- Your ID card or student index (only shown, not kept)",
      "- One photo",
      "",
      "Where to go",
      "Bring the documents to a GRAS card issuing point: Ćumurija, Ilidža or Otoka. They make your card on the spot.",
      "",
      "Cost",
      "The card is free. Rides are then free as long as you carry the card.",
      "",
      "Important",
      "- Always carry the card when you ride. Without it you count as a passenger without a ticket and can be fined by the ticket inspector.",
      "- Renew the card at the start of every academic year with a new student status certificate. An expired card is treated the same as no card.",
    ].join("\n"),
    officialUrl: "https://gras.ba/karte/",
    imageUrl: "/images/guides/gras.png",
  },
  {
    title: "Centrotrans Student Monthly Card",
    category: "Transport",
    summary:
      "Free public transport for full-time students. Apply online and pick the card up at a Centroshop.",
    content: [
      "What it is",
      "A student monthly card from Centrotrans that gives full-time students free rides on buses, minibuses, trams and trolleybuses in Sarajevo Canton, on both Centrotrans and GRAS vehicles. It is funded by Sarajevo Canton.",
      "",
      "Who can get it",
      "Full-time students of faculties in Sarajevo Canton, including first-year students.",
      "",
      "Documents you need",
      "- A photo (at least 600x600 px, JPG or PNG, max 1 MB)",
      "- The front side of your ID card (JPG or PNG, max 1 MB)",
      "- A confirmation of full-time student status from your faculty (JPG or PNG, max 1 MB)",
      "- Bring the original faculty confirmation when you pick up the card",
      "",
      "Where to go",
      "Apply online on the Centrotrans website: fill in the form, upload the three files and send it. After 5 working days, pick up the card at the Centroshop point you chose: Sarajevo bus station, Centroshop Ćumurija, or a kiosk at Baščaršija, Ciglane, Vogošća, Novi Grad, Stup or Ilidža.",
      "",
      "Cost",
      "A new card costs 2 KM. Rides are then free.",
      "",
      "Important",
      "- The card does not work on commercial and seasonal lines.",
      "- Renew the card at a Centroshop at the start of every academic year with a new proof of student status.",
      "- Questions: Viber/WhatsApp +387 62 72 11 18, weekdays 08:00–16:00.",
    ].join("\n"),
    officialUrl:
      "https://centrotrans.com/gradski-prevoz/mjesecne-karte/studentske-mjesecne-karte/",
    imageUrl: "/images/guides/centrotrans.png",
  },
  {
    title: "UniCredit Student Package",
    category: "Banking",
    summary:
      "Free current account, debit card and mobile banking for students.",
    content: [
      "What it is",
      "A student version of the UniCredit Standard package: a current account, a Debit Mastercard, mobile banking (m-ba) and internet banking (e-ba). Includes Apple Pay and Google Pay, free withdrawals at UniCredit ATMs in BiH, and yearly partner discounts for students.",
      "",
      "Who can get it",
      "Students and adult high school pupils. No monthly fee for students up to 26 who prove their student status; students over 26 renew the waiver each year with proof of status.",
      FOREIGN_STUDENT_NOTE,
      "",
      "Documents you need",
      "- ID card",
      "- CIPS registration (proof of address)",
      "- Proof of student status",
      "",
      "Where to go",
      "Apply online on the UniCredit website, or at any UniCredit branch.",
      "",
      "Cost",
      "Free with proof of student status (the regular fee is 5.49 KM per month).",
    ].join("\n"),
    officialUrl:
      "https://www.unicredit.ba/ba/stanovnistvo/proizvodi_i_usluge/student_paket_racun.html",
    imageUrl: "/images/guides/unicredit.png",
  },
  {
    title: "Raiffeisen CLUB Package",
    category: "Banking",
    summary:
      "Free youth account you can open from your phone, with a 50 KM welcome bonus until the end of 2026.",
    content: [
      "What it is",
      "A youth package with a current account, a contactless Mastercard, mobile banking with instant transfers to contacts, and Apple Pay or Google Pay.",
      "",
      "Who can get it",
      "Young people aged 14 to 26.",
      FOREIGN_STUDENT_NOTE,
      "",
      "Documents you need",
      "Not listed on the website; the app or online form asks for what is needed (usually your ID document).",
      "",
      "Where to go",
      'Open it online in about 3 minutes: in the Raiffeisen Mobile Banking app ("I want to become a bank client") or with the online form on the website.',
      "",
      "Cost",
      "Free until you start working or turn 26.",
      "",
      "Important",
      "- Welcome bonus: 50 KM for new clients with no earlier Raiffeisen account who open the package by 31 December 2026. It is paid after the package is activated and you collect the card.",
      "- Referral bonus: 50 KM for each friend who opens an account through you.",
    ].join("\n"),
    officialUrl:
      "https://www.raiffeisenbank.ba/bs/marketing/raiffeisen-club/home.html",
    imageUrl: "/images/guides/raiffeisen.png",
  },
  {
    title: "Sparkasse Full Cool Package",
    category: "Banking",
    summary:
      "Free student package with a debit card that works at Erste and Sparkasse ATMs across the region.",
    content: [
      "What it is",
      "A free bundle with a current account, a debit card, statements by email and mobile banking. Cash withdrawals are free at Erste and Sparkasse Group ATMs in many nearby countries, including Croatia, Serbia, Slovenia and Montenegro.",
      "",
      "Who can get it",
      "Students aged 14 to 26.",
      FOREIGN_STUDENT_NOTE,
      "",
      "Documents you need",
      "- A copy of your ID card or passport",
      "- CIPS or residence registration (original or certified copy, not older than 6 months)",
      "- A filled-in application form",
      "",
      "Where to go",
      "Any Sparkasse branch. You first open a current account, then ask for the Full Cool package. Free info line: 080 02 02 10.",
      "",
      "Cost",
      "Free.",
    ].join("\n"),
    officialUrl:
      "https://www.sparkasse.ba/bs/stanovnistvo/racuni/paketi/full-cool",
    imageUrl: "/images/guides/sparkasse.png",
  },
  {
    title: "ASA Banka Youth Package",
    category: "Banking",
    summary:
      "Free account, Mastercard and mobile banking for young people aged 15 to 26.",
    content: [
      "What it is",
      "A current account with no opening or maintenance fee, a specially designed Mastercard debit card, mobile banking, and statements by email.",
      "",
      "Who can get it",
      "Young people aged 15 to 26.",
      FOREIGN_STUDENT_NOTE,
      "",
      "Documents you need",
      "Not listed on the website; ask the branch (usually your ID document and proof of address).",
      "",
      "Where to go",
      "Fill in the short online form on the ASA Banka website and choose a branch; the bank contacts you to finish opening the account.",
      "",
      "Cost",
      "Free (0 KM per month).",
    ].join("\n"),
    officialUrl: "https://www.asabanka.ba/paket-za-mlade/",
    imageUrl: "/images/guides/asabanka.png",
  },
  {
    title: "Ziraat Bank Gen-Z Package",
    category: "Banking",
    summary:
      "Free account and Bankkart Gen-Z debit card for young people aged 15 to 25.",
    content: [
      "What it is",
      "A current account with a Bankkart Gen-Z debit card (contactless payments in BiH and abroad, 24/7 ATM withdrawals), the ZiraatBank BH Mobile app, and monthly statements by email.",
      "",
      "Who can get it",
      "Young people aged 15 to 25.",
      FOREIGN_STUDENT_NOTE,
      "",
      "Documents you need",
      "Not listed on the website; ask the branch (usually your ID document and proof of address).",
      "",
      "Where to go",
      "Any Ziraat Bank branch, the contact form on the website, or the customer centre at 081 920 088.",
      "",
      "Cost",
      "Free, with no hidden costs.",
    ].join("\n"),
    officialUrl: "https://ziraatbank.ba/bs/gen-z",
    imageUrl: "/images/guides/ziraatbank.png",
  },
  {
    title: "BBI Aktiv Package",
    category: "Banking",
    summary:
      "Low-cost account package for students, with free account opening and a debit card.",
    content: [
      "What it is",
      "A Bosna Bank International package with a current account, a MasterCard Debit card with no issue or annual fee, internet and mobile banking (eBBI, mBBI), statements by email, and free withdrawals at BBI and BH-network ATMs.",
      "",
      "Who can get it",
      "Mainly students (also pensioners and some other groups), who must prove their status. The package ends when you stop being a student.",
      FOREIGN_STUDENT_NOTE,
      "",
      "Documents you need",
      "- A copy of your ID card",
      "- A utility bill not older than 3 months (proof of address)",
      "- A signed application form",
      "- Proof of student status",
      "",
      "Where to go",
      "Any BBI branch.",
      "",
      "Cost",
      "3.99 KM per month.",
      "",
      "Important",
      "- Withdrawals at other banks' ATMs cost 2.5% (at least 15 KM), so use BBI or BH-network ATMs.",
    ].join("\n"),
    officialUrl:
      "https://bbi.ba/wp-content/uploads/2025/01/INFO-LIST-BBI-AKTIV-PAKET-15.01.2025.pdf",
    imageUrl: "/images/guides/bbi.png",
  },
  {
    title: "Student Health Clinic",
    category: "Health",
    summary:
      "The student clinic at Patriotske lige 36: GP, dentist, lab and specialists for students.",
    content: [
      "What it is",
      "The Student Polyclinic (Zavod za zdravstvenu zaštitu studenata Univerziteta u Sarajevu) is a health centre only for students. It has general practitioners, a dental unit, a laboratory, and specialists in gynecology, mental health, internal medicine, dermatology and ophthalmology. It also issues the medical certificate many faculties ask for at enrollment.",
      "",
      "Who can get it",
      "Students aged 18 to 27 with valid health insurance, mainly University of Sarajevo students. Students of other universities should call first.",
      "Students from Sarajevo Canton first ask their family doctor to transfer their medical records to the clinic. Students from other cantons open a file there by showing a validated health booklet.",
      "International students are usually covered by private insurance arranged with their university (for example, IUS students through Euroherc Osiguranje) and should ask their international office where to go.",
      "",
      "Documents you need",
      "- A validated health booklet (zdravstvena knjižica)",
      "- A referral from the clinic's GP (uputnica) for the lab and for mental health",
      "- Your ID card or student index for mental health visits",
      "",
      "Where to go",
      "Patriotske lige 36, Sarajevo. Phone: +387 33 251-870. Email: zdravljestudenata@gmail.com. General practice: weekdays 7:30–14:00. Blood is taken 7:30–9:30.",
      "",
      "Cost",
      "Visits are covered by your health insurance. The enrollment medical certificate costs 20 KM.",
      "",
      "Important",
      "- Most services need a validated health booklet, so renew its validation every year.",
      "- For blood tests, eat only a light meal 10 to 12 hours before (water is allowed).",
      "- Mental health: no appointment for the first visit, but you may have to wait; emergencies go first.",
      "- Opening hours of the specialist units may differ. Call before you go.",
    ].join("\n"),
    officialUrl: "https://zdravljestudenata.ba/?page_id=98",
    imageUrl: "/images/guides/student-clinic.png",
  },
  {
    title: "BH Telecom Student NET",
    category: "Telecom plans",
    summary:
      "Student mobile packages with lots of internet, from 17 KM per month.",
    content: [
      "What it is",
      "Two mobile packages only for students, with a monthly fee:",
      "- Student NET: 17 KM per month, with mobile internet, minutes/SMS and bonus credit",
      "- Student NET+: 25 KM per month, with 60 GB at full 4G+ speed (then unlimited at lower speed), 1000 minutes/SMS, 20 KM bonus credit, 2 favourite numbers with cheaper calls, and 8.5 GB for use in Western Balkan countries",
      "",
      "Who can get it",
      "Only students who study in Bosnia and Herzegovina. This includes international students studying here.",
      "",
      "Documents you need",
      "Your ID card or passport and proof of student status. Ask the shop which certificate they accept.",
      "",
      "Where to go",
      "Any BH Telecom shop, or order online in the BH Telecom webshop.",
      "",
      "Cost",
      "17 KM (Student NET) or 25 KM (Student NET+) per month, with nothing to pay upfront.",
      "",
      "Important",
      "- You sign a 24-month contract.",
      "- Check the current amount of internet in Student NET before you sign. It has changed over time.",
      "- BH Telecom often runs promotions, such as 50% off the first 12 months. Ask in the shop what is on offer.",
    ].join("\n"),
    officialUrl:
      "https://mojwebshop.bhtelecom.ba/INTERSHOP/web/BOS/BHTelecomWebShop-BHTelecom-Site/bs_BA/-/BAM/ViewProduct-Start?SKU=461600",
    imageUrl: "/images/guides/bhtelecom.png",
  },
];

// Which study programs a scholarship is for.
// domain = the university's emailDomain; names = program names at that university.
// No names = every program of that university.
type ProgramPick = {
  domain: string;
  names?: string[];
};

// What a scholarship looks like in the seed (SCH-01–04)
type SeedScholarship = {
  name: string;
  provider: string;
  shortDescription: string;
  description: string;
  eligibility: string;
  amount: string;
  deadline: Date;
  applicationUrl: string;
  openToAll: boolean;
  programs: ProgramPick[];
};

// SCH-01–04: demo scholarships. Providers, links and the ZIRA, Hastor and Klika amounts are real (checked Dec 2026),
// other amounts and the eligibility lists are simplified, and every deadline except ZIRA's is a DEMO
// date. ZIRA's deadline is real and already passed, so there is one "Closed" card (SCH-04).
const scholarships: SeedScholarship[] = [
  {
    name: "ZIRA Scholarships Fund Zijah Rašidagić",
    provider: "ZIRA",
    shortDescription:
      "20 scholarships for ICT students: 10 for outstanding students and 10 for students from families in need.",
    description: [
      "ZIRA, a Sarajevo software company, awards 20 scholarships for the academic year: 10 for outstanding students and 10 for students from socially disadvantaged families.",
      "You apply online with a motivation letter and a CV. In the letter, say which of the two categories you apply for.",
      "Scholars also get priority for the ZIRA Talent Academy.",
    ].join("\n"),
    eligibility: [
      "- Citizen of Bosnia and Herzegovina",
      "- Full-time student of an ICT study program in BiH",
      "- Average grade of at least 7.5 in the previous year",
      "- No other scholarship and not employed",
    ].join("\n"),
    amount: "300 KM/month",
    deadline: new Date("2026-10-16T23:59:00"),
    applicationUrl:
      "https://zira.recruitee.com/o/zira-scholarships-fund-zijah-rasidagic",
    openToAll: false,
    programs: [
      { domain: "unsa.ba", names: ["Computer Science and Informatics"] },
      { domain: "ius.edu.ba", names: ["Computer Sciences and Engineering"] },
      { domain: "ssst.edu.ba", names: ["Computer Science"] },
      {
        domain: "ibu.edu.ba",
        names: ["Information Technologies", "Software Engineering"],
      },
    ],
  },
  {
    name: "Scholarship for Exceptionally Successful Students",
    provider:
      "Ministry for Science, Higher Education and Youth of Sarajevo Canton",
    shortDescription:
      "Yearly scholarship from Sarajevo Canton for students with excellent grades.",
    description: [
      "Sarajevo Canton gives scholarships to its most successful students. The ministry publishes a public call on its website, and a commission ranks the applicants.",
      "After the preliminary list is published, you have a few days to file a complaint before the final list.",
    ].join("\n"),
    eligibility: [
      "- Full-time student at a higher education institution",
      "- Residence in Sarajevo Canton",
      "- High average grade (the exact limit is in each year's call)",
    ].join("\n"),
    amount: "Set in each year's public call",
    deadline: new Date("2027-01-15T23:59:00"),
    applicationUrl: "https://mon.ks.gov.ba",
    openToAll: true,
    programs: [],
  },
  {
    name: "IUS Scholarship for Successful Students",
    provider: "International University of Sarajevo",
    shortDescription: "Tuition discount for IUS students with high grades.",
    description: [
      "IUS lowers the tuition fee for students with a high grade average. The size of the discount depends on your average.",
      "Ask the Student Affairs office which documents you need for the current year.",
    ].join("\n"),
    eligibility: [
      "- Enrolled IUS student",
      "- High grade average in the previous year",
      "- No failed courses in the previous year",
    ].join("\n"),
    amount: "Tuition discount, depends on your grade average",
    deadline: new Date("2027-03-01T23:59:00"),
    applicationUrl: "https://www.ius.edu.ba",
    openToAll: false,
    programs: [{ domain: "ius.edu.ba" }],
  },
  {
    name: "Klika Foundation Scholarship",
    provider: "Klika",
    shortDescription:
      "One-time scholarship for final-year students of the University of Sarajevo.",
    description: [
      "Klika, one of the largest IT companies in BiH, gives one-time scholarships to students of public faculties through the Klika Foundation.",
      "The call is usually open in summer, for the next academic year.",
    ].join("\n"),
    eligibility: [
      "- Student of a public faculty of the University of Sarajevo",
      "- In the final year of first or second cycle studies",
    ].join("\n"),
    amount: "1000 KM (one-time)",
    deadline: new Date("2027-08-15T23:59:00"),
    applicationUrl: "https://klika.ba",
    openToAll: false,
    programs: [{ domain: "unsa.ba" }],
  },
  {
    name: "Hastor Foundation Student Scholarship",
    provider: "Hastor Foundation",
    shortDescription:
      "Monthly scholarship with mentoring, for students who want to volunteer in their community.",
    description: [
      "The Hastor Foundation pays its scholarship every month of the year and adds a 13th payment for students who improve their results.",
      "Scholars meet once a month for mentoring and workshops, and volunteer in their local community.",
      "The call for students is usually published in October and you apply online.",
    ].join("\n"),
    eligibility: [
      "- Full-time student at a university in BiH",
      "- Ready to volunteer every month",
      "- Good grades and motivation (checked in an interview)",
    ].join("\n"),
    amount: "300 KM/month",
    deadline: new Date("2027-10-31T23:59:00"),
    applicationUrl: "https://fondacijahastor.ba/stipendije/",
    openToAll: true,
    programs: [],
  },
];

// Turns { domain, names } picks into study program ids, so the seed doesn't depend on ids.
async function findProgramIds(picks: ProgramPick[]): Promise<number[]> {
  const ids: number[] = [];
  for (const pick of picks) {
    const programs = await prisma.studyProgram.findMany({
      where: {
        faculty: { university: { emailDomain: pick.domain } },
        name: pick.names ? { in: pick.names } : undefined,
      },
      select: { id: true },
    });
    // A typo in a program name would silently link nothing, so stop with a clear message
    if (
      programs.length === 0 ||
      (pick.names && programs.length !== pick.names.length)
    ) {
      throw new Error(`Seed error: study program not found for ${pick.domain}`);
    }
    ids.push(...programs.map((program) => program.id));
  }
  return ids;
}

async function main() {
  // 1. Start clean: delete children before parents
  await prisma.rating.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.lecturePost.deleteMany();
  await prisma.emailToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.scholarship.deleteMany();
  await prisma.studentGuide.deleteMany();
  await prisma.dormitory.deleteMany();
  await prisma.studyProgram.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.university.deleteMany();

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
    });
  }

  // 3. The admin account (ADM-01: admins only come from the seed)
  const adminProgram = await prisma.studyProgram.findFirst({
    where: { name: "Computer Science and Informatics" },
  });
  if (!adminProgram) {
    throw new Error("Seed error: study program for the admin was not found");
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin12345";
  await prisma.user.create({
    data: {
      email: "admin@unsa.ba",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      emailVerified: true,
      firstName: "Brucoš",
      lastName: "Admin",
      role: "ADMIN",
      studyProgramId: adminProgram.id,
    },
  });

  //4. Student life guides (LIFE-01, LIFE-02)
  await prisma.studentGuide.createMany({ data: guides });

  // 5. Scholarships with the study programs each one is for (SCH-01–04)
  for (const scholarship of scholarships) {
    const { programs, ...data } = scholarship;
    const programIds = await findProgramIds(programs);
    await prisma.scholarship.create({
      data: {
        ...data,
        programs: { connect: programIds.map((id) => ({ id })) },
      },
    });
  }

  // 6. Show what was created
  console.log("Seed finished:", {
    universities: await prisma.university.count(),
    faculties: await prisma.faculty.count(),
    programs: await prisma.studyProgram.count(),
    users: await prisma.user.count(),
    guides: await prisma.studentGuide.count(),
    scholarships: await prisma.scholarship.count(),
  });
  console.log(`Admin login: admin@unsa.ba / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
