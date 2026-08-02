import { Category, PaginatedProductsResponse } from "@/types";

let resolvedApiUrl: string | null = null;

async function getApiUrl(): Promise<string> {
  if (resolvedApiUrl) return resolvedApiUrl;

  if (process.env.INTERNAL_API_URL) {
    resolvedApiUrl = process.env.INTERNAL_API_URL;
    return resolvedApiUrl;
  }

  const candidates = [
    process.env.NEXT_PUBLIC_API_URL,
    "http://localhost:5000/api",
    "http://host.docker.internal:5000/api",
  ].filter(Boolean) as string[];

  for (const url of candidates) {
    try {
      const res = await fetch(`${url}/categories`, {
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) {
        resolvedApiUrl = url;
        console.log(`[Server-Fetch] Resolved API URL to: ${url}`);
        return url;
      }
    } catch {
      // ignore
    }
  }

  resolvedApiUrl = "http://localhost:5000/api";
  return resolvedApiUrl;
}

const emptyProducts = {
  products: [],
  pagination: { page: 1, limit: 9, totalCount: 0, totalPages: 0 },
};

export async function getProducts(
  filters: { category?: string; search?: string; page?: number; limit?: number } = {}
) {
  const API_URL = await getApiUrl();
  const params = new URLSearchParams();
  if (filters.category) params.append("category", filters.category);
  if (filters.search) params.append("search", filters.search);
  if (filters.page) params.append("page", filters.page.toString());
  if (filters.limit) params.append("limit", filters.limit.toString());

  try {
    const res = await fetch(`${API_URL}/products?${params.toString()}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) return emptyProducts;

    const data = (await res.json()) as PaginatedProductsResponse;
    return data;
  } catch {
    return emptyProducts;
  }
}

export async function getCategories(): Promise<Category[]> {
  const API_URL = await getApiUrl();
  try {
    const res = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 },
    });

    if (!res.ok) return [];

    const data = (await res.json()) as { success: boolean; categories: Category[] };
    return data.categories;
  } catch {
    return [];
  }
}

