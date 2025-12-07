export interface PaginationParams {
    page: number;
    limit: number;
}

export interface SortParams {
    field: string;
    direction: 'asc' | 'desc';
}

export type Status = 'active' | 'inactive' | 'pending' | 'approved' | 'rejected';
