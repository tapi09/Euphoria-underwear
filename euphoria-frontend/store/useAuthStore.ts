import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User } from "@/types";
import { useCartStore } from "./useCartStore";

interface AuthStore {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  isReady: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },

      setAuth: (user, token) => {
        set({ user, token });
        if (typeof window !== "undefined") {
          // Mantener copia directa para el interceptor de axios
          sessionStorage.setItem("token", token);
          sessionStorage.setItem("userRole", user.role);
          // Notificar al cart store del login
          useCartStore.getState().setUserId(user.id);
        }
      },

      logout: () => {
        // Limpiar carrito ANTES de limpiar auth
        useCartStore.getState().clearCart();
        useCartStore.getState().setUserId(null);

        set({ user: null, token: null });

        if (typeof window !== "undefined") {
          // Limpiar sessionStorage completamente
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("userRole");
          // Limpiar los stores persistidos para que el próximo usuario empiece limpio
          sessionStorage.removeItem("auth-storage");
          sessionStorage.removeItem("cart-storage");
        }
      },

      isAuthenticated: () => {
        const { token } = get();
        return !!token;
      },

      isAdmin: () => {
        const { user, _hasHydrated } = get();
        if (!_hasHydrated) return false;
        return user?.role === "ADMIN";
      },

      isReady: () => {
        return get()._hasHydrated;
      },
    }),
    {
      name: "auth-storage",
      // ✅ sessionStorage: se borra al cerrar el tab/navegador,
      // evita que la sesión persista entre reinicios del backend
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? sessionStorage : localStorage,
      ),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        // Después de hidratar el auth, actualizar el cart con el userId
        if (state?.user?.id) {
          setTimeout(() => {
            useCartStore.getState().setUserId(state.user!.id);
          }, 100);
        }
      },
    },
  ),
);
