export interface FilterResult {
  sql: string;
  replacements?: Record<string, unknown>;
}

export type FilterHandlerFn = (value: unknown) => FilterResult | void | null;

export interface BuildListQueryOptions {
  baseSql: string;
  countSql: string;
  page?: number;
  limit?: number;
  sort?: string;
  sortMap?: Record<string, string>;
  search?: string;
  searchField?: string;
  searchMap?: Record<string, string>;
  filters?: Record<string, unknown>;
  filterHandlers?: Record<string, FilterHandlerFn>;
}

export interface BuildListQueryResult {
  itemsSql: string;
  finalCountSql: string;
  replacements: Record<string, unknown>;
  page: number;
  limit: number;
}

export function buildListQuery(
  options: BuildListQueryOptions,
): BuildListQueryResult {
  const {
    baseSql,
    countSql,
    page = 1,
    limit = 10,
    sort = 'created_at:desc',
    sortMap = {
      created_at: 'o.created_at',
    },
    search,
    searchField,
    searchMap = {},
    filters = {},
    filterHandlers = {},
  } = options;

  const where: string[] = [];
  const replacements: Record<string, unknown> = {};

  // searching
  if (search && searchField) {
    const expression = searchMap[searchField];
    if (expression) {
      where.push(`${expression} ILIKE :search`);
      replacements.search = `%${search}%`;
    }
  }

  // filtering
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;
    const handler = filterHandlers[key];
    if (!handler) continue;

    const out = handler(value);
    if (out?.sql) where.push(out.sql);
    if (out?.replacements) Object.assign(replacements, out.replacements);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  // Sorting
  let orderSql = '';
  if (sort) {
    const [fieldRaw, dirRaw] = String(sort).split(':');
    const expression = sortMap[fieldRaw];
    const dir = (dirRaw ?? 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    if (expression) orderSql = `ORDER BY ${expression} ${dir}`;
  }

  // Pagination
  const offset = (page - 1) * limit;

  replacements.limit = limit;
  replacements.offset = offset;

  const paginationSql = `LIMIT :limit OFFSET :offset`;

  const itemsSql = `
    ${baseSql}
    ${whereSql}
    ${orderSql}
    ${paginationSql}
  `;

  const finalCountSql = `
    ${countSql}
    ${whereSql}
  `;

  return {
    itemsSql,
    finalCountSql,
    replacements,
    page,
    limit,
  };
}
