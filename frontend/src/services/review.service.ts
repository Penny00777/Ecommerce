import { api } from "@/lib/axios";
import { Review } from "@/types";

export const reviewService = {
  getProductReviews: async (productId: string) => {
    const response = await api.get<{ success: boolean; reviews: Review[] }>(`/reviews/product/${productId}`);
    return response.data.reviews;
  },

  addReview: async (productId: string, rating: number, comment: string) => {
    const response = await api.post<{ success: boolean; message: string; review: Review }>(`/reviews/product/${productId}`, { rating, comment });
    return response.data;
  },

  deleteReview: async (id: string) => {
    const response = await api.delete<{ success: boolean; message: string }>(`/reviews/${id}`);
    return response.data;
  },
};
