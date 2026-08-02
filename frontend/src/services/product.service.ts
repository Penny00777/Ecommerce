import { api } from "@/lib/axios";
import { Product, PaginatedProductsResponse } from "@/types";

export const productService = {
  getProducts: async (filters: { category?: string; search?: string; page?: number } = {}) => {
    const params = new URLSearchParams();
    if (filters.category) params.append("category", filters.category);
    if (filters.search) params.append("search", filters.search);
    if (filters.page) params.append("page", filters.page.toString());

    const response = await api.get<PaginatedProductsResponse>(`/products?${params.toString()}`);
    return response.data;
  },

  getProductBySlug: async (slug: string) => {
    const response = await api.get<{ success: boolean; product: Product }>(`/products/${slug}`);
    return response.data.product;
  },

  createProduct: async (productData: Omit<Product, "id" | "rating" | "reviewsCount" | "inStock">) => {
    const response = await api.post<{ success: boolean; product: Product }>("/products", productData);
    return response.data.product;
  },

  updateProduct: async (id: string, productData: Partial<Product>) => {
    const response = await api.put<{ success: boolean; product: Product }>(`/products/${id}`, productData);
    return response.data.product;
  },

  deleteProduct: async (id: string) => {
    const response = await api.delete<{ success: boolean; message: string }>(`/products/${id}`);
    return response.data;
  },
};
