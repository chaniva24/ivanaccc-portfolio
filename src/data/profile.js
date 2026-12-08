// ✏️  EDIT ME — everything about you lives in this one file.
// The whole site reads from here, so you rarely need to touch the components.

export const profile = {
  // `name` is what shows on the badge, welcome card and island sign.
  name: 'Ivana Chan',
  fullName: 'Chi Cheng Chan',
  initials: 'IC',
  role: 'Software Engineering Student',
  // Hero subtitle on the home page
  subtitle:
    'Final-year software engineer at Monash who builds full-stack apps, runs the sprint board, and still cares how every button feels.',
  status: 'Open to graduate roles & internships',

  university: 'Monash University',
  degree: 'Bachelor of Software Engineering (Honours)',
  year: 'Year 4 · Final Year',
  graduation: '2027',
  location: 'Melbourne, VIC',
  email: 'chaniva24@gmail.com',

  // About-page description: one string per paragraph
  bio: [
    "Hi! I'm Ivana, a final-year Software Engineering (Honours) student at Monash University. I like building full-stack web apps, from Django and Node back ends to React interfaces people actually enjoy using.",
    "In team projects I've usually ended up holding things together as well as writing code. I was Scrum Master on a learning management system and project manager on Stoved, an inventory app where I also built a Gemini-powered AI assistant.",
    "I've also trained a PyTorch model to spot vehicles in drone footage, designed a community archive platform in the UK, and I speak English, Cantonese and Mandarin.",
  ],

  // Little facts shown on the student "ID card"
  quickFacts: [
    { label: 'Currently', value: 'Final year of Software Engineering (Honours)' },
    { label: 'Volunteering', value: 'People and Culture Officer, Precious Plastic Monash' },
    { label: 'Speaks', value: 'English, Cantonese & Mandarin' },
  ],

  socials: [
    // Add your real links here, e.g.
    { label: 'GitHub', handle: '@chaniva24', url: 'https://github.com/chaniva24' },
    // { label: 'LinkedIn', handle: 'in/yourname', url: 'https://www.linkedin.com/in/yourname' },
    { label: 'Email', handle: 'chaniva24@gmail.com', url: 'mailto:chaniva24@gmail.com' },
  ],

  // Your CV lives at /public/cv.pdf
  cvUrl: `${import.meta.env.BASE_URL}cv.pdf`,

  skills: {
    Languages: ['Python', 'Java', 'JavaScript', 'HTML', 'CSS', 'SQL'],
    Frameworks: ['React', 'Django', 'Node.js', 'Meteor', 'PyTorch', 'Hugging Face'],
    Tools: ['Git', 'GitHub', 'GitLab', 'Linux', 'MySQL', 'MongoDB', 'Figma', 'Jira', 'ClickUp', 'VS Code', 'JetBrains'],
    'People skills': ['Scrum / Agile', 'Project management', 'Cross-functional teams', 'Public speaking', 'Problem-solving'],
  },

  // Experience on the About page, split into groups.
  // Each group: title, icon, color (dot colour), items (newest first).
  experience: [
    {
      title: 'Tech & study',
      icon: '</>',
      color: 'var(--lavender)',
      items: [
        {
          when: 'Jun – Jul 2026',
          title: 'Drone Pilot Intern',
          place: 'Low Altitude Shuzhi (Zhuhai) Technology',
          note: 'Tested software systems, trained a PyTorch model to identify vehicles in video, and planned drone flight routes in DJI FlightHub 2.',
        },
        {
          when: 'Feb – Oct 2026',
          title: 'Project Manager, Stoved',
          place: 'Monash University',
          note: 'Led an inventory app team and built its Gemini AI assistant and bulk import / export.',
        },
        {
          when: 'Mar – May 2026',
          title: 'Developer, Ticket to Ride',
          place: 'Monash University · FIT3077',
          note: 'Made sure the team followed OOP principles in design and code, then built three game extensions solo in the final sprint.',
        },
        {
          when: 'Jul – Oct 2025',
          title: 'Scrum Master, Learning Management System',
          place: 'Monash University',
          note: 'Ran sprints for a 5-person team and built full-stack features in Django and React.',
        },
        {
          when: 'Jun – Jul 2025',
          title: "Intern, The People's Archive Project",
          place: 'Escape Arts, Stratford-upon-Avon',
          note: 'Researched archives, ran a community survey and designed the UI for a digital heritage platform.',
        },
        {
          when: 'Feb 2025 — now',
          title: 'Bachelor of Software Engineering (Honours)',
          place: 'Monash University',
          note: 'Final year, after finishing the Diploma of Engineering at Monash College (2024).',
        },
      ],
    },
    {
      title: 'Volunteering & student engagement',
      icon: '♡',
      color: 'var(--mint)',
      items: [
        {
          when: 'Apr 2026 — now',
          title: 'People and Culture Officer (Volunteer)',
          place: 'Precious Plastic Monash',
          note: 'Coordinate team operations: tracking tasks and attendance, organising meetings and keeping member records up to date.',
        },
        {
          when: '2024',
          title: 'Student Leader',
          place: 'Monash College',
          note: 'Welcomed new students and parents at orientation, led campus tours and helped run student fairs.',
        },
        {
          when: '2020 – 2022',
          title: "Children's Events Organiser",
          place: 'Bosco Youth Service Network',
          note: 'Planned and ran activities for groups of children, working with several teams to set up each event.',
        },
      ],
    },
    {
      title: 'Other work',
      icon: '☕',
      color: 'var(--peach)',
      items: [
        {
          when: 'Feb – Jun 2026',
          title: 'Waitress / Cashier',
          place: 'HK Café Melbourne',
          note: 'Served up to 60 customers in peak hours, took orders and payments on the POS system, and kept service fast and accurate with the team.',
        },
      ],
    },
  ],

  // Each hobby opens its own page at /about/hobbies/<id> with photos & posts.
  // Write posts there while `npm run dev` runs (they're saved in src/content/hobbies/<id>/).
  hobbies: [
    { id: 'music', icon: '🎧', title: 'Music', note: 'Always have a playlist on, especially while coding', color: 'var(--rose)' },
    { id: 'photography', icon: '📷', title: 'Photography', note: 'Capturing little moments around Melbourne', color: 'var(--sky)' },
    { id: 'dance', icon: '💃', title: 'Dance', note: 'My favourite way to move and switch off', color: 'var(--lavender)' },
    { id: 'baking', icon: '🧁', title: 'Baking', note: 'Testing new recipes on friends and family', color: 'var(--butter)' },
    { id: 'fashion', icon: '👗', title: 'Fashion', note: 'Putting outfits together like a design project', color: 'var(--peach)' },
  ],
}
