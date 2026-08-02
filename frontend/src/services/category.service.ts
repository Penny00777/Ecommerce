import { api } from "@/lib/axios";
import { Category } from "@/types";

export const categoryService = {
  getCategories: async () => {
    const response = await api.get<{ success: boolean; categories: Category[] }>("/categories");
    return response.data.categories;
  },

  createCategory: async (categoryData: { name: string; slug: string }) => {
    const response = await api.post<{ success: boolean; category: Category }>("/categories", categoryData);
    return response.data.category;
  },

  updateCategory: async (id: string, categoryData: Partial<Category>) => {
    const response = await api.put<{ success: boolean; category: Category }>(`/categories/${id}`, categoryData);
    return response.data.category;
  },

  deleteCategory: async (id: string) => {
    const response = await api.delete<{ success: boolean; message: string }>(`/categories/${id}`);
    return response.data;
  },
};
