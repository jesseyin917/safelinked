/* eslint-disable @typescript-eslint/no-explicit-any */

export type LocalRow = Record<string, any>;
export type LocalTables = Record<string, LocalRow[]>;

export interface LocalQueryResult<T> {
  data: T | null;
  error: Error | null;
}

type TableSource = LocalTables | (() => Promise<LocalTables>);
type MutationKind = 'select' | 'insert' | 'update' | 'delete';
type Filter = { column: string; value: unknown };
type Sort = { column: string; ascending: boolean };
type Range = { from: number; to: number };

interface LocalDataClientOptions {
  onChange?: (tables: LocalTables) => void;
}

function copyTables(tables: LocalTables): LocalTables {
  return Object.fromEntries(
    Object.entries(tables).map(([name, rows]) => [name, rows.map(row => ({ ...row }))]),
  );
}

function makeId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, character => {
    const random = Math.floor(Math.random() * 16);
    const value = character === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

function projectRows(rows: LocalRow[], columns: string): LocalRow[] {
  if (columns.trim() === '*') return rows.map(row => ({ ...row }));

  const selected = columns.split(',').map(column => column.trim()).filter(Boolean);
  return rows.map(row => Object.fromEntries(selected.map(column => [column, row[column]])));
}

class LocalQueryBuilder implements PromiseLike<LocalQueryResult<any>> {
  private mutation: MutationKind = 'select';
  private columns = '*';
  private filters: Filter[] = [];
  private sort: Sort | null = null;
  private page: Range | null = null;
  private maximum: number | null = null;
  private values: LocalRow[] = [];

  constructor(
    private readonly client: LocalDataClient,
    private readonly tableName: string,
  ) {}

  select(columns = '*'): this {
    this.columns = columns;
    return this;
  }

  eq(column: string, value: unknown): this {
    this.filters.push({ column, value });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }): this {
    this.sort = { column, ascending: options?.ascending !== false };
    return this;
  }

  range(from: number, to: number): this {
    this.page = { from, to };
    return this;
  }

  limit(maximum: number): this {
    this.maximum = maximum;
    return this;
  }

  insert(values: LocalRow | LocalRow[]): this {
    this.mutation = 'insert';
    this.values = (Array.isArray(values) ? values : [values]).map(value => ({ ...value }));
    return this;
  }

  update(values: LocalRow): this {
    this.mutation = 'update';
    this.values = [{ ...values }];
    return this;
  }

  delete(): this {
    this.mutation = 'delete';
    return this;
  }

  async maybeSingle(): Promise<LocalQueryResult<any>> {
    const result = await this.execute();
    if (result.error) return { data: null, error: result.error };
    if (!result.data || result.data.length === 0) return { data: null, error: null };
    if (result.data.length > 1) return { data: null, error: new Error('Expected one row, found multiple rows.') };
    return { data: result.data[0], error: null };
  }

  then<TResult1 = LocalQueryResult<any>, TResult2 = never>(
    onfulfilled?: ((value: LocalQueryResult<any>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private matches(row: LocalRow): boolean {
    return this.filters.every(filter => row[filter.column] === filter.value);
  }

  private async execute(): Promise<LocalQueryResult<LocalRow[]>> {
    try {
      const table = await this.client.getTable(this.tableName);
      let affectedRows: LocalRow[];

      if (this.mutation === 'insert') {
        const now = new Date().toISOString();
        affectedRows = this.values.map(value => ({
          id: makeId(),
          created_at: now,
          updated_at: now,
          ...value,
        }));
        table.push(...affectedRows);
        this.client.persist();
      } else if (this.mutation === 'update') {
        affectedRows = [];
        table.forEach(row => {
          if (!this.matches(row)) return;
          Object.assign(row, this.values[0]);
          affectedRows.push(row);
        });
        this.client.persist();
      } else if (this.mutation === 'delete') {
        affectedRows = table.filter(row => this.matches(row));
        const retainedRows = table.filter(row => !this.matches(row));
        this.client.replaceTable(this.tableName, retainedRows);
        this.client.persist();
      } else {
        affectedRows = table.filter(row => this.matches(row));
      }

      let rows = affectedRows.map(row => ({ ...row }));

      if (this.sort) {
        const { column, ascending } = this.sort;
        rows.sort((left, right) => {
          const leftValue = left[column];
          const rightValue = right[column];
          if (leftValue === rightValue) return 0;
          if (leftValue == null) return ascending ? -1 : 1;
          if (rightValue == null) return ascending ? 1 : -1;
          const comparison = String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true });
          return ascending ? comparison : -comparison;
        });
      }

      if (this.page) rows = rows.slice(this.page.from, this.page.to + 1);
      if (this.maximum != null) rows = rows.slice(0, this.maximum);

      return { data: projectRows(rows, this.columns), error: null };
    } catch (error) {
      return { data: null, error: error instanceof Error ? error : new Error(String(error)) };
    }
  }
}

export class LocalDataClient {
  private tables: LocalTables | null = null;
  private readonly loading: Promise<LocalTables>;

  constructor(source: TableSource, private readonly options: LocalDataClientOptions = {}) {
    this.loading = typeof source === 'function'
      ? source().then(tables => copyTables(tables))
      : Promise.resolve(copyTables(source));
  }

  from(tableName: string): LocalQueryBuilder {
    return new LocalQueryBuilder(this, tableName);
  }

  async getTable(tableName: string): Promise<LocalRow[]> {
    if (!this.tables) this.tables = await this.loading;
    if (!this.tables[tableName]) this.tables[tableName] = [];
    return this.tables[tableName];
  }

  replaceTable(tableName: string, rows: LocalRow[]): void {
    if (!this.tables) return;
    this.tables[tableName] = rows;
  }

  persist(): void {
    if (this.tables) this.options.onChange?.(copyTables(this.tables));
  }
}

export function createLocalDataClient(
  source: TableSource,
  options?: LocalDataClientOptions,
): LocalDataClient {
  return new LocalDataClient(source, options);
}
