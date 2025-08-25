import { create } from "zustand";
import { persist, createJSONStorage } from 'zustand/middleware';
import { jwtDecode } from "jwt-decode";
import { RUTA } from "@/helpers/rutas";
import toast from "react-hot-toast";

export interface JwtPayload {
  id: string;
  username: string;
  rol: string;
  establecimiento_id: string;
  iat: number;
  exp: number;
}
export type User = JwtPayload;

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  loginAsync: (username: string, password: string) => Promise<void>;
};

export const useAuthStore = create(
  persist<AuthState>(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      login: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      loginAsync: async (username, password) => {
        set({ loading: true });
        try {
          const res = await fetch(`${RUTA}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
          });
          const responseData = await res.json();

          if (!res.ok) {
            toast.error(responseData.message || "Error en el inicio de sesión.");
            throw new Error(responseData.message || "Error en login");
          }

          const token = responseData.data.access_token;
          const decodedUser = jwtDecode<JwtPayload>(token);
          const loggedInUser: User = decodedUser;

          set({
            user: loggedInUser,
            token,
            isAuthenticated: true,
          });
        } catch (error) {
          console.error("Login fallido:", error);
          set({ isAuthenticated: false });
        } finally {
          // ✅ Asegura que loading siempre se ponga en false al final
          set({ loading: false });
        }
      },
    }),
    {
      name: "auth-storage", 
      storage: createJSONStorage(() => localStorage), 
    }
  )
);








// // src/stores/authStore.ts
// import toast from "react-hot-toast";
// import { create } from "zustand";
// import Cookies from "js-cookie";
// import { jwtDecode } from "jwt-decode";
// import { RUTA } from "@/helpers/rutas";

// export interface JwtPayload {
//   id: string;
//   username: string;
//   rol_id: string;
//   establecimiento_id: string;
//   iat: number;
//   exp: number;
// }

// export type User = JwtPayload;

// type AuthState = {
//   user: User | null;
//   token: string | null;
//   loading: boolean;
//   isAuthenticated: boolean;
//   isAuthReady: boolean;
//   login: (user: User, token: string) => void;
//   logout: () => void;
//   loginAsync: (username: string, password: string) => Promise<void>;
//   initializeAuth: () => void;
// };

// export const useAuthStore = create<AuthState>((set, get) => {
//   return {
//     user: null,
//     token: null,
//     isAuthenticated: false,
//     loading: false,
//     isAuthReady: false,

//     login: (user, token) =>
//       set(() => ({
//         user,
//         token,
//         isAuthenticated: true,
//         isAuthReady: true,
//       })),

//     logout: () =>
//       set(() => {
//         Cookies.remove("token");
//         return {
//           user: null,
//           token: null,
//           isAuthenticated: false,
//           isAuthReady: true,
//         };
//       }),

//     loginAsync: async (username, password) => {
//       set({ loading: true, isAuthReady: false });
//       // console.log(username, password);
//       try {
//         const res = await fetch(`${RUTA}/auth/login`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ username, password }),
//         });
//         const responseData = await res.json();
//         if (!res.ok) {
//           toast.error(responseData.message || "Error en el inicio de sesión.");
//           throw new Error(responseData.message || "Error en login");
//         }

//         const token = responseData.data.access_token;
//         Cookies.set("token", token, { expires: 1 });
//         const decodedUser = jwtDecode<JwtPayload>(token);
//         const loggedInUser: User = decodedUser;

//         set({
//           user: loggedInUser,
//           token,
//           isAuthenticated: true,
//           loading: false,
//           isAuthReady: true,
//         });
//       } catch (error) {
//         console.error("Login fallido:", error);
//         set({ loading: false, isAuthenticated: false, isAuthReady: true });
//       }
//     },

//     initializeAuth: () => {
//       const storedToken = Cookies.get("token");
//       if (storedToken) {
//         try {
//           const decodedUser = jwtDecode<JwtPayload>(storedToken);
//           if (decodedUser.exp * 1000 < Date.now()) {
//             console.warn("Token expirado, se requiere re-autenticación.");
//             Cookies.remove("token");
//             set({
//               user: null,
//               token: null,
//               isAuthenticated: false,
//               isAuthReady: true,
//             });
//           } else {
//             set({
//               user: decodedUser,
//               token: storedToken,
//               isAuthenticated: true,
//               isAuthReady: true,
//             });
//           }
//         } catch (error) {
//           console.error("Error decodificando token o token inválido:", error);
//           Cookies.remove("token");
//           set({
//             user: null,
//             token: null,
//             isAuthenticated: false,
//             isAuthReady: true,
//           });
//         }
//       } else {
//         set({
//           user: null,
//           token: null,
//           isAuthenticated: false,
//           isAuthReady: true,
//         });
//       }
//     },
//   };
// });
