// ✏️  EDIT ME — add, remove or reorder your projects here.
// `id` becomes the URL (/projects/<id>), so keep it lowercase-with-dashes.
// `color` picks the pastel for the generated cover art.
// `image` (optional): put a screenshot in /public/projects/ and set e.g. '/projects/stoved.png'
//   — it replaces the generated cover art.
// `links` (optional): { demo: 'https://…', code: 'https://github.com/…' } adds buttons.

export const projects = [
  {
    id: 'stoved',
    title: 'Stoved',
    tagline: 'An inventory and storage app with a built-in AI assistant.',
    category: 'Web',
    year: '2026',
    role: 'Project manager & developer',
    duration: 'Feb – Oct 2026',
    color: 'mint',
    featured: true,
    stack: ['JavaScript', 'React', 'Meteor', 'Gemini API', 'Git / GitHub', 'ClickUp'],
    description:
      'Stoved is an inventory management web app for keeping track of products, storage locations and shopping lists. As project manager I wrote user stories, kept the backlog in ClickUp and prepared the user guide, while also building some of the biggest features.',
    highlights: [
      'Built an AI assistant with Gemini that can take in-app actions, keeps chat history and guides new users',
      'Bulk import / export for products and locations, with validation, import history and undo',
      'Worked on the floor map, inventory and shopping list features, and made the interface responsive',
      'Code review and version control through Git and GitHub',
    ],
    links: { code: 'https://github.com/chaniva24/Stoved' },
  },
  {
    id: 'ticket-to-ride',
    title: 'Ticket to Ride',
    tagline: 'A desktop version of the board game, built with clean OOP design.',
    category: 'Software Design',
    year: '2026',
    role: 'Team developer · solo for Sprint 3',
    duration: 'Mar – May 2026 · FIT3077',
    color: 'peach',
    featured: true,
    stack: ['Python', 'Tkinter', 'OOP', 'Design patterns', 'UML', 'PyInstaller', 'Git'],
    description:
      'A playable desktop version of the Ticket to Ride board game, built over three sprints for Monash unit FIT3077. My job in the team was keeping the design and code true to OOP principles. I owned drawing cards and ending the game, and in Sprint 3 I designed, built and released three new extensions on my own.',
    highlights: [
      'Wrote the card-drawing backend (about 1,000 lines) using the Template Method pattern, plus scoring and choosing the winner',
      'Added ferries, a 15-minute turn timer and four power cards, using the Strategy and Factory patterns',
      'Spotted the God Class, Inappropriate Intimacy and Hidden Dependency antipatterns and refactored them away',
      'Drew the domain model, sequence diagrams and the full class diagram, and wrote much of the design rationale',
      'Built my own Tkinter prototype with separate engine, controller and views, and shipped the final game as a macOS app with PyInstaller',
    ],
    links: { code: 'https://github.com/chaniva24/tickets-to-ride' },
  },
  {
    id: 'lms',
    title: 'Learning Management System',
    tagline: 'A full-stack LMS with classrooms and role-based access.',
    category: 'Web',
    year: '2025',
    role: 'Scrum Master · 5-person team',
    duration: 'Jul – Oct 2025',
    color: 'lavender',
    featured: true,
    stack: ['Django', 'React', 'HTML', 'CSS', 'GitLab', 'Jira'],
    description:
      'A learning management system built by a five-person agile team. I worked across the Django back end and React front end, and as Scrum Master ran stand-ups, sprint reviews and retrospectives and kept the project documentation up to date.',
    highlights: [
      'Integrated authentication, classroom modules and role-based permissions',
      'Facilitated every sprint ceremony and kept the team unblocked',
      'Sprint planning and issue tracking in Jira; code review in GitLab',
    ],
    links: { code: 'https://github.com/chaniva24/LLM' },
  },
  {
    id: 'question-classifier',
    title: 'Question Classifier',
    tagline: 'Sorting questions into 6 types with CNNs, RNNs and BERT.',
    category: 'AI / ML',
    year: '2026',
    role: 'Individual assignment · FIT5215 Deep Learning',
    duration: 'Oct 2026',
    color: 'lavender',
    featured: true,
    stack: ['Python', 'PyTorch', 'Hugging Face', 'BERT', 'Word2Vec', 'GloVe'],
    description:
      'A deep learning study on text: given a question like “Who wrote Hamlet?”, predict whether it asks about a person, place, number, entity, description or abbreviation. I built and compared every major family of sequence model on a 2,000-question dataset, from word embeddings to fine-tuned transformers.',
    highlights: [
      'Turned text into vectors with Word2Vec and GloVe embeddings',
      'Built a Text CNN that reached 95.5% accuracy on the test set',
      'Compared RNN cell types, fine-tuned embedding matrices and added attention to RNNs',
      'Fine-tuned a pretrained BERT model (bert-base-uncased) with Hugging Face Transformers',
    ],
    links: {},
  },
  {
    id: 'deep-nets-lab',
    title: 'Deep Nets Lab',
    tagline: 'Feed-forward and convolutional networks built from scratch in PyTorch.',
    category: 'AI / ML',
    year: '2026',
    role: 'Individual assignment · FIT5215 Deep Learning',
    duration: 'Sep 2026',
    color: 'butter',
    stack: ['Python', 'PyTorch', 'NumPy', 'Matplotlib', 'Kaggle'],
    description:
      'A hands-on tour of deep neural networks: the maths behind activations and backpropagation, then real models on MNIST, Fashion-MNIST and an animal image dataset, with modern tricks for helping models generalise.',
    highlights: [
      'Hand-built a feed-forward network with PyTorch autograd that hit 97.5% test accuracy on MNIST',
      'Grid-searched layer sizes and activation functions, and added an entropy-regularised loss',
      'Experimented with sharpness-aware minimisation (SAM) for flatter, more robust solutions',
      'Built a CNN for animal images and tried Mixup, CutMix and a one-versus-all loss',
      'Added a self-supervised rotation loss that lifted validation accuracy from 47.5% to 53.1%',
    ],
    links: {},
  },
  {
    id: 'vehicle-id',
    title: 'Vehicle Spotter',
    tagline: 'A PyTorch model that identifies vehicles in drone video.',
    category: 'AI / ML',
    year: '2026',
    role: 'Internship · Low Altitude Shuzhi',
    duration: 'Jun – Jul 2026',
    color: 'sky',
    featured: true,
    stack: ['Python', 'PyTorch', 'DJI FlightHub 2'],
    description:
      'During my drone pilot internship in Zhuhai I trained a PyTorch model to identify vehicles in video footage. I also ran functional testing on the company’s software and helped plan and adjust drone flight routes for clients.',
    highlights: [
      'Trained a vehicle-identification model on video footage with PyTorch',
      'Functional testing of the company’s software systems',
      'Planned, drew and modified flight routes in DJI FlightHub 2 to meet client requirements',
    ],
    links: {},
  },
  {
    id: 'peoples-archive',
    title: "The People's Archive",
    tagline: 'A digital home for a community’s art and cultural heritage.',
    category: 'UX / Design',
    year: '2025',
    role: 'Internship · Escape Arts',
    duration: 'Jun – Jul 2025',
    color: 'peach',
    stack: ['Figma', 'User research', 'Surveys', 'Data visualisation'],
    description:
      'Escape Arts wanted a way to preserve the art and cultural heritage of the Stratford-upon-Avon community. I researched existing archives and proposed a digital platform designed around what the community and stakeholders actually needed.',
    highlights: [
      'Researched existing archives to shape the platform proposal',
      'Designed a community survey, analysed the responses and presented them as data visualisations',
      'Delivered UI designs matched to community needs and stakeholder requirements',
    ],
    links: {},
  },
]

export const categories = ['All', ...new Set(projects.map((p) => p.category))]
