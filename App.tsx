import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import ModulePlayer from "./components/ModulePlayer";
import AdminPanel from "./components/AdminPanel";
import Login from "./components/Login";
import SettingsPanel from "./components/SettingsPanel";

import { LearningModule, ModuleId } from "./types";
import { storageService } from "./services/storageService";
import { ConfigProvider, useConfig } from "./contexts/ConfigContext";
import { IconMapper } from "./components/IconMapper";

import { Settings, LogOut, Monitor } from "lucide-react";
import WelcomeVideoModal from "./components/WelcomeVideoModal";

// --- MAPA DE PATHS SVG PARA O FAVICON (Permanece igual) ---
const SVG_PATHS: Record<string, string> = {
  BookText:
    '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  Apple:
    '<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/>',
  Globe:
    '<circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  Zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  Box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22v-10"/>',
  Briefcase:
    '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  Layout:
    '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
  Default: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>',
};

const updateFavicon = (iconName: string, color: string) => {
  const svgPath = SVG_PATHS[iconName] || SVG_PATHS["Default"];
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${encodeURIComponent(
      color
    )}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      ${svgPath}
    </svg>
  `.trim();

  const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
  if (link) {
    link.href = `data:image/svg+xml,${svgIcon}`;
  } else {
    const newLink = document.createElement("link");
    newLink.rel = "icon";
    newLink.href = `data:image/svg+xml,${svgIcon}`;
    document.head.appendChild(newLink);
  }
};

const AppContent: React.FC = () => {
  const { config } = useConfig();

  useEffect(() => {
    if (config.company_name) {
      document.title = `${config.company_name} - ${config.portal_name}`;
      updateFavicon(config.logo_icon, config.primary_color);
    }
  }, [config]);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [currentModuleId, setCurrentModuleId] = useState<ModuleId | null>(null);

  const [view, setView] = useState<
    "dashboard" | "player" | "admin" | "settings"
  >("dashboard");

  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  // NOVO: Estado para controlar se o usuário atual já viu o vídeo
  const [userHasSeenVideo, setUserHasSeenVideo] = useState(false);

  const isAdmin = userRole === "admin";
  const [showWelcomeVideo, setShowWelcomeVideo] = useState(true);

  const handleModulesUpdated = (updatedModules: LearningModule[]) => {
    setModules(updatedModules);
  };

  // --- LOGIN ATUALIZADO ---
  const handleLogin = async (user: string, pass: string) => {
    try {
      // Fazendo fetch direto para pegar o campo has_seen_welcome
      const response = await fetch("http://localhost:3005/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass }),
      });

      const data = await response.json();

      if (data.success) {
        // Salva sessão básica no localStorage para persistência
        localStorage.setItem(
          "fort_fruit_session_v1",
          JSON.stringify({ user: data.user, role: data.role })
        );

        setIsAuthenticated(true);
        setCurrentUser(data.user);
        setUserRole(data.role);

        // Atualiza se o usuário já viu o vídeo (vem 0 ou 1 do banco)
        setUserHasSeenVideo(data.has_seen_welcome === 1);
        setShowWelcomeVideo(true);
      } else {
        throw new Error("Credenciais inválidas");
      }
    } catch (error) {
      throw new Error("Erro ao conectar com o servidor");
    }
  };

  const handleLogout = () => {
    storageService.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setUserRole(null);
    setView("dashboard");
    setCurrentModuleId(null);
    setUserHasSeenVideo(false); // Reseta o estado
  };

  // --- NOVA LÓGICA DE FECHAR VÍDEO ---
  const handleCloseVideo = async () => {
    setShowWelcomeVideo(false);

    // Se a configuração for "APENAS UMA VEZ" (0) e o usuário AINDA NÃO VIU
    if (
      Number(config.always_show_welcome) === 0 &&
      !userHasSeenVideo &&
      currentUser
    ) {
      try {
        // Avisa o banco que viu
        await fetch("http://localhost:3005/users/ack-welcome", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: currentUser }),
        });
        // Atualiza localmente para não aparecer de novo se der F5
        setUserHasSeenVideo(true);
      } catch (error) {
        console.error("Erro ao atualizar status do vídeo", error);
      }
    }
  };

  const handleModuleSelect = (module: LearningModule) => {
    setCurrentModuleId(module.id);
    setView("player");
  };

  const handleBackToDashboard = () => {
    if (view === "admin" || view === "settings") {
      setView("dashboard");
    }
    setCurrentModuleId(null);
  };

  const handleAddContent = async (
    moduleId: ModuleId,
    type: "video" | "document",
    data: any
  ) => {
    setIsLoading(true);
    try {
      const updatedModules = await storageService.addContentToModule(
        moduleId,
        type,
        data
      );
      setModules(updatedModules);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentModule = () => {
    return modules.find((m) => m.id === currentModuleId);
  };

  useEffect(() => {
    const loadData = async () => {
      storageService.init();
      const hasSession = storageService.checkSession();
      if (hasSession) {
        const user = storageService.getUser();
        const session = localStorage.getItem("fort_fruit_session_v1");
        const role = session ? JSON.parse(session).role : null;
        setIsAuthenticated(true);
        setCurrentUser(user);
        setUserRole(role);
        // Nota: No reload da página, a gente perde o status "has_seen" atualizado do login.
        // Em um app maior, fariamos um endpoint /me para pegar dados do user logado.
        // Mas por enquanto, no reload, ele pode mostrar o vídeo novamente se não tiver persistido.
      }
      const savedModules = await storageService.getModules();
      setModules(savedModules);
      setIsLoading(false);
    };
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div
          className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2"
          style={{ borderColor: config.primary_color }}
        ></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const activeModule = getCurrentModule();

  return (
    <div className="h-full bg-gray-50 font-sans text-gray-900">
      {view === "player" && activeModule ? (
        <ModulePlayer module={activeModule} onBack={handleBackToDashboard} />
      ) : (
        <div className="flex flex-col h-full overflow-y-auto">
          <header className="bg-white border-b border-gray-200 py-4 sticky top-0 z-30 shrink-0">
            <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={handleBackToDashboard}
              >
                <div
                  className="p-2 rounded-lg text-white shadow-lg"
                  style={{ backgroundColor: config.primary_color }}
                >
                  <IconMapper name={config.logo_icon} size={24} />
                </div>
                <span className="font-bold text-xl tracking-tight text-gray-800">
                  {config.company_name}{" "}
                  <span
                    style={{ color: config.primary_color }}
                    className="font-normal"
                  >
                    {config.portal_name}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4">
                {isAdmin && (
                  <>
                    <button
                      onClick={() => setView("admin")}
                      className={`flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-full transition-colors ${
                        view === "admin"
                          ? "bg-gray-200 text-gray-900"
                          : "bg-gray-100 text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      <Settings size={14} /> Gestão
                    </button>
                    <button
                      onClick={() => setView("settings")}
                      className={`flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-full transition-colors ${
                        view === "settings"
                          ? "bg-gray-200 text-gray-900"
                          : "bg-gray-100 text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      <Monitor size={14} /> Configuração
                    </button>
                  </>
                )}

                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800 uppercase">
                    {currentUser}
                  </p>
                  <p
                    className="text-xs flex items-center justify-end gap-1"
                    style={{ color: config.primary_color }}
                  >
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>{" "}
                    Online
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1">
            {view === "admin" ? (
              <AdminPanel
                modules={modules}
                onAddContent={handleAddContent}
                onModulesUpdated={handleModulesUpdated}
                onClose={() => setView("dashboard")}
              />
            ) : view === "settings" ? (
              <SettingsPanel onClose={() => setView("dashboard")} />
            ) : (
              <Dashboard
                modules={modules}
                onModuleSelect={handleModuleSelect}
              />
            )}
          </main>

          <footer className="bg-white border-t border-gray-200 mt-auto py-8 text-center text-gray-400 text-sm shrink-0">
            <p>
              &copy; {new Date().getFullYear()} {config.company_name}. Todos os
              direitos reservados.
            </p>
            <p className="mt-1">Portal Corporativo {config.portal_name}</p>
          </footer>
        </div>
      )}

      {/* Lógica do Modal de Vídeo Atualizada */}
      {isAuthenticated &&
        showWelcomeVideo &&
        // Renderiza SE (Config for sempre) OU (Usuário ainda NÃO viu)
        (Number(config.always_show_welcome) === 1 || !userHasSeenVideo ? (
          <WelcomeVideoModal
            isOpen={showWelcomeVideo}
            onClose={handleCloseVideo} // Usa a função nova
            embedUrl={
              config.welcome_video_url && config.welcome_video_url.trim() !== ""
                ? config.welcome_video_url
                : "https://drive.google.com/file/d/1k9mSVak35XTNuizRmr6yBiqzYpkquwng/preview"
            }
          />
        ) : null)}
    </div>
  );
};

function App() {
  return (
    <ConfigProvider>
      <AppContent />
    </ConfigProvider>
  );
}

export default App;
