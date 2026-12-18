// AUTH-07: the four sections of Brucoš+, described for visitors who are not logged in yet.
// The intro page uses these texts now; the home page (UI-01) and the footer (UI-02) will use them
// later, so every text lives in this one place.

// The section names, the same as the start of each section's URL
export type SectionKey = 'dormitories' | 'student-life' | 'scholarships' | 'instructions'

export type Section = {
  path: string // where the section starts, e.g. '/dormitories'
  title: string
  description: string // one sentence: what the section is for
  points: string[] // 3–4 short lines: what you get after logging in
}

// Record<SectionKey, Section>: an object with exactly one Section for every SectionKey.
// If a section is missing (or a key is misspelled), TypeScript shows an error.
export const SECTION_INFO: Record<SectionKey, Section> = {
  dormitories: {
    path: '/dormitories',
    title: 'Dormitories',
    description: 'Every student dormitory in Sarajevo in one place, with prices and how far each one is from your faculty.',
    points: [
      'Photos, monthly price, room types and amenities for each dorm',
      'Distance from your own faculty, closest dorms first',
      'A map with all the dorms and your faculty',
      "Apply on the dorm's official page in one click",
    ],
  },
  'student-life': {
    path: '/student-life',
    title: 'Student life',
    description: 'Short guides for the things every new student in Sarajevo has to sort out first.',
    points: [
      'Student transport cards for trams, buses and trolleybuses',
      'Student bank accounts and phone plans',
      'The student health clinic',
      'What to bring, where to go and what it costs, with the official link',
    ],
  },
  scholarships: {
    path: '/scholarships',
    title: 'Scholarships',
    icon: '🎓',
    description: 'Scholarships for students in Sarajevo, matched to your study program.',
    points: [
      'Scholarships for your program, plus the ones open to everyone',
      'Amount, eligibility and how many students get it',
      'Deadline badges: Active, Closes soon or Closed',
      "Apply on the provider's official page",
    ],
  },
  instructions: {
    path: '/instructions',
    title: 'Instructions',
    description: 'Peer tutoring: learn from students who already passed the course, or teach one yourself.',
    points: [
      'Tutors for your course, filtered by study program',
      "Each tutor's price, session length and rating",
      'Book a session in a free time slot',
      'Offer your own lessons, free or paid',
    ],
  },
}