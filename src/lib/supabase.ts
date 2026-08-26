import { createLocalDataClient, type LocalTables } from './localDatabase';

const STORAGE_KEY = 'safelinked-portfolio-data-v1';

async function loadPortfolioData(): Promise<LocalTables> {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as LocalTables;
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }

  const response = await fetch(`${import.meta.env.BASE_URL}data/portfolio-data.json`);
  if (!response.ok) throw new Error('The bundled SafeLinked portfolio data could not be loaded.');
  return response.json() as Promise<LocalTables>;
}

function persistPortfolioData(tables: LocalTables): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
  } catch {
    // The site remains usable with in-memory edits if browser storage is full or disabled.
  }
}

export const supabase = createLocalDataClient(loadPortfolioData, {
  onChange: persistPortfolioData,
});
