import { api } from "@/lib/axios";
import { User, Address } from "@/types";

export const userService = {
  getProfile: async () => {
    const response = await api.get<{ success: boolean; user: User }>("/users/profile");
    return response.data.user;
  },

  updateProfile: async (profileData: { firstName?: string; lastName?: string; phone?: string | null }) => {
    const response = await api.put<{ success: boolean; message: string; user: User }>("/users/profile", profileData);
    return response.data.user;
  },

  changePassword: async (passwordData: { oldPassword: string; newPassword: string }) => {
    const response = await api.put<{ success: boolean; message: string }>("/users/change-password", passwordData);
    return response.data;
  },

  getAddresses: async () => {
    const response = await api.get<{ success: boolean; addresses: Address[] }>("/addresses");
    return response.data.addresses;
  },

  createAddress: async (addressData: Omit<Address, "id">) => {
    const response = await api.post<{ success: boolean; address: Address }>("/addresses", addressData);
    return response.data.address;
  },

  updateAddress: async (id: string, addressData: Partial<Address>) => {
    const response = await api.put<{ success: boolean; address: Address }>(`/addresses/${id}`, addressData);
    return response.data.address;
  },

  deleteAddress: async (id: string) => {
    const response = await api.delete<{ success: boolean; message: string }>(`/addresses/${id}`);
    return response.data;
  },
};
