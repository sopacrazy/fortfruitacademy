import React, { useState } from "react";
import { Lock, User, ArrowRight, AlertCircle } from "lucide-react";
import { useConfig } from "../contexts/ConfigContext";
import { IconMapper } from "./IconMapper"; // CORRIGIDO

interface LoginProps {
  onLogin: (user: string, pass: string) => Promise<void>;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const { config } = useConfig();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await onLogin(username, password);
    } catch (err) {
      setError("Usuário ou senha incorretos. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ backgroundColor: config.primary_color }}
        ></div>
        <div
          className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ backgroundColor: config.secondary_color }}
        ></div>
      </div>

      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative z-10 border border-gray-100">
        <div className="p-8 md:p-10">
          <div className="text-center mb-10">
            <div
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 shadow-sm ring-2 text-white"
              style={
                {
                  backgroundColor: config.primary_color,
                  borderColor: config.primary_color,
                  "--tw-ring-color": config.primary_color,
                } as any
              }
            >
              <IconMapper
                name={config.logo_icon}
                className="text-white"
                size={32}
              />
            </div>

            <h1 className="text-2xl font-bold text-gray-800">
              {config.company_name}{" "}
              <span style={{ color: config.primary_color }}>
                {config.portal_name}
              </span>
            </h1>

            <p className="text-gray-500 text-sm mt-2">
              {config.welcome_subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start gap-3 animate-fade-in">
                <AlertCircle
                  size={20}
                  className="text-red-500 shrink-0 mt-0.5"
                />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">
                Usuário
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User
                    size={20}
                    className="text-gray-400 group-focus-within:text-gray-600 transition-colors"
                  />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none transition-all text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2"
                  style={{ "--tw-ring-color": config.primary_color } as any}
                  placeholder="Seu ID corporativo"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">
                Senha
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock
                    size={20}
                    className="text-gray-400 group-focus-within:text-gray-600 transition-colors"
                  />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none transition-all text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-2"
                  style={{ "--tw-ring-color": config.primary_color } as any}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              style={{ backgroundColor: config.primary_color }}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Acessar Portal <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <a
              href="#"
              className="text-sm text-gray-400 hover:opacity-80 transition-colors"
            >
              Esqueceu sua senha?
            </a>
          </div>
        </div>

        <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} {config.company_name}. Acesso
            Restrito.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
