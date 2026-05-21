const GENERIC_ASSISTANT_ERROR = 'AI help is unavailable right now. Please try again in a moment.';
const FALLBACK_ANSWER = 'Here are the steps to follow.';
const ACTION_LINE_PATTERN = /^(Tap|Open|Press|Choose|Select|Click|Use|Enter|Type|Search|Ask|Call|Check|Go to|See|Find|Look|Read|Allow|Turn|Review|Pick)\b/i;
const SAFETY_LINE_PATTERN = /\b(emergency|urgent|danger|unsafe|dizzy|unwell|heat|too hot|very cold)\b/i;
const INCOMPLETE_ENDING_PATTERN = /\b(?:the|a|an|to|for|with|and|or|on|in|at|by|of|this|that)\.?$/i;
const TRUNCATED_EMERGENCY_PATTERN = /(?:,\s*)?(?:please\s+)?contact emergency$/i;
const HEADING_PATTERN = /^(AI reply|Answer|Steps?|Next steps?|Next step|Safety note|Note|Places to check):?\s*(.*)$/i;
const STANDALONE_STEP_NUMBER_PATTERN = /^\d+\.?$/;
const WEAK_STEP_FRAGMENT_PATTERN = /^(?:to\s+\w+|for\s+\w+|and\b|or\b|then\b|because\b|so\b|the\b|a\b|an\b)/i;

type ReplySection = 'answer' | 'steps' | 'safety' | 'places';

interface ReplyParts {
  answer: string[];
  steps: string[];
  safety: string[];
  places: string[];
}

function cleanLine(line: string): string {
  return line
    .replace(/^#{1,6}\s*/, '')
    .replace(/^\s*(?:[-*\u2022]+|\d+[.)])\s+/, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/[`*]/g, '')
    .trim();
}

function canonicalSection(value: string): ReplySection {
  const normalized = value.toLowerCase();

  if (normalized.startsWith('step') || normalized.startsWith('next step')) return 'steps';
  if (normalized === 'safety note' || normalized === 'note') return 'safety';
  if (normalized === 'places to check') return 'places';
  return 'answer';
}

function normalizeLines(raw: string): string[] {
  return raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(cleanLine)
    .filter(line => Boolean(line) && !STANDALONE_STEP_NUMBER_PATTERN.test(line));
}

function appendLine(parts: ReplyParts, section: ReplySection, line: string) {
  if (section !== 'safety' && SAFETY_LINE_PATTERN.test(line)) {
    parts.safety.push(line);
    return;
  }

  parts[section].push(line);
}

function parseReply(raw: string): ReplyParts {
  const parts: ReplyParts = {
    answer: [],
    steps: [],
    safety: [],
    places: [],
  };
  let currentSection: ReplySection = 'answer';
  let hasSeenHeading = false;

  for (const line of normalizeLines(raw)) {
    const headingMatch = line.match(HEADING_PATTERN);

    if (headingMatch) {
      currentSection = canonicalSection(headingMatch[1]);
      hasSeenHeading = true;
      const inlineText = headingMatch[2]?.trim();
      if (inlineText) {
        appendLine(parts, currentSection, inlineText);
      }
      continue;
    }

    if (!hasSeenHeading && ACTION_LINE_PATTERN.test(line) && currentSection === 'answer') {
      parts.steps.push(line);
      continue;
    }

    appendLine(parts, currentSection, line);
  }

  return parts;
}

function stripStepPrefix(line: string): string {
  return line
    .replace(/^Step\s*\d+\s*[:.)-]\s*/i, '')
    .replace(/^\d+\s*[:.)-]\s*/, '')
    .replace(/^(?:first|then|next|finally),?\s*/i, '')
    .trim();
}

function trimIncompleteLine(line: string): string {
  const withoutEmergencyFragment = line.replace(TRUNCATED_EMERGENCY_PATTERN, '').trim();
  if (withoutEmergencyFragment !== line.trim()) {
    return '';
  }

  const quoteCount = (line.match(/"/g) ?? []).length;
  if (quoteCount % 2 === 1 || /\b(?:check for|look for|search for)\s*"?$/i.test(line)) {
    return '';
  }

  const sentenceEndIndex = Math.max(line.lastIndexOf('.'), line.lastIndexOf('!'), line.lastIndexOf('?'));
  if (sentenceEndIndex >= 0 && sentenceEndIndex < line.length - 1) {
    const trailingFragment = line.slice(sentenceEndIndex + 1).trim();
    if (trailingFragment && trailingFragment.split(/\s+/).length <= 4) {
      return line.slice(0, sentenceEndIndex + 1).trim();
    }
  }

  if (INCOMPLETE_ENDING_PATTERN.test(line)) {
    return '';
  }

  return line;
}

function cleanSectionLines(lines: string[]): string[] {
  return lines
    .map(trimIncompleteLine)
    .map(line => line.trim())
    .filter(Boolean);
}

function splitAnswerActions(parts: ReplyParts) {
  const actionStartIndex = parts.answer.findIndex((line, index) => index > 0 && ACTION_LINE_PATTERN.test(line));

  if (actionStartIndex > 0) {
    parts.steps.unshift(...parts.answer.slice(actionStartIndex));
    parts.answer = parts.answer.slice(0, actionStartIndex);
  }
}

function cleanAnswer(lines: string[], hasSteps: boolean): string {
  const cleaned = cleanSectionLines(lines)
    .filter(line => !/^(you can|on the home page, you can|to do this|follow these simple steps):?$/i.test(line));

  if (cleaned.length === 0 && hasSteps) return FALLBACK_ANSWER;
  if (cleaned.length === 0) return GENERIC_ASSISTANT_ERROR;

  const firstLine = cleaned[0].replace(/:\s*$/, '.');
  return [firstLine, ...cleaned.slice(1)].join('\n');
}

function formatSteps(lines: string[]): string[] {
  return cleanSectionLines(lines)
    .map(stripStepPrefix)
    .filter(line =>
      line
      && !STANDALONE_STEP_NUMBER_PATTERN.test(line)
      && !WEAK_STEP_FRAGMENT_PATTERN.test(line)
      && ACTION_LINE_PATTERN.test(line)
    )
    .slice(0, 3)
    .map((line, index) => `Step ${index + 1}: ${line}`);
}

function buildFallbackSteps(answer: string): string[] {
  if (/\b(help guides?|how to use|step-by-step guides?|tutorials?)\b/i.test(answer)) {
    return [
      'Step 1: Tap "Home" if you are not already there.',
      'Step 2: Tap "How to Use" on the home page, or tap "Help" in the navigation bar.',
      'Step 3: Open a guide under "Step-by-Step Guides".',
    ];
  }

  if (/\b(google maps|transport options|directions|route)\b/i.test(answer)) {
    return [
      'Step 1: Tap "Map" and choose a service.',
      'Step 2: Tap "Transport options" in the service details.',
      'Step 3: Tap "Open in Google Maps" to compare travel options.',
    ];
  }

  if (/\b(clothing advice|what to wear|wear before you leave)\b/i.test(answer)) {
    return [
      'Step 1: Tap "Home" if you are not already there.',
      'Step 2: Tap "Clothing Advice" on the home page.',
      'Step 3: Read "Wear before you leave" before choosing your clothes.',
    ];
  }

  if (/\b(exercise page|exercise videos?|exercise resources?|workouts?|chair exercises?|balance exercises?|stretching|walking routine)\b/i.test(answer)) {
    return [
      'Step 1: Tap "Exercise" in the navigation bar.',
      'Step 2: Read "Safety First" before starting.',
      'Step 3: Choose a category such as "Chair Exercises", or tap the play button on an exercise card.',
    ];
  }

  if (/\b(air-conditioned|air conditioned|cooling|cool place|cool places|library)\b/i.test(answer)) {
    return [
      'Step 1: Tap "Air-conditioned indoor" if you see it.',
      'Step 2: Tap "Map" if you want to search nearby places.',
      'Step 3: Tap a place to check its address before leaving.',
    ];
  }

  if (/\b(home page|weather|community updates|quick links|support summaries)\b/i.test(answer)) {
    return [
      'Step 1: Check the weather at the top of the home page.',
      'Step 2: Tap a quick button that matches what you need.',
      'Step 3: Ask me about a specific button if you want help.',
    ];
  }

  if (/\b(map|nearby services|local services|services)\b/i.test(answer)) {
    return [
      'Step 1: Tap "Map".',
      'Step 2: Use search or filters to narrow the results.',
      'Step 3: Tap a place to see more details.',
    ];
  }

  return [];
}

function buildFallbackSafetyNote(answer: string): string[] {
  if (/\b(air-conditioned|air conditioned|cooling|cool place|cool places|too hot|heat)\b/i.test(answer)) {
    return ['If you feel dizzy or very unwell from heat, call emergency services or a trusted person right away.'];
  }

  return [];
}

export function normalizeAssistantReply(raw: string): string {
  const parts = parseReply(raw);
  splitAnswerActions(parts);

  const steps = formatSteps(parts.steps);
  const answer = cleanAnswer(parts.answer, steps.length > 0);
  const places = cleanSectionLines(parts.places);
  const safety = cleanSectionLines(parts.safety);
  const finalSteps = steps.length > 0 ? steps : buildFallbackSteps(answer);
  const finalSafety = safety.length > 0 ? safety : buildFallbackSafetyNote(answer);
  const outputSections = [`AI reply:\n${answer}`];

  if (finalSteps.length > 0) {
    outputSections.push(`Steps:\n${finalSteps.join('\n')}`);
  }

  if (places.length > 0) {
    outputSections.push(`Places to check:\n${places.join('\n')}`);
  }

  if (finalSafety.length > 0) {
    outputSections.push(`Safety note:\n${finalSafety.join('\n')}`);
  }

  return outputSections.join('\n\n').trim();
}
