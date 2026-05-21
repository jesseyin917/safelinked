import { glossaryTerms, helpFaqGroups, helpGuides, helpSections } from '../data/helpContent';
import { normalizeSearchText } from './serviceSearch';

export interface HelpKnowledgeMatch {
  title: string;
  content: string;
}

interface HelpKnowledgeEntry extends HelpKnowledgeMatch {
  keywords: string[];
}

const HELP_SEARCH_STOP_WORDS = new Set([
  'and',
  'are',
  'can',
  'find',
  'for',
  'how',
  'page',
  'see',
  'show',
  'shown',
  'the',
  'to',
  'use',
  'where',
]);

function makeText(...parts: Array<string | string[] | undefined>): string {
  return parts
    .flatMap(part => Array.isArray(part) ? part : part ? [part] : [])
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const HELP_KNOWLEDGE_ENTRIES: HelpKnowledgeEntry[] = [
  ...helpGuides.map(guide => ({
    title: guide.title,
    content: makeText(guide.summary, guide.steps),
    keywords: [guide.title, guide.summary, ...guide.steps],
  })),
  ...helpSections.flatMap(section =>
    section.entries.map(entry => ({
      title: `${section.title}: ${entry.title}`,
      content: makeText(section.summary, entry.body, entry.bullets),
      keywords: [section.title, section.summary, entry.title, entry.body, ...(entry.bullets ?? [])],
    })),
  ),
  ...helpFaqGroups.flatMap(group =>
    group.faqs.map(faq => ({
      title: `${group.title}: ${faq.question}`,
      content: faq.answer,
      keywords: [group.title, faq.question, faq.answer],
    })),
  ),
  ...glossaryTerms.map(term => ({
    title: `Glossary: ${term.term}`,
    content: term.definition,
    keywords: [term.term, term.definition],
  })),
];

function scoreEntry(question: string, entry: HelpKnowledgeEntry): number {
  const normalizedTitle = normalizeSearchText(entry.title);
  const normalizedKeywords = normalizeSearchText(entry.keywords.join(' '));
  const terms = question
    .split(' ')
    .filter(term => term.length >= 3 && !HELP_SEARCH_STOP_WORDS.has(term));

  let score = 0;

  for (const term of terms) {
    if (normalizedTitle.includes(term)) score += 4;
    if (normalizedKeywords.includes(term)) score += 1;
  }

  const isExerciseVideoQuestion = /\b(exercise|exercises|workout|workouts)\b/.test(question)
    && /\b(video|videos|resource|resources|watch|play)\b/.test(question);
  const isExerciseVideoEntry = /\b(exercise|exercises|workout|workouts)\b/.test(`${normalizedTitle} ${normalizedKeywords}`)
    && /\b(video|videos|resource|resources|youtube)\b/.test(normalizedKeywords);

  if (isExerciseVideoQuestion && isExerciseVideoEntry) score += 20;

  if (normalizedTitle && question.includes(normalizedTitle)) score += 10;

  return score;
}

export function findHelpKnowledgeMatches(question: string, limit = 5): HelpKnowledgeMatch[] {
  const normalizedQuestion = normalizeSearchText(question);
  if (!normalizedQuestion) return [];

  return HELP_KNOWLEDGE_ENTRIES
    .map(entry => ({
      entry,
      score: scoreEntry(normalizedQuestion, entry),
    }))
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map(({ entry }) => ({
      title: entry.title,
      content: entry.content,
    }));
}
