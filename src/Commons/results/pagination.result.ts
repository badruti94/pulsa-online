export class PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export class PaginationResult<T> {
  items: T[];
  meta: PaginationMeta;
}
