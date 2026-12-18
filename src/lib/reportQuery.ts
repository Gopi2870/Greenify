import type { ReportStatus } from "@/services/reports";

export interface ReportFilterOptions {
  status?: ReportStatus | "all";
  category?: string | "all";
  search?: string;
  sortBy?: "newest" | "oldest";
  page?: number;
  pageSize?: number;
}

export interface QueryableReport {
  id: string;
  title: string;
  address: string;
  category: string;
  status: ReportStatus;
  created_at: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function queryReports<T extends QueryableReport>(
  reports: T[],
  options: ReportFilterOptions = {}
): PaginatedResult<T> {
  const {
    status = "all",
    category = "all",
    search = "",
    sortBy = "newest",
    page = 1,
    pageSize = 10,
  } = options;

  const q = search.trim().toLowerCase();

  const filtered = reports.filter((r) => {
    if (status !== "all" && r.status !== status) return false;
    if (category !== "all" && r.category !== category) return false;
    if (q && !r.title.toLowerCase().includes(q) && !r.address.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const tA = new Date(a.created_at).getTime();
    const tB = new Date(b.created_at).getTime();
    return sortBy === "newest" ? tB - tA : tA - tB;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}
