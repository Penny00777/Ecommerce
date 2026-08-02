import { api } from "@/lib/axios";
import { Order, Address } from "@/types";

export const orderService = {
  createOrder: async (payload: {
    shippingAddress: Omit<Address, "id">;
    paymentMethod: "ESEWA" | "COD";
  }) => {
    const response = await api.post<{ success: boolean; message: string; order: Order }>("/orders", payload);
    return response.data;
  },

  getOrders: async () => {
    const response = await api.get<{ success: boolean; orders: Order[] }>("/orders");
    return response.data.orders;
  },

  getOrderById: async (id: string) => {
    const response = await api.get<{ success: boolean; order: Order }>(`/orders/${id}`);
    return response.data.order;
  },

  cancelOrder: async (id: string) => {
    const response = await api.put<{ success: boolean; message: string; order: Order }>(`/orders/${id}/cancel`);
    return response.data;
  },
};
