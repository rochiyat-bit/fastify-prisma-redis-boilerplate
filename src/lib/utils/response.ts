export interface SuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function successResponse<T>(
  data: T,
  meta?: PaginationMeta,
  message?: string
): SuccessResponse<T> {
  return {
    success: true,
    data,
    ...(meta && { meta }),
    ...(message && { message }),
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export function parsePaginationParams(query: PaginationParams): {
  skip: number;
  take: number;
  page: number;
  limit: number;
} {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const skip = (page - 1) * limit;

  return { skip, take: limit, page, limit };
}

export function createPaginationMeta(
  total: number,
  page: number,
  limit: number
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
