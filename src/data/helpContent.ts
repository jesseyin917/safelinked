export interface HelpGuide {
  id: string;
  title: string;
  summary: string;
  steps: string[];
}

export interface HelpSection {
  id: string;
  title: string;
  summary: string;
  entries: Array<{
    title: string;
    body: string;
    bullets?: string[];
  }>;
}

export interface HelpFaqGroup {
  title: string;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export const helpGuides: HelpGuide[] = [
  {
    id: 'nearby-services',
    title: 'Find Nearby Services',
    summary: 'Use the Community Map to find support near you.',
    steps: [
      'Tap "Map" in the navigation bar, or tap "Nearby Services" on the Home page.',
      'Tap "Near Me" to use your current location, or type a postcode, suburb, or address.',
      'Use the filter buttons to show Health, Food Banks, Community Centres, Libraries, or Aged Care and Housing.',
      'Tap a service marker or result to see details, opening hours, and transport options.',
    ],
  },
  {
    id: 'clothing-advice',
    title: 'Get Weather and Clothing Advice',
    summary: 'Check the weather before leaving home.',
    steps: [
      'Look at "Current Weather" on the Home page.',
      'Read "What to wear today" for a quick clothing suggestion.',
      'Tap "Clothing Advice" or "See clothing advice" for more detailed guidance.',
      'If there is a heat alert, consider staying indoors or visiting a cool indoor place.',
    ],
  },
  {
    id: 'cool-indoor',
    title: 'Find Air-Conditioned Indoor Places',
    summary: 'Find nearby libraries and community centres during hot weather.',
    steps: [
      'Tap "Air-conditioned indoor" in the navigation bar.',
      'Review the three nearest venues sorted by walking distance.',
      'Check the address, opening hours, capacity status, and walking time.',
      'Tap "Directions" or "Open on map" before leaving.',
    ],
  },
  {
    id: 'exercise',
    title: 'Use Exercise Resources',
    summary: 'Find gentle activity resources for older adults.',
    steps: [
      'Tap "Exercise" in the navigation bar.',
      'Read the "Safety First" notice before starting.',
      'Choose All, Chair Exercises, Walking, Balance, Stretching, or General.',
      'Stop immediately if you feel pain, dizziness, or discomfort.',
    ],
  },
  {
    id: 'ai-assistant',
    title: 'Ask the AI Assistant',
    summary: 'Use the chatbox for simple step-by-step help.',
    steps: [
      'Tap the green "Ask for help" button at the bottom right of the screen.',
      'Type your question in plain language.',
      'Read the answer and follow the numbered steps.',
      'For urgent danger or serious symptoms, call emergency services or a trusted person.',
    ],
  },
  {
    id: 'settings',
    title: 'Change Text Size and Display Settings',
    summary: 'Make the website easier to read.',
    steps: [
      'Tap the "Settings" gear icon in the navigation bar.',
      'Choose Normal, Large, or Extra Large font size.',
      'Turn High Contrast Mode on or off if it helps you read.',
      'Use browser zoom if you still need larger text.',
    ],
  },
];

export const helpSections: HelpSection[] = [
  {
    id: 'about',
    title: 'About SafeLinked',
    summary: 'SafeLinked helps older adults in Melbourne stay connected, active, and safe.',
    entries: [
      {
        title: 'What is SafeLinked?',
        body: 'SafeLinked is a free web-based platform designed to help older adults in Melbourne stay socially connected, active, and safe in their community. It brings together community resource maps, weather safety advice, exercise guides, and accessible support tools in one simple website.',
      },
      {
        title: 'Who is SafeLinked for?',
        body: 'SafeLinked is designed for people aged 65 and above who may live alone, find technology challenging, or feel uncertain about going out because of mobility, weather, or accessibility concerns.',
        bullets: [
          'Older adults aged 65 and above living in Melbourne.',
          'People who live alone or feel socially isolated.',
          'Retirees or semi-retirees who want to stay active and connected.',
          'People who find modern websites confusing or hard to use.',
          'Anyone who wants simple, trustworthy guidance before going out.',
        ],
      },
      {
        title: 'What can SafeLinked help with?',
        body: 'SafeLinked brings key safety and community tools into one place.',
        bullets: [
          'Finding nearby health services, food banks, libraries, and community centres.',
          'Checking today\'s weather and getting clothing safety advice.',
          'Finding air-conditioned indoor places to visit when it is hot.',
          'Discovering safe and gentle exercise resources for seniors.',
          'Getting step-by-step help for using the website.',
          'Asking the AI assistant questions at any time.',
        ],
      },
      {
        title: 'How do I access SafeLinked?',
        body: 'SafeLinked is a website. You can visit it on any computer, tablet, or smartphone. No app download is needed. Open your web browser and go to the SafeLinked website. It works on common browsers such as Chrome, Safari, Firefox, and Edge.',
      },
    ],
  },
  {
    id: 'home',
    title: 'Home Page',
    summary: 'The Home page shows weather, clothing advice, quick links, and a short platform overview.',
    entries: [
      {
        title: 'What is on the Home page?',
        body: 'When you open SafeLinked, the Home page is the first thing you see.',
        bullets: [
          'A greeting with your name and today\'s date.',
          'Current weather information for your area.',
          'A heat alert status showing whether there is a heat risk today.',
          'Clothing advice based on the current temperature.',
          'Quick links to Nearby Services, Clothing Advice, and How to Use.',
          'An "About SafeLinked" section explaining the platform.',
        ],
      },
      {
        title: 'What does the weather section show?',
        body: 'The weather section shows the current temperature, weather condition, and heat alert status. If it is cool, it may say there is no heat alert. If it is very hot, it shows a heat warning and safety advice.',
      },
      {
        title: 'What does "What to wear today" mean?',
        body: 'This section gives simple clothing advice based on today\'s weather. On a cool day it may suggest a warm outer layer. On a hot day it may suggest loose clothing, a hat, sunscreen, and shorter outdoor time.',
      },
      {
        title: 'What are the quick link cards?',
        body: 'The quick link cards are Nearby Services, Clothing Advice, and How to Use. Tap one to go straight to the part of the website you need.',
      },
    ],
  },
  {
    id: 'map',
    title: 'Community Map',
    summary: 'The Community Map helps you find services and support near your location in Melbourne.',
    entries: [
      {
        title: 'What is the Community Map?',
        body: 'The Community Map is an interactive map that helps you find services and support near your location in Melbourne. It includes health services, food banks, community centres, libraries, aged care, and housing support.',
      },
      {
        title: 'How do I find services near me?',
        body: 'Go to the Map page and tap "Near Me". The map will show nearby services based on your current location. You can also type your postcode, suburb, or address into the search bar and tap "Search".',
      },
      {
        title: 'What service types are on the map?',
        body: 'The map includes several categories of local support.',
        bullets: [
          'Health - medical centres, hospitals, and health clinics.',
          'Food Banks - places to access food assistance.',
          'Community Centres - local community hubs and meeting places.',
          'Libraries - public libraries near you.',
          'Aged Care and Housing - aged care facilities and housing support.',
        ],
      },
      {
        title: 'How do I filter the map?',
        body: 'Use the filter buttons at the top of the map. Tap "All", "Health", "Food Banks", "Community Centres", "Libraries", or "Aged Care and Housing". Tap "All" to show every service again.',
      },
      {
        title: 'Can I zoom in or out?',
        body: 'Yes. Use the plus and minus buttons on the map, scroll with a mouse, or pinch on a touchscreen.',
      },
    ],
  },
  {
    id: 'air-conditioned-indoor',
    title: 'Air-Conditioned Indoor',
    summary: 'Find nearby libraries and community centres that are cooler and comfortable during hot weather.',
    entries: [
      {
        title: 'What is this feature?',
        body: 'Air-Conditioned Indoor helps you find the nearest libraries and community centres that are cool, comfortable, and welcoming to visit when it is hot outside.',
      },
      {
        title: 'How does it find places near me?',
        body: 'The feature uses your current location to sort nearby venues by walking distance. It shows the closest air-conditioned indoor places so you can choose a convenient option.',
      },
      {
        title: 'What information is shown for each venue?',
        body: 'Each venue card shows practical details before you leave.',
        bullets: [
          'Venue name and type.',
          'Capacity status and readiness tags.',
          'Walking distance and estimated walking time.',
          'Street address and opening hours.',
          'A brief service description.',
          'Buttons for "Open on map" and "Directions".',
        ],
      },
      {
        title: 'What does "Capacity available" mean?',
        body: 'It means the venue currently has space for visitors and is not too crowded.',
      },
      {
        title: 'How do I refresh results?',
        body: 'Tap "Refresh location" at the top right of the page to update your current location and reload nearby venues.',
      },
    ],
  },
  {
    id: 'exercise',
    title: 'Exercise Resources',
    summary: 'Exercise Resources gives safe and gentle exercise videos and guides for older adults.',
    entries: [
      {
        title: 'What types of exercises are available?',
        body: 'Exercises are grouped into categories so you can choose what suits you.',
        bullets: [
          'Chair Exercises - gentle movements while seated.',
          'Walking - guided walking routines with warm-up and cool-down advice.',
          'Balance - exercises that may help reduce fall risk.',
          'Stretching - gentle stretches for flexibility and stiffness.',
          'General - other helpful wellbeing resources.',
        ],
      },
      {
        title: 'What are some examples?',
        body: 'Examples include Gentle Chair Yoga for Beginners, Chair-Based Leg Exercises, and Morning Walking Routine. Each activity includes a short description, duration, and safety tip.',
      },
      {
        title: 'How do I filter exercises?',
        body: 'Use the filter buttons at the top of the Exercise page: All, Chair Exercises, Walking, Balance, Stretching, and General.',
      },
      {
        title: 'Is there safety advice?',
        body: 'Yes. Read the "Safety First" notice before exercising. Warm up first, stop if you feel dizzy or in pain, keep water nearby, and speak with your doctor before starting a new routine.',
      },
      {
        title: 'What are Melbourne Sports Clubs?',
        body: 'The Exercise page also lists local sports clubs and community activity groups around Melbourne. You can filter by activity type and neighbourhood, then visit the club website.',
      },
    ],
  },
  {
    id: 'help-navigation',
    title: 'Help and Navigation',
    summary: 'Use the navigation bar and AI assistant to move around SafeLinked.',
    entries: [
      {
        title: 'How do I navigate between pages?',
        body: 'The navigation bar appears on every page and includes Home, Map, Air-conditioned indoor, Exercise, and Help. The active page is highlighted.',
      },
      {
        title: 'What is the Help section?',
        body: 'The Help section provides step-by-step guides for using SafeLinked features with clear and simple instructions.',
      },
      {
        title: 'What is the "Ask for help" button?',
        body: 'The green "Ask for help" button appears at the bottom right of every page. It opens the AI assistant, which can answer questions and guide you through features.',
      },
      {
        title: 'How do I use the AI assistant?',
        body: 'Tap "Ask for help", type your question in plain language, and read the answer. You do not need technical words.',
      },
      {
        title: 'Is there a settings option?',
        body: 'Yes. Use the small gear icon in the navigation bar to access display and preference settings.',
      },
    ],
  },
  {
    id: 'privacy-safety',
    title: 'Privacy and Safety',
    summary: 'SafeLinked is designed to support privacy and safe use.',
    entries: [
      {
        title: 'Is my personal information safe?',
        body: 'SafeLinked is designed with privacy in mind. Location data is used to find services and venues near you and is not sold to advertisers.',
      },
      {
        title: 'Does SafeLinked share my data?',
        body: 'SafeLinked does not sell your personal data. Location information is used only to personalise your experience within the platform.',
      },
      {
        title: 'Is it safe to use the AI assistant?',
        body: 'The AI assistant is designed to provide helpful information about SafeLinked features. It will not ask for sensitive personal information such as banking details, Medicare number, or passwords.',
      },
    ],
  },
  {
    id: 'contact-support',
    title: 'Contact and Support',
    summary: 'Use Help, the AI assistant, or local community support when you are stuck.',
    entries: [
      {
        title: 'How do I get help if I am stuck?',
        body: 'Tap the green "Ask for help" button at the bottom right of any page. You can also visit the Help page from the navigation bar for written step-by-step guides.',
      },
      {
        title: 'What if the AI assistant cannot answer?',
        body: 'Use the Help page guides, refresh the page, or restart your browser. For ongoing technical issues, staff at a local library or community centre may also be able to help.',
      },
    ],
  },
];

export const helpFaqGroups: HelpFaqGroup[] = [
  {
    title: 'Getting Started',
    faqs: [
      {
        question: 'Do I need to create an account to use SafeLinked?',
        answer: 'SafeLinked is designed to be simple and accessible. Many features can be used without creating an account. Some personalised features, such as your name in the greeting, may require simple setup.',
      },
      {
        question: 'Is SafeLinked free to use?',
        answer: 'Yes. SafeLinked is a free platform designed to support older adults in Melbourne.',
      },
      {
        question: 'Can I use SafeLinked on my phone or tablet?',
        answer: 'Yes. SafeLinked works on smartphones, tablets, and computers. No app download is needed.',
      },
      {
        question: 'The website looks confusing. How do I start?',
        answer: 'Tap "Ask for help" at the bottom right of the screen, or tap "Help" in the navigation bar.',
      },
    ],
  },
  {
    title: 'Weather and Clothing',
    faqs: [
      {
        question: 'How does SafeLinked know what the weather is today?',
        answer: 'SafeLinked checks current local weather for your area in Melbourne and displays it on the Home page.',
      },
      {
        question: 'What should I do if there is a heat alert?',
        answer: 'If a heat alert is shown, consider staying indoors or visiting an air-conditioned place. Tap "Air-conditioned indoor" to find a nearby cool venue.',
      },
      {
        question: 'How do I get clothing advice?',
        answer: 'Read "What to wear today" on the Home page, tap "See clothing advice", or tap "Clothing Advice" on the Home page.',
      },
    ],
  },
  {
    title: 'Finding Services',
    faqs: [
      {
        question: 'How do I find a doctor or health clinic near me?',
        answer: 'Go to "Map", tap "Near Me", then tap the "Health" filter.',
      },
      {
        question: 'I need to find a food bank. How do I do that?',
        answer: 'Go to "Map", tap "Near Me" or enter your location, then tap "Food Banks".',
      },
      {
        question: 'How do I find a library near me?',
        answer: 'Go to "Map", tap "Near Me", then tap "Libraries". You can also use "Air-conditioned indoor" to find nearby libraries with walking details.',
      },
      {
        question: 'Can I find aged care or housing support on the map?',
        answer: 'Yes. On the Map page, tap the "Aged Care and Housing" filter.',
      },
    ],
  },
  {
    title: 'Exercise',
    faqs: [
      {
        question: 'I am not very fit. Are these exercises safe for me?',
        answer: 'The exercises are gentle and designed for older adults. Speak with your doctor before starting a new routine, especially if you have a health condition.',
      },
      {
        question: 'What if I feel pain while exercising?',
        answer: 'Stop immediately if you feel pain, dizziness, or discomfort. Consult your doctor if pain continues.',
      },
      {
        question: 'Can I find local sports clubs to join?',
        answer: 'Yes. Scroll to Melbourne Sports Clubs on the Exercise page and filter by activity type or neighbourhood.',
      },
    ],
  },
  {
    title: 'Technical Help',
    faqs: [
      {
        question: 'The map is not loading. What should I do?',
        answer: 'Try refreshing the page, checking your internet connection, or tapping "Near Me" again.',
      },
      {
        question: 'The website is not showing my location. What do I do?',
        answer: 'Your browser may be blocking location access. When prompted, tap "Allow", or enable location access for SafeLinked in browser settings.',
      },
      {
        question: 'The text is too small. Can I make it bigger?',
        answer: 'Yes. Use the "Settings" gear icon if available, or use browser zoom with Ctrl and + on Windows or Command and + on Mac.',
      },
    ],
  },
];

export const glossaryTerms: GlossaryTerm[] = [
  {
    term: 'Heat alert',
    definition: 'A warning that today\'s temperature may be dangerous for older adults. SafeLinked may suggest staying indoors or visiting a cool place.',
  },
  {
    term: 'Air-conditioned indoor',
    definition: 'A place such as a library or community centre that has cooling so it is comfortable to visit in hot weather.',
  },
  {
    term: 'Community Map',
    definition: 'An interactive map showing local services near you, such as health clinics, food banks, libraries, and community centres.',
  },
  {
    term: 'Near Me',
    definition: 'A button that uses your current location to find services or venues closest to where you are.',
  },
  {
    term: 'Filter',
    definition: 'A button that lets you choose to see only one type of service on the map, such as libraries or food banks.',
  },
  {
    term: 'AI assistant',
    definition: 'A computer program that can answer questions in plain language. On SafeLinked, it appears when you tap "Ask for help".',
  },
  {
    term: 'Chair exercise',
    definition: 'A gentle physical activity you can do while sitting in a chair, suitable for people with limited mobility.',
  },
  {
    term: 'Walking distance',
    definition: 'The distance from your current location to a venue, measured in metres along walking paths.',
  },
  {
    term: 'Capacity available',
    definition: 'This means a venue has enough space for more visitors and is ready to welcome you.',
  },
  {
    term: 'Directions',
    definition: 'Step-by-step navigation guidance to help you travel from your current location to a chosen venue.',
  },
];

export const helpClosingLine = 'SafeLinked - Helping older adults stay connected, active, and safe in Melbourne.';
