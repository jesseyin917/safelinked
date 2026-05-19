import { useMemo, useState, type ElementType } from 'react';
import {
  BookOpen,
  ChevronDown,
  HelpCircle,
  Info,
  ListChecks,
  Map,
  MessageCircleQuestion,
  Search,
  ShieldCheck,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import {
  glossaryTerms,
  helpClosingLine,
  helpFaqGroups,
  helpGuides,
  helpSections,
  type HelpSection,
} from '../../data/helpContent';

const sectionIcons: Record<string, ElementType> = {
  about: Info,
  home: BookOpen,
  map: Map,
  'air-conditioned-indoor': ShieldCheck,
  exercise: ListChecks,
  'help-navigation': MessageCircleQuestion,
  'privacy-safety': ShieldCheck,
  'contact-support': HelpCircle,
};

function SectionPanel({
  section,
  isOpen,
  onToggle,
}: {
  section: HelpSection;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const Icon = sectionIcons[section.id] ?? HelpCircle;

  return (
    <Card padding="sm">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 p-2 text-left"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-gray-900">{section.title}</h3>
          <p className="mt-1 text-sm leading-5 text-gray-500">{section.summary}</p>
        </div>
        <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="mt-4 space-y-5 border-t border-gray-100 px-2 pt-4">
          {section.entries.map(entry => (
            <article key={entry.title}>
              <h4 className="text-sm font-semibold text-gray-900">{entry.title}</h4>
              <p className="mt-2 text-sm leading-6 text-gray-600">{entry.body}</p>
              {entry.bullets && (
                <ul className="mt-3 space-y-2">
                  {entry.bullets.map(item => (
                    <li key={item} className="flex gap-2 text-sm leading-6 text-gray-600">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function HelpPage() {
  const [query, setQuery] = useState('');
  const [openGuide, setOpenGuide] = useState<string | null>(helpGuides[0]?.id ?? null);
  const [openSection, setOpenSection] = useState<string | null>('about');
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleSections = useMemo(() => {
    if (!normalizedQuery) return helpSections;

    return helpSections.filter(section => {
      const searchable = [
        section.title,
        section.summary,
        ...section.entries.flatMap(entry => [entry.title, entry.body, ...(entry.bullets ?? [])]),
      ].join(' ').toLowerCase();

      return searchable.includes(normalizedQuery);
    });
  }, [normalizedQuery]);
  const visibleFaqGroups = useMemo(() => {
    if (!normalizedQuery) return helpFaqGroups;

    return helpFaqGroups
      .map(group => ({
        ...group,
        faqs: group.faqs.filter(faq =>
          `${group.title} ${faq.question} ${faq.answer}`.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter(group => group.faqs.length > 0);
  }, [normalizedQuery]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Help & Tutorials</h1>
          <p className="mt-1 text-sm leading-6 text-gray-500">
            Learn how to use SafeLinked with clear guides, common questions, and simple explanations.
          </p>
        </div>

        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <span className="sr-only">Search help</span>
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search help topics..."
            className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-base text-gray-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />
        </label>
      </div>

      <Card className="border-teal-100 bg-teal-50/50">
        <div className="grid gap-4 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">SafeLinked help documentation</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              SafeLinked is a free web-based platform that helps older adults in Melbourne find support,
              check weather safety, stay active, and get step-by-step help before going out.
            </p>
          </div>
          <div className="rounded-2xl border border-white bg-white p-4 text-sm leading-6 text-gray-600 shadow-sm">
            Tap the green "Ask for help" button at the bottom right of any page if you want the AI assistant
            to guide you one step at a time.
          </div>
        </div>
      </Card>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Step-by-Step Guides</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {helpGuides.map(guide => {
            const isOpen = openGuide === guide.id;

            return (
              <Card key={guide.id} padding="sm">
                <button
                  type="button"
                  onClick={() => setOpenGuide(isOpen ? null : guide.id)}
                  className="flex w-full items-center gap-4 p-2 text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <ListChecks className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">{guide.title}</h3>
                    <p className="mt-1 text-sm leading-5 text-gray-500">{guide.summary}</p>
                  </div>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                  <ol className="mt-4 space-y-3 border-t border-gray-100 px-2 pt-4">
                    {guide.steps.map((step, index) => (
                      <li key={step} className="flex gap-3 text-sm leading-6 text-gray-600">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-700">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Knowledge Base</h2>
        {visibleSections.length > 0 ? (
          <div className="space-y-3">
            {visibleSections.map(section => (
              <SectionPanel
                key={section.id}
                section={section}
                isOpen={openSection === section.id}
                onToggle={() => setOpenSection(openSection === section.id ? null : section.id)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-gray-600">No help topics matched your search. Try a simpler word like "map", "weather", or "exercise".</p>
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Common Questions and Answers</h2>
        {visibleFaqGroups.length > 0 ? (
          <div className="space-y-4">
            {visibleFaqGroups.map(group => (
              <Card key={group.title}>
                <h3 className="font-semibold text-gray-900">{group.title}</h3>
                <div className="mt-4 space-y-3">
                  {group.faqs.map(faq => {
                    const faqKey = `${group.title}-${faq.question}`;
                    const isOpen = openFaq === faqKey;

                    return (
                      <div key={faq.question} className="rounded-2xl border border-gray-100">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : faqKey)}
                          className="flex w-full items-center justify-between gap-4 p-4 text-left"
                        >
                          <span className="font-medium text-gray-900">{faq.question}</span>
                          <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <p className="border-t border-gray-100 px-4 py-3 text-sm leading-6 text-gray-600">{faq.answer}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-gray-600">No questions matched your search.</p>
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Glossary of Terms</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {glossaryTerms.map(item => (
            <Card key={item.term} padding="sm">
              <h3 className="font-semibold text-gray-900">{item.term}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">{item.definition}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="border-teal-100 bg-teal-50/50">
        <p className="text-center text-sm font-semibold text-teal-800">{helpClosingLine}</p>
      </Card>
    </div>
  );
}
