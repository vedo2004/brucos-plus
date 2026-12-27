// NFR-06, SCH-01–04: the scholarships for the seed.
// Real calls, checked 26 Dec 2026. Every deadline is the real one from the call (Sarajevo time).
// The texts are short summaries: students always check the full call behind the Apply button.

// Which study programs a scholarship is for.
// domain = the university's emailDomain; names = program names at that university.
// No names = every program of that university.
export type ProgramPick = {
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

export const scholarships: SeedScholarship[] = [
  // ---------- Every study program ----------
  {
    name: 'Hastor Foundation Student Scholarship',
    provider: 'Hastor Foundation',
    shortDescription: 'Scholarship with mentoring for students who are ready to volunteer in their community.',
    description: [
      'The Hastor Foundation supports students all over Bosnia and Herzegovina. Scholars volunteer for the Foundation while they receive the scholarship.',
      'Candidates are ranked by grades, family income and field of study. Some fields get extra points, for example mathematics, physics, engineering, economics, law, graphic design, English and German.',
      'You apply only online, until 6 January 2027 at 15:00. The first documents are your ID card, grades and proof of family income. Selected candidates are invited to interviews.',
    ].join('\n'),
    eligibility: [
      '- Citizen of Bosnia and Herzegovina, not older than 24',
      '- Full-time student at an accredited institution in BiH',
      '- In the second year or higher, not repeating the year',
      '- No other scholarship (or ready to give it up)',
    ].join('\n'),
    amount: '300 KM/month',
    deadline: new Date('2027-01-06T15:00:00'),
    applicationUrl: 'https://fondacijahastor.ba/aplikacija-studenti/',
    openToAll: true,
    programs: [],
  },
  {
    name: 'Stipendium Hungaricum 2027/28',
    provider: 'Tempus Public Foundation, Hungary',
    shortDescription: 'Study in Hungary without tuition: a full degree, or one or two semesters as an exchange student.',
    description: [
      'Around 900 programs at 31 Hungarian institutions, most of them in English. You can apply for a full bachelor or master degree, or for an exchange of up to one academic year.',
      'The scholarship covers tuition, a dormitory place or money for rent, a monthly stipend and health insurance. The stipend is small, so plan some money of your own.',
      'You apply online until 15 January 2027 at 14:00. The authorities in Bosnia and Herzegovina also have to nominate you, so check their instructions early.',
    ].join('\n'),
    eligibility: [
      '- Citizen of Bosnia and Herzegovina, without Hungarian citizenship',
      '- Born on or before 31 August 2009',
      '- For an exchange: enrolled at a university outside Hungary',
      '- Nominated by the authorities in Bosnia and Herzegovina',
    ].join('\n'),
    amount: 'Free tuition, housing support and about 120 EUR/month',
    deadline: new Date('2027-01-15T14:00:00'),
    applicationUrl: 'https://apply.stipendiumhungaricum.hu/',
    openToAll: true,
    programs: [],
  },
  {
    name: 'One-time Aid for Returnee Students',
    provider: 'Federal Ministry of Displaced Persons and Refugees',
    shortDescription: 'One-time payment for students from returnee families in Bosnia and Herzegovina.',
    description: [
      'The ministry set aside up to 2 million KM for students who live in returnee areas. The exact amount depends on your category.',
      'You apply only online. The form, the instructions and the list of municipalities are published together with the call.',
    ].join('\n'),
    eligibility: [
      '- Returnee student, up to 30 years old',
      '- Living in Republika Srpska or in one of the 30 municipalities and cities in the Federation listed in the call',
    ].join('\n'),
    amount: '800–1,200 KM (one-time)',
    deadline: new Date('2027-01-30T23:59:00'),
    applicationUrl:
      'https://fmroi.gov.ba/javni-poziv-za-dodjelu-jednokratne-novcane-pomoci-studentima-povratnicima-na-podrucju-bosne-i-hercegovine/',
    openToAll: true,
    programs: [],
  },

  // ---------- Every study program, but only for students from one place ----------
  {
    name: 'City of Doboj Scholarship',
    provider: 'City of Doboj',
    shortDescription: 'Up to 250 scholarships for students from Doboj with an average grade of at least 8.0.',
    description: [
      'The City of Doboj gives up to 250 scholarships for the academic year 2026/2027.',
      'You send a written application with the documents to the city administration. The form is on the city website.',
    ].join('\n'),
    eligibility: [
      '- Living in Doboj for more than three years',
      '- Full-time bachelor\'s student in the second year or higher',
      '- Average grade of at least 8.0, not repeating the year',
      '- Younger than 26, no other scholarship',
    ].join('\n'),
    amount: '200 KM',
    deadline: new Date('2026-12-30T23:59:00'),
    applicationUrl: 'https://studomat.ba/grad-doboj-250-studentskih-stipendija-200-km/206605/',
    openToAll: true,
    programs: [],
  },
  {
    name: 'Municipality of Donji Žabar Scholarship',
    provider: 'Municipality of Donji Žabar',
    shortDescription: 'Scholarship for students from Donji Žabar, at public and private universities.',
    description: [
      'The municipality supports its full-time students in the academic year 2026/2027, also those who study abroad.',
      'You send the application to the municipality. First-year students have extra conditions, which are listed in the call.',
    ].join('\n'),
    eligibility: [
      '- You and one parent have lived in Donji Žabar for more than one year',
      '- Full-time student at a public or private university',
    ].join('\n'),
    amount: 'Not published, see the official call',
    deadline: new Date('2026-12-30T23:59:00'),
    applicationUrl:
      'https://stipendije.ba/konkursi/javni-oglas-opstine-donji-zabar-za-dodjelu-studenstkih-stipendija-za-akademsku-2026-27-godinu/',
    openToAll: true,
    programs: [],
  },
  {
    name: 'City of Zvornik Scholarship',
    provider: 'City of Zvornik',
    shortDescription: 'For bachelor\'s students from Zvornik, by grades, family income or family size.',
    description: [
      'The City of Zvornik supports its bachelor\'s students in the academic year 2026/2027. The payment is planned during 2027.',
      'The amount depends on the number of applications and on the city budget. You apply in person at the city administration or by post.',
    ].join('\n'),
    eligibility: [
      '- Citizen of BiH, living in Zvornik for at least one year',
      '- Full-time bachelor\'s student in BiH or Serbia, no other scholarship',
      '- From the second year: average above 8.5, or low family income, or three or more children in the family',
      '- First-year students: winners of the Vuk diploma and special categories',
    ].join('\n'),
    amount: 'Depends on the city budget',
    deadline: new Date('2026-12-31T23:59:00'),
    applicationUrl: 'https://gradzvornik.org/konkursi/',
    openToAll: true,
    programs: [],
  },
  {
    name: 'Municipality of Lopare Scholarship',
    provider: 'Municipality of Lopare',
    shortDescription: '30 scholarships for students from Lopare in the second year or higher.',
    description: [
      'The Municipality of Lopare gives 30 scholarships for the academic year 2026/2027, paid in 10 monthly parts.',
      'The application form and the full conditions are on the website of the municipality.',
    ].join('\n'),
    eligibility: [
      '- Student from the Municipality of Lopare, not older than 26',
      '- Full-time bachelor\'s student in the second year or higher',
    ].join('\n'),
    amount: '150 KM/month (10 months)',
    deadline: new Date('2027-01-05T23:59:00'),
    applicationUrl: 'https://opstinalopare.com/documents/konkurs-studentske-stipendije-2/',
    openToAll: true,
    programs: [],
  },
  {
    name: 'Municipality of Tomislavgrad Scholarship',
    provider: 'Municipality of Tomislavgrad',
    shortDescription: '78 scholarships for students from Tomislavgrad at public universities.',
    description: [
      'The Municipality of Tomislavgrad gives 78 scholarships for the academic year 2026/2027, paid in ten equal parts.',
      'The conditions and the list of documents are in the call on the website of the municipality.',
    ].join('\n'),
    eligibility: ['- Living in the Municipality of Tomislavgrad', '- Full-time student of a public faculty'].join('\n'),
    amount: '200 KM/month (10 months)',
    deadline: new Date('2027-01-04T23:59:00'),
    applicationUrl:
      'https://tomislavgrad.gov.ba/javni-natjecaj-za-dodjelu-stipendija-studentima-s-podrucja-opcine-tomislavgrad-u-akademskoj-2026-2027-godini/',
    openToAll: false,
    programs: [{ domain: 'unsa.ba' }], // public universities only
  },
  {
    name: 'Municipality of Nevesinje Scholarship',
    provider: 'Municipality of Nevesinje',
    shortDescription: 'Ten-month scholarship for students from Nevesinje at public universities.',
    description: [
      'The Municipality of Nevesinje supports its full-time students for ten months, starting from October 2026. The mayor decides the amount.',
      'You hand in the application at the citizen service desk of the municipality.',
    ].join('\n'),
    eligibility: ['- Student from Nevesinje', '- Full-time student of a public higher education institution'].join('\n'),
    amount: 'Set by the mayor (10 months)',
    deadline: new Date('2027-01-15T23:59:00'),
    applicationUrl: 'https://studomat.ba/opstina-nevesinje-konkurs-studentske-stipendije-2026-2027/207743/',
    openToAll: false,
    programs: [{ domain: 'unsa.ba' }], // public universities only
  },

  // ---------- Some study programs ----------
  {
    name: 'Global UGRAD: a Semester in the USA',
    provider: 'U.S. Department of State',
    shortDescription: 'One fully funded semester at an American university for bachelor students.',
    description: [
      'You spend one semester at a university in the USA and take part in a leadership program in Washington, D.C.',
      'The program pays for the flight, tuition, housing, meals and books, and adds a monthly allowance and limited health insurance.',
      'For students of economics, computer science, engineering, agriculture, data science and geology. You apply only online.',
    ].join('\n'),
    eligibility: [
      '- Citizen of Bosnia and Herzegovina who lives here',
      '- At least 18 years old by 1 August 2027',
      '- Full-time bachelor student with at least one semester left after autumn 2027',
      '- Good English, good grades and active in the community',
    ].join('\n'),
    amount: 'Fully funded semester',
    deadline: new Date('2027-01-11T23:59:00'),
    applicationUrl: 'https://www.globalugrad.org/apply/',
    openToAll: false,
    programs: [
      {
        domain: 'unsa.ba',
        names: [
          // Economics
          'Economics',
          'Agricultural and Food Economics',
          // Computer science and data science
          'Computer Science and Informatics',
          'Data Science and Artificial Intelligence',
          'Computer Science',
          'Computer and Information Technologies',
          // Engineering
          'Automatic Control and Electronics',
          'Electric Power Engineering',
          'Telecommunications',
          'Civil Engineering',
          'Geodesy and Geoinformatics',
          'Mechanical Production Engineering',
          'Industrial Engineering and Management',
          'Energy Engineering',
          'Process and Environmental Engineering',
          'Air Conditioning, Heating and Cooling',
          'Wood Technology',
          'Engines and Vehicles',
          'Defence Technologies',
          'Mechanical Design',
          // Agriculture
          'Field Crops and Vegetable Growing',
          'Fruit Growing and Viticulture',
          'Animal Production',
          'Food Technologies',
        ],
      },
      {
        domain: 'student.ius.edu.ba',
        names: [
          'Computer Sciences and Engineering',
          'Software Engineering',
          'Artificial Intelligence and Data Engineering',
          'Electrical and Electronics Engineering',
          'Mechanical Engineering',
          'Genetics and Bioengineering',
          'Economics',
        ],
      },
      { domain: 'stu.ssst.edu.ba', names: ['Computer Science', 'Information Systems', 'Economics'] },
      {
        domain: 'stu.ibu.edu.ba',
        names: [
          'Information Technologies',
          'Software Engineering',
          'Electrical and Electronics Engineering',
          'Genetics and Bioengineering',
          'Civil Engineering',
        ],
      },
    ],
  },
  {
    name: 'Best of South-East: a Year in Graz',
    provider: 'University of Graz and Steiermärkische Sparkasse',
    shortDescription: 'A year of study and an internship in a bank in Graz, for students of economics, business and law.',
    description: [
      'From September 2027 to August 2028 you study at the University of Graz and work at Steiermärkische Sparkasse. You also get an intensive German course.',
      'There is a trainee program (for students in the fourth year or higher) and an internship program (for all years).',
      'Two steps: ask for access to the online application by email until 19 January 2027, then send the full application until 21 January 2027 at 13:00.',
    ].join('\n'),
    eligibility: [
      '- Citizen of BiH or another country of the region, younger than 27',
      '- Student of economics, business or law',
      '- Excellent English',
      '- German: B1 for the trainee program, A2 for the internship program',
    ].join('\n'),
    amount: 'Up to 12,000 EUR for the year, no tuition',
    deadline: new Date('2027-01-21T13:00:00'),
    applicationUrl:
      'https://international.uni-graz.at/en/incoming-students-and-staff/incoming-students/best-of-south-east-scholarship/',
    openToAll: false,
    programs: [
      {
        domain: 'unsa.ba',
        names: [
          'Economics',
          'Management',
          'Business Administration',
          'Financial Management and Marketing Management',
          'Business Studies',
          'Law',
        ],
      },
      { domain: 'student.ius.edu.ba', names: ['Management', 'Economics', 'International Business and Finance', 'Law'] },
      { domain: 'stu.ssst.edu.ba', names: ['Economics'] },
      { domain: 'stu.ibu.edu.ba', names: ['Management', 'Banking and Finance'] },
    ],
  },
  {
    name: 'Heidelberg Laureate Forum 2027',
    provider: 'Heidelberg Laureate Forum Foundation',
    shortDescription: 'A fully paid trip to Germany to meet award-winning mathematicians and computer scientists.',
    description: [
      'This is a one-time event in September 2027, not a monthly scholarship. Students and young researchers from all over the world meet winners of the biggest prizes in mathematics and computer science.',
      'The organizers pay for the trip, the accommodation and the visa.',
    ].join('\n'),
    eligibility: ['- Student or young researcher in mathematics or computer science', '- From any country'].join('\n'),
    amount: 'Travel, accommodation and visa paid',
    deadline: new Date('2027-02-11T23:59:00'),
    applicationUrl: 'https://studomat.ba/heidelberg-laureate-forum-2027-prijave/206609/',
    openToAll: false,
    programs: [
      {
        domain: 'unsa.ba',
        names: [
          'Mathematics',
          'Applied Mathematics',
          'Mathematics (Teaching)',
          'Mathematics and Informatics (Teaching)',
          'Computer Science',
          'Computer Science and Informatics',
          'Data Science and Artificial Intelligence',
        ],
      },
      {
        domain: 'student.ius.edu.ba',
        names: [
          'Computer Sciences and Engineering',
          'Software Engineering',
          'Artificial Intelligence and Data Engineering',
        ],
      },
      { domain: 'stu.ssst.edu.ba', names: ['Computer Science', 'Information Systems'] },
      { domain: 'stu.ibu.edu.ba', names: ['Information Technologies', 'Software Engineering'] },
    ],
  },

  // ---------- Already closed: the example of a "Closed" card (SCH-04) ----------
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
      { domain: 'student.ius.edu.ba', names: ['Computer Sciences and Engineering'] },
      { domain: 'stu.ssst.edu.ba', names: ['Computer Science'] },
      {
        domain: 'stu.ibu.edu.ba',
        names: ['Information Technologies', 'Software Engineering'],
      },
    ],
  },
]