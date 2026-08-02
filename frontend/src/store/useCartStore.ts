import { create } from "zustand";

interface CartState {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>((set) => ({
  isOpen: false,
  setOpen: (open) => set({ isOpen: open }),
}));
