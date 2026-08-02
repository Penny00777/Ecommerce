import { api } from "@/lib/axios";
import { CartItem } from "@/types";

export const cartService = {
  getCart: async () => {
    const response = await api.get<{ success: boolean; items: CartItem[] }>("/cart");
    return response.data.items;
  },

  addToCart: async (productId: string, quantity: number = 1) => {
    const response = await api.post<{ success: boolean; message: string }>("/cart", { productId, quantity });
    return response.data;
  },

  updateCartItem: async (productId: string, quantity: number) => {
    const response = await api.put<{ success: boolean; message: string }>(`/cart/${productId}`, { quantity });
    return response.data;
  },

  removeCartItem: async (productId: string) => {
    const response = await api.delete<{ success: boolean; message: string }>(`/cart/${productId}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete<{ success: boolean; message: string }>("/cart");
    return response.data;
  },
};
