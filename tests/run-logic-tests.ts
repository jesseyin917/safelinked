import assert from 'node:assert/strict';
import { normalizeAssistantReply } from '../src/lib/assistantReplyFormat';
import { buildAssistantGuidanceReply } from '../src/lib/assistantGuidance';
import { buildClothingAdvice } from '../src/lib/clothingAdvice';
import { buildGoogleMapsDirectionsUrl } from '../src/lib/googleMapsDirections';
import { findHelpKnowledgeMatches } from '../src/lib/helpKnowledge';
import { createLocalDataClient } from '../src/lib/localDatabase';
import { buildEstimatedWalkingRoute } from '../src/lib/transport';
import type { WeatherData } from '../src/lib/weather';

type TestCase = {
  name: string;
  run: () => void | Promise<void>;
};

function weather(overrides: Partial<WeatherData>): WeatherData {
  return {
    temp: 20,
    code: 1,
    description: 'Clear',
    isDay: true,
    ...overrides,
  };
}

const tests: TestCase[] = [
  {
    name: 'offline data client reads, filters, orders, projects, and paginates local rows',
    run: async () => {
      const client = createLocalDataClient({
        service_locations: [
          { id: '3', service_name: 'Carlton Library', current_status: 'open' },
          { id: '1', service_name: 'Fitzroy Library', current_status: 'closed' },
          { id: '2', service_name: 'City Library', current_status: 'open' },
        ],
      });

      const result = await client
        .from('service_locations')
        .select('id, service_name')
        .eq('current_status', 'open')
        .order('service_name')
        .range(0, 0);

      assert.equal(result.error, null);
      assert.deepEqual(result.data, [{ id: '3', service_name: 'Carlton Library' }]);
    },
  },
  {
    name: 'offline data client keeps portfolio edits available for later queries',
    run: async () => {
      const client = createLocalDataClient({ service_tags: [] });

      const inserted = await client
        .from('service_tags')
        .insert({ tag_name: 'senior friendly' })
        .select('id, tag_name')
        .maybeSingle();

      assert.equal(inserted.error, null);
      assert.match(inserted.data?.id ?? '', /^[0-9a-f-]{36}$/);
      assert.equal(inserted.data?.tag_name, 'senior friendly');

      const reloaded = await client.from('service_tags').select('*');
      assert.equal(reloaded.data?.length, 1);
      assert.equal(reloaded.data?.[0]?.tag_name, 'senior friendly');
    },
  },
  {
    name: 'offline data client updates and deletes only matching rows',
    run: async () => {
      const client = createLocalDataClient({
        medications: [
          { id: 'morning', is_active: true },
          { id: 'evening', is_active: true },
        ],
      });

      await client.from('medications').update({ is_active: false }).eq('id', 'morning');
      await client.from('medications').delete().eq('id', 'evening');
      const result = await client.from('medications').select('*');

      assert.deepEqual(result.data, [{ id: 'morning', is_active: false }]);
    },
  },
  {
    name: 'offline walking directions return a useful local estimate without a cloud function',
    run: () => {
      const origin: [number, number] = [-37.8136, 144.9631];
      const destination: [number, number] = [-37.8183, 144.9671];
      const route = buildEstimatedWalkingRoute(origin, destination);

      assert.equal(route.provider, 'SafeLinked offline estimate');
      assert.deepEqual(route.path, [origin, destination]);
      assert.ok(route.distanceMeters > 500);
      assert.ok(route.durationSeconds > 300);
    },
  },
  {
    name: 'normalizes old Next step headings into ordered Steps',
    run: () => {
      const reply = normalizeAssistantReply([
        'Answer:',
        'Use the map to find nearby services.',
        '',
        'Next step:',
        'Tap "Map".',
        'Search "library".',
      ].join('\n'));

      assert.match(reply, /^AI reply:/);
      assert.match(reply, /\n\nSteps:\nStep 1: Tap "Map"\./);
      assert.match(reply, /Step 2: Search "library"\./);
      assert.doesNotMatch(reply, /Next step:/);
    },
  },
  {
    name: 'removes markdown symbols while preserving quoted button labels',
    run: () => {
      const reply = normalizeAssistantReply('**Tap "Map"** to search nearby services.');

      assert.doesNotMatch(reply, /\*/);
      assert.match(reply, /"Map"/);
    },
  },
  {
    name: 'drops truncated dangling endings',
    run: () => {
      const reply = normalizeAssistantReply([
        'Answer:',
        'You can find a cool place nearby.',
        '',
        'Steps:',
        'Step 1: Tap the',
        'Step 2: Open "Map".',
      ].join('\n'));

      assert.doesNotMatch(reply, /Tap the/);
      assert.match(reply, /Step 1: Open "Map"\./);
    },
  },
  {
    name: 'does not force generic steps into plain error messages',
    run: () => {
      const reply = normalizeAssistantReply('AI help is unavailable right now. Please try again in a moment.');

      assert.match(reply, /^AI reply:/);
      assert.doesNotMatch(reply, /Steps:/);
      assert.doesNotMatch(reply, /Read the answer above/);
    },
  },
  {
    name: 'keeps ordered steps for app guidance answers',
    run: () => {
      const reply = normalizeAssistantReply([
        'Answer:',
        'You can use the map in the app to find cool places nearby.',
        '',
        'Steps:',
        'Tap "Map".',
        'Search "Cooling center".',
        'Tap a place to check details.',
      ].join('\n'));

      assert.match(reply, /Steps:\nStep 1: Tap "Map"\./);
      assert.match(reply, /Step 2: Search "Cooling center"\./);
      assert.match(reply, /Step 3: Tap a place to check details\./);
    },
  },
  {
    name: 'drops standalone numeric lines from assistant steps',
    run: () => {
      const reply = normalizeAssistantReply([
        'Answer:',
        'To use the community map, follow these simple steps.',
        '',
        'Steps:',
        '1',
        'Tap "Map".',
        '2',
        'Use filters to narrow the results.',
      ].join('\n'));

      assert.doesNotMatch(reply, /Step 1: 1/);
      assert.doesNotMatch(reply, /Step 3: 2/);
      assert.match(reply, /Step 1: Tap "Map"\./);
      assert.match(reply, /Step 2: Use filters to narrow the results\./);
    },
  },
  {
    name: 'drops weak non-action step fragments',
    run: () => {
      const reply = normalizeAssistantReply([
        'Answer:',
        'You can find help guides in SafeLinked.',
        '',
        'Steps:',
        'Step 1: to find guides:',
        'Step 2: Tap "Help".',
      ].join('\n'));

      assert.doesNotMatch(reply, /to find guides/);
      assert.match(reply, /Step 1: Tap "Help"\./);
    },
  },
  {
    name: 'returns navigation-first guidance for help guides on the help page',
    run: () => {
      const rawReply = buildAssistantGuidanceReply('Where do I find help guides?', '/senior/help');
      assert.equal(typeof rawReply, 'string');

      const reply = normalizeAssistantReply(rawReply);
      assert.match(reply, /"Home"/);
      assert.match(reply, /"How to Use"/);
      assert.match(reply, /"Help"/);
      assert.match(reply, /"Step-by-Step Guides"/);
      assert.doesNotMatch(reply, /You are on the Help page right now/);
    },
  },
  {
    name: 'returns the same help guide path from the home page',
    run: () => {
      const rawReply = buildAssistantGuidanceReply('Where do I find help guides?', '/senior');
      assert.equal(typeof rawReply, 'string');

      const reply = normalizeAssistantReply(rawReply);
      assert.match(reply, /"How to Use"/);
      assert.match(reply, /"Help"/);
      assert.match(reply, /"Step-by-Step Guides"/);
    },
  },
  {
    name: 'returns map guidance for community map questions',
    run: () => {
      const rawReply = buildAssistantGuidanceReply('How do I use the community map?', '/senior/help');
      assert.equal(typeof rawReply, 'string');

      const reply = normalizeAssistantReply(rawReply);
      assert.match(reply, /"Map"/);
      assert.match(reply, /"Nearby Services"/);
      assert.match(reply, /transport options/i);
    },
  },
  {
    name: 'returns air-conditioned indoor guidance for cool place questions',
    run: () => {
      const rawReply = buildAssistantGuidanceReply('how can i find air conditioned place', '/senior');
      assert.equal(typeof rawReply, 'string');

      const reply = normalizeAssistantReply(rawReply);
      assert.match(reply, /"Air-conditioned indoor"/);
      assert.match(reply, /"Directions"/);
      assert.match(reply, /Safety note:/);
    },
  },
  {
    name: 'returns Google Maps transport guidance',
    run: () => {
      const rawReply = buildAssistantGuidanceReply('How do I open Google Maps directions?', '/senior/map');
      assert.equal(typeof rawReply, 'string');

      const reply = normalizeAssistantReply(rawReply);
      assert.match(reply, /"Transport options"/);
      assert.match(reply, /"Open in Google Maps"/);
      assert.doesNotMatch(reply, /travelmode/);
    },
  },
  {
    name: 'returns exercise video guidance before calling AI',
    run: () => {
      const rawReply = buildAssistantGuidanceReply('how to find the exercise page and shown video', '/senior');
      assert.equal(typeof rawReply, 'string');

      const reply = normalizeAssistantReply(rawReply);
      assert.match(reply, /"Exercise"/);
      assert.match(reply, /"Safety First"/);
      assert.match(reply, /"Chair Exercises"/);
      assert.match(reply, /Step 1:/);
      assert.match(reply, /Step 2:/);
      assert.match(reply, /Step 3:/);
      assert.match(reply, /Safety note:/);
    },
  },
  {
    name: 'replaces malformed exercise answer with complete exercise steps',
    run: () => {
      const reply = normalizeAssistantReply([
        'Answer:',
        'To find the exercise page and videos, please follow these steps.',
        '1',
      ].join('\n'));

      assert.doesNotMatch(reply, /^1$/m);
      assert.match(reply, /"Exercise"/);
      assert.match(reply, /"Safety First"/);
      assert.match(reply, /"Chair Exercises"/);
      assert.match(reply, /Step 1:/);
      assert.match(reply, /Step 2:/);
      assert.match(reply, /Step 3:/);
    },
  },
  {
    name: 'prioritizes exercise documentation for exercise video questions',
    run: () => {
      const matches = findHelpKnowledgeMatches('how to find the exercise page and shown video');

      assert.match(matches[0]?.title ?? '', /Exercise|Use Exercise Resources/i);
      assert.match(`${matches[0]?.title ?? ''} ${matches[0]?.content ?? ''}`, /Exercise|videos/i);
    },
  },
  {
    name: 'finds SafeLinked free-use help documentation',
    run: () => {
      const matches = findHelpKnowledgeMatches('Is SafeLinked free to use?');
      const text = matches.map(match => `${match.title} ${match.content}`).join(' ');

      assert.match(text, /free platform/i);
      assert.match(text, /older adults/i);
    },
  },
  {
    name: 'finds glossary help for capacity available',
    run: () => {
      const matches = findHelpKnowledgeMatches('What does capacity available mean?');
      const text = matches.map(match => `${match.title} ${match.content}`).join(' ');

      assert.match(text, /Capacity available/i);
      assert.match(text, /space for more visitors/i);
    },
  },
  {
    name: 'suggests a warm outer layer at 12 degrees',
    run: () => {
      const advice = buildClothingAdvice(weather({ temp: 12, code: 2, description: 'Partly cloudy' }));
      const text = [advice.headline, advice.summary, ...advice.items].join(' ').toLowerCase();

      assert.equal(advice.level, 'cold');
      assert.match(text, /warm/);
      assert.match(text, /jacket|fleece/);
      assert.match(text, /long/);
    },
  },
  {
    name: 'adds rain protection and non-slip shoes for rainy weather',
    run: () => {
      const advice = buildClothingAdvice(weather({ temp: 18, code: 61, description: 'Rain' }));
      const text = [...advice.items, ...advice.protection, ...advice.tips].join(' ').toLowerCase();

      assert.match(text, /umbrella|waterproof/);
      assert.match(text, /non-slip/);
      assert.match(text, /wet|slippery/);
    },
  },
  {
    name: 'adds loose clothing and sun protection for hot weather',
    run: () => {
      const advice = buildClothingAdvice(weather({ temp: 31, code: 0, description: 'Clear' }));
      const text = [advice.headline, advice.summary, ...advice.items, ...advice.protection, ...advice.tips].join(' ').toLowerCase();

      assert.equal(advice.level, 'hot');
      assert.match(text, /loose/);
      assert.match(text, /hat/);
      assert.match(text, /sunscreen/);
      assert.match(text, /heat|hot|avoid long outdoor/);
    },
  },
  {
    name: 'builds a Google Maps directions URL with destination only',
    run: () => {
      const url = new URL(buildGoogleMapsDirectionsUrl({
        destination: [-37.8136, 144.9631],
      }));

      assert.equal(url.origin, 'https://www.google.com');
      assert.equal(url.pathname, '/maps/dir/');
      assert.equal(url.searchParams.get('api'), '1');
      assert.equal(url.searchParams.get('destination'), '-37.8136,144.9631');
      assert.equal(url.searchParams.has('origin'), false);
    },
  },
  {
    name: 'builds a Google Maps directions URL with origin and destination',
    run: () => {
      const url = new URL(buildGoogleMapsDirectionsUrl({
        origin: [-37.9, 145.1],
        destination: [-37.8136, 144.9631],
      }));

      assert.equal(url.searchParams.get('origin'), '-37.9,145.1');
      assert.equal(url.searchParams.get('destination'), '-37.8136,144.9631');
    },
  },
  {
    name: 'does not force a Google Maps travel mode',
    run: () => {
      const url = new URL(buildGoogleMapsDirectionsUrl({
        origin: [-37.9, 145.1],
        destination: [-37.8136, 144.9631],
      }));

      assert.equal(url.searchParams.has('travelmode'), false);
    },
  },
];

let failures = 0;

for (const test of tests) {
  try {
    await test.run();
    console.log(`PASS ${test.name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${test.name}`);
    console.error(error);
  }
}

if (failures > 0) {
  process.exitCode = 1;
}
