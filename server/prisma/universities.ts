// NFR-06, AUTH-01: every faculty and study program of the four universities, for the seed.
// Bachelor and integrated programs only (what a new student can enrol in), no master's or PhD.
//
// Sources, checked 26 Dec 2026:
// - UNSA: the official enrolment plan 2026/27, first cycle and integrated studies (names translated)
// - IUS, SSST: their admission notices 2026/27 and their websites
// - IBU: its website and learning platform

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

export const universities: SeedUniversity[] = [
  {
    name: 'University of Sarajevo (UNSA)',
    emailDomain: 'unsa.ba',
    // UNSA has no single campus, so every faculty has its own location.
    faculties: [
      {
        name: 'Academy of Fine Arts',
        address: 'Obala Maka Dizdara 3, Sarajevo',
        latitude: 43.8559,
        longitude: 18.4178,
        programs: [
          'Art Education',
          'Painting',
          'Sculpture',
          'Printmaking',
          'Graphic Design',
          'Product Design',
          'Conservation and Restoration', // together with the Faculty of Science
        ],
      },
      {
        name: 'Academy of Music',
        address: 'Josipa Štadlera 1, Sarajevo',
        latitude: 43.8604,
        longitude: 18.4249,
        programs: [
          'Composition',
          'Conducting',
          'Solo Singing',
          'Piano',
          'Percussion',
          'Violin',
          'Viola',
          'Cello',
          'Double Bass',
          'Guitar',
          'Flute',
          'Clarinet',
          'French Horn',
          'Saxophone',
          'Trumpet',
          'Bassoon',
          'Accordion',
          'Musicology',
          'Ethnomusicology',
          'Music Theory and Pedagogy',
        ],
      },
      {
        name: 'Academy of Performing Arts',
        address: 'Obala Kulina bana 11, Sarajevo',
        latitude: 43.8568,
        longitude: 18.4225,
        programs: [
          'Acting',
          'Directing',
          'Directing (Audiovisual)',
          'Dramaturgy',
          'Production and Management in the Performing Arts',
        ],
      },
      {
        name: 'Faculty of Administration', // associate member of UNSA
        address: 'Igmanska 40A, Vogošća',
        latitude: 43.9003,
        longitude: 18.3502,
        programs: ['Public Administration'],
      },
      {
        name: 'Faculty of Agriculture and Food Sciences',
        address: 'Zmaja od Bosne 8, Sarajevo',
        latitude: 43.8572,
        longitude: 18.3951,
        programs: [
          'Field Crops and Vegetable Growing',
          'Fruit Growing and Viticulture',
          'Animal Production',
          'Agricultural and Food Economics',
          'Food Technologies',
          'Nutrition',
        ],
      },
      {
        name: 'Faculty of Architecture',
        address: 'Patriotske lige 30, Sarajevo',
        latitude: 43.8676,
        longitude: 18.4131,
        programs: ['Architecture'],
      },
      {
        name: 'Faculty of Catholic Theology',
        address: 'Josipa Štadlera 5, Sarajevo',
        latitude: 43.8611,
        longitude: 18.4254,
        programs: ['Philosophical and Theological Studies'],
      },
      {
        name: 'Faculty of Civil Engineering',
        address: 'Patriotske lige 30, Sarajevo',
        latitude: 43.8675,
        longitude: 18.4132,
        programs: ['Civil Engineering', 'Geodesy and Geoinformatics'],
      },
      {
        name: 'Faculty of Criminalistics, Criminology and Security Studies',
        address: 'Zmaja od Bosne 8, Sarajevo',
        latitude: 43.8560,
        longitude: 18.3981,
        programs: ['Criminalistics', 'Criminology', 'Security Studies', 'Crisis Management'],
      },
      {
        name: 'Faculty of Dentistry with Clinics',
        address: 'Bolnička 4a, Sarajevo',
        latitude: 43.8647,
        longitude: 18.4137,
        programs: ['Dental Medicine', 'Dental Medicine (in English)', 'Dental Hygiene'],
      },
      {
        name: 'Faculty of Educational Sciences',
        address: 'Skenderija 72, Sarajevo',
        latitude: 43.8558,
        longitude: 18.4223,
        programs: [
          'Preschool Education',
          'Primary School Teaching',
          'Culture of Living and Technical Education',
          'Education and Rehabilitation',
        ],
      },
      {
        name: 'Faculty of Electrical Engineering (ETF)',
        address: 'Zmaja od Bosne bb, Sarajevo',
        latitude: 43.8567,
        longitude: 18.3984,
        programs: [
          'Computer Science and Informatics',
          'Automatic Control and Electronics',
          'Electric Power Engineering',
          'Telecommunications',
          'Data Science and Artificial Intelligence',
        ],
      },
      {
        name: 'Faculty of Forestry',
        address: 'Zagrebačka 20, Sarajevo',
        latitude: 43.8508,
        longitude: 18.4003,
        programs: ['Forestry', 'Horticulture'],
      },
      {
        name: 'Faculty of Health Studies',
        address: 'Stjepana Tomića 1, Sarajevo',
        latitude: 43.8683,
        longitude: 18.4222,
        programs: [
          'Physiotherapy',
          'Laboratory Technologies',
          'Radiological Technologies',
          'Sanitary Engineering',
          'Nursing',
          'Nutrition and Dietetics',
          'Midwifery',
        ],
      },
      {
        name: 'Faculty of Islamic Studies',
        address: 'Ćemerlina 54, Sarajevo',
        latitude: 43.8613,
        longitude: 18.4306,
        programs: ['Islamic Theology', 'Islamic Religious Education'],
      },
      {
        name: 'Faculty of Law',
        address: 'Obala Kulina bana 7, Sarajevo',
        latitude: 43.8569,
        longitude: 18.4191,
        programs: ['Law'],
      },
      {
        name: 'Faculty of Mechanical Engineering',
        address: 'Vilsonovo šetalište 9, Sarajevo',
        latitude: 43.8537,
        longitude: 18.3964,
        programs: [
          'Mechanical Production Engineering',
          'Industrial Engineering and Management',
          'Energy Engineering',
          'Process and Environmental Engineering',
          'Air Conditioning, Heating and Cooling',
          'Wood Technology',
          'Engines and Vehicles',
          'Defence Technologies',
          'Mechanical Design',
        ],
      },
      {
        name: 'Faculty of Medicine',
        address: 'Čekaluša 90, Sarajevo',
        latitude: 43.8656,
        longitude: 18.4142,
        programs: ['Medicine', 'Medicine (in English)'],
      },
      {
        name: 'Faculty of Pharmacy',
        address: 'Zmaja od Bosne 8, Sarajevo',
        latitude: 43.8572,
        longitude: 18.3957,
        programs: ['Pharmacy'],
      },
      {
        name: 'Faculty of Philosophy',
        address: 'Franje Račkog 1, Sarajevo',
        latitude: 43.8550,
        longitude: 18.4043,
        // Many students here combine two subjects. Each subject is listed once: choose the first one.
        programs: [
          'English Language and Literature',
          'German Language and Literature',
          'French Language and Literature',
          'Italian Language and Literature',
          'Latin Language and Roman Literature',
          'Russian Language and Literature',
          'Arabic Language and Literature',
          'Turkish Language and Literature',
          'Persian Language and Literature',
          'Bosnian, Croatian and Serbian Language',
          'Literatures of the Peoples of Bosnia and Herzegovina',
          'Comparative Literature',
          'Information Sciences and Librarianship',
          'Philosophy',
          'Sociology',
          'History',
          'History of Art',
          'Archaeology',
          'Pedagogy',
          'Special Education',
          'Psychology',
        ],
      },
      {
        name: 'Faculty of Political Sciences',
        address: 'Skenderija 72, Sarajevo',
        latitude: 43.8557,
        longitude: 18.4225,
        programs: [
          'Political Science',
          'International Relations',
          'State Governance',
          'Sociology',
          'Journalism and Communication Studies',
          'Security and Peace Studies',
          'Social Work',
        ],
      },
      {
        name: 'Faculty of Science (PMF)',
        address: 'Zmaja od Bosne 33-35, Sarajevo',
        latitude: 43.8542,
        longitude: 18.3947,
        programs: [
          'Mathematics',
          'Applied Mathematics',
          'Mathematics (Teaching)',
          'Mathematics and Informatics (Teaching)',
          'Computer Science',
          'Physics',
          'Physics (Teaching)',
          'Physics and Informatics (Teaching)',
          'Chemistry',
          'Chemistry (Teaching)',
          'Quality Control and Environmental Protection',
          'Biology (Teaching)',
          'Biochemistry and Physiology',
          'Ecology',
          'Genetics',
          'Microbiology',
          'Geography (Teaching)',
          'Regional and Spatial Planning',
          'Tourism',
          'Environmental Protection',
        ],
      },
      {
        name: 'Faculty of Sport and Physical Education',
        address: 'Patriotske lige 41, Sarajevo',
        latitude: 43.8739,
        longitude: 18.4111,
        programs: [
          'Kinesiology Education',
          'Sports Management, Sports Tourism and Recreation',
          'Applied Kinesiology',
        ],
      },
      {
        name: 'Faculty of Traffic and Communications',
        address: 'Zmaja od Bosne 8, Sarajevo',
        latitude: 43.8561,
        longitude: 18.3991,
        programs: [
          'Road Traffic',
          'Railway Traffic',
          'Air Traffic',
          'Communication Technologies',
          'Postal and Logistics Technologies',
          'Computer and Information Technologies',
        ],
      },
      {
        name: 'Faculty of Veterinary Medicine',
        address: 'Zmaja od Bosne 90, Sarajevo',
        latitude: 43.8522,
        longitude: 18.3801,
        programs: ['Veterinary Medicine'],
      },
      {
        name: 'School of Economics and Business (SEBS)',
        address: 'Trg oslobođenja – Alija Izetbegović 1, Sarajevo',
        latitude: 43.8587,
        longitude: 18.4247,
        programs: [
          'Economics',
          'Management',
          'Business Administration',
          'Financial Management and Marketing Management', // in English
          'Business Studies', // in English, with Griffith College Dublin
        ],
      },
    ],
  },
  {
    name: 'International University of Sarajevo (IUS)',
    emailDomain: 'student.ius.edu.ba', // AUTH-02: only student addresses, not staff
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
        programs: [
          'Psychology',
          'Visual Arts and Visual Communications Design',
          'English Language and Literature',
          'Media and Communication',
        ],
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
      {
        name: 'Faculty of Medical Sciences',
        ...IUS_CAMPUS,
        programs: ['Medicine', 'Dental Medicine'],
      },
    ],
  },
  {
    name: 'Sarajevo School of Science and Technology (SSST)',
    emailDomain: 'stu.ssst.edu.ba',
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
        programs: ['Medicine', 'Dentistry', 'Pharmacy', 'Physiotherapy', 'Health Care', 'Radiological Technologies'],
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
    emailDomain: 'stu.ibu.edu.ba',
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
          'Dentistry',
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