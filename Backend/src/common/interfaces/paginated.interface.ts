// Standard pagination envelope (Phase 8 response standards).
export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  hasMore: boolean;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}
