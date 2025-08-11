"use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   FONDO,
//   ORANGE,
//   FONDO_COMPONENTES,
//   COLOR_INPUT_BG,
// } from "../styles/colors";
// import { useAuthStore } from "../stores/authStore";
// import Spinner from "../components/feedback/Spinner";
// import { Eye, EyeClosed } from "lucide-react";

export default function Home() {
  // const router = useRouter();
  // const { isAuthenticated, loginAsync } = useAuthStore();

  // const [email, setEmail] = useState("");
  // const [password, setPassword] = useState("");
  // const [showPassword, setShowPassword] = useState(false);
  // const [error, setError] = useState<string | null>(null);
  // const [loading, setLoading] = useState(false);

  // useEffect(() => {
  //   if (isAuthenticated && !loading) {
  //     router.push("/dashboard");
  //   }
  // }, [isAuthenticated, loading]);

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setError(null);
  //   setLoading(true);

  //   try {
  //     await loginAsync(email, password);
  //   } catch (err: any) {
  //     setError(err.message || "Ocurrió un error inesperado.");
  //     setLoading(false); // <- importantísimo
  //   }
  // };

  return (
    <>
      {/* {loading && <Spinner />} */}
      <h1>Hola</h1>
      {/* <div
        className="flex items-center justify-center min-h-screen font-lato"
        style={{ backgroundColor: FONDO }}
      >
        <div
          className="flex shadow-soft-lg rounded-[24px] overflow-hidden"
          style={{ backgroundColor: FONDO_COMPONENTES }}
        >
          <div className="hidden md:block w-80 h-full relative">
            <img
              src="https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?q=80&w=685&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              alt="Imagen Representativa"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-8 w-96 flex flex-col justify-center">
            <h2 className="text-2xl font-semibold text-gray-900 text-center mb-8">
              Bienvenido
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-base font-medium text-gray-600 mb-2">
                  Usuario
                </label>
                <input
                  type="text"
                  placeholder="nombre@lacava.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full px-4 border rounded-[25px] text-sm text-gray-900 box-border"
                  style={{
                    borderColor: ORANGE,
                    backgroundColor: COLOR_INPUT_BG,
                  }}
                  required
                />
              </div>

              <div>
                <label className="block text-base font-medium text-gray-600 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 w-full px-4 pr-10 border rounded-[25px] text-sm text-gray-900 box-border"
                    style={{
                      borderColor: ORANGE,
                      backgroundColor: COLOR_INPUT_BG,
                    }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800 focus:outline-none"
                  >
                    {showPassword ? <Eye size={20} /> : <EyeClosed size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 mt-2 rounded-[25px] font-medium text-sm shadow-soft-md hover:shadow-soft-md-h transition-shadow flex items-center justify-center disabled:opacity-50"
                style={{
                  backgroundColor: ORANGE,
                  color: "#ffffff",
                }}
              >
                Ingresar
              </button>

              {error && (
                <p className="text-sm text-red-500 text-center mt-2">{error}</p>
              )}
            </form>
          </div>
        </div>
      </div> */}
    </>
  );
}
