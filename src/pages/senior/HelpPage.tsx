import Card from '../../components/ui/Card';
import { glossaryTerms } from '../../data/helpContent';

export default function HelpPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Help & Tutorials</h1>
        <p className="mt-1 text-sm leading-6 text-gray-500">
          Read key SafeLinked information and simple glossary terms.
        </p>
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
    </div>
  );
}
