interface GuidanceReply {
  answer: string;
  steps: string[];
  safetyNote?: string;
}

function normalizeQuestion(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function includesAny(question: string, phrases: string[]): boolean {
  return phrases.some(phrase => question.includes(phrase));
}

function formatGuidanceReply(reply: GuidanceReply): string {
  const sections = [
    `AI reply:\n${reply.answer}`,
    `Steps:\n${reply.steps.map((step, index) => `Step ${index + 1}: ${step}`).join('\n')}`,
  ];

  if (reply.safetyNote) {
    sections.push(`Safety note:\n${reply.safetyNote}`);
  }

  return sections.join('\n\n');
}

function isHelpGuideQuestion(question: string): boolean {
  if (includesAny(question, ['how to use', 'help page', 'help tab', 'help section'])) {
    return true;
  }

  return includesAny(question, ['guide', 'guides', 'tutorial', 'tutorials', 'step by step'])
    && includesAny(question, ['where', 'find', 'open', 'show', 'see', 'use']);
}

function isMapQuestion(question: string): boolean {
  if (includesAny(question, [
    'community map',
    'use map',
    'use the map',
    'open map',
    'map page',
  ])) {
    return true;
  }

  return includesAny(question, [
    'find nearby services',
    'search nearby services',
    'nearby services',
    'local services',
    'services nearby',
  ]) && includesAny(question, ['how', 'where', 'find', 'open', 'use', 'search']);
}

function isClothingAdviceQuestion(question: string): boolean {
  return includesAny(question, [
    'clothing advice',
    'clothes advice',
    'what to wear page',
    'wear advice',
    'clothing page',
  ]);
}

function isExerciseQuestion(question: string): boolean {
  const hasExerciseTopic = includesAny(question, [
    'exercise',
    'exercises',
    'workout',
    'workouts',
    'chair exercise',
    'chair exercises',
    'balance',
    'stretching',
    'walking routine',
    'gentle exercise',
    'fitness',
  ]);

  const hasVideoOrNavigationNeed = includesAny(question, [
    'where',
    'find',
    'open',
    'show',
    'shown',
    'see',
    'use',
    'page',
    'video',
    'videos',
    'watch',
    'play',
  ]);

  return hasExerciseTopic && hasVideoOrNavigationNeed;
}

function isSettingsQuestion(question: string): boolean {
  return includesAny(question, [
    'settings',
    'text size',
    'font size',
    'larger text',
    'bigger text',
    'change text',
    'contrast',
    'dark mode',
  ]);
}

function isAirConditionedQuestion(question: string): boolean {
  return includesAny(question, [
    'air conditioned',
    'air conditioning',
    'cooling center',
    'cooling centre',
    'cool place',
    'cool places',
    'cool indoor',
    'indoor ac',
  ]);
}

function isGoogleMapsDirectionsQuestion(question: string): boolean {
  return includesAny(question, [
    'google maps',
    'transport options',
    'open directions',
    'get directions',
    'directions',
    'route',
    'navigate',
    'how to get there',
  ]);
}

function isHomeQuestion(question: string): boolean {
  return includesAny(question, ['home page', 'homepage', 'home screen'])
    && includesAny(question, ['what can i do', 'use', 'show', 'find', 'help']);
}

export function buildAssistantGuidanceReply(message: string, pagePath = '/senior'): string | null {
  const question = normalizeQuestion(message);
  const currentPath = pagePath.toLowerCase();

  if (!question) return null;
  if (!currentPath.startsWith('/senior')) return null;

  if (isSettingsQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can change text and display settings from the navigation bar.',
      steps: [
        'Tap the "Settings" gear icon in the navigation bar.',
        'Choose the text size or display option you need.',
        'Check the screen and adjust it again if the text is still hard to read.',
      ],
    });
  }

  if (isHelpGuideQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can find help guides from Home or the Help tab.',
      steps: [
        'Tap "Home" if you are not already there.',
        'Tap "How to Use" on the home page, or tap "Help" in the navigation bar.',
        'Open a guide under "Step-by-Step Guides".',
      ],
    });
  }

  if (isAirConditionedQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can find cooler indoor places from the Air-conditioned indoor page.',
      steps: [
        'Tap "Air-conditioned indoor" in the navigation bar.',
        'Choose a place from the list or open it on the map.',
        'Tap "Directions" if you want to compare travel options.',
      ],
      safetyNote: 'If you feel dizzy, weak, or very unwell from heat, call emergency services or a trusted person right away.',
    });
  }

  if (isGoogleMapsDirectionsQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can open Google Maps from a selected service in SafeLinked.',
      steps: [
        'Tap "Map" and choose a service.',
        'Tap "Transport options" in the service details.',
        'Tap "Open in Google Maps" to compare walking, public transport, and driving.',
      ],
    });
  }

  if (isClothingAdviceQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can check clothing suggestions before going outside.',
      steps: [
        'Tap "Home" if you are not already there.',
        'Tap "Clothing Advice" on the home page.',
        'Read "Wear before you leave" before choosing your clothes.',
      ],
    });
  }

  if (isExerciseQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can find senior exercise videos on the Exercise page.',
      steps: [
        'Tap "Exercise" in the navigation bar.',
        'Read "Safety First" before starting.',
        'Choose a category such as "Chair Exercises", or tap the play button on an exercise card.',
      ],
      safetyNote: 'Stop exercising if you feel dizzy, in pain, or unwell, and speak with your doctor before starting a new exercise routine.',
    });
  }

  if (isMapQuestion(question)) {
    return formatGuidanceReply({
      answer: 'You can use the community map to find nearby services.',
      steps: [
        'Tap "Map" in the navigation bar, or tap "Nearby Services" on the home page.',
        'Use search or filters to find the type of service you need.',
        'Tap a service to see details and transport options.',
      ],
    });
  }

  if (isHomeQuestion(question)) {
    return formatGuidanceReply({
      answer: 'The home page gives quick access to weather, clothing advice, nearby services, and help.',
      steps: [
        'Check "Current Weather" and "What to wear today" near the top.',
        'Tap "Nearby Services", "Clothing Advice", or "How to Use" for common tasks.',
        'Tap "Home" in the navigation bar whenever you want to return.',
      ],
    });
  }

  return null;
}
