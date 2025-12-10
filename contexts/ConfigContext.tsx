import React, { createContext, useContext, useState, useEffect } from "react";

// 1. Adicionamos o campo na Interface do TypeScript
interface AppConfig {
  company_name: string;
  portal_name: string;
  primary_color: string;
  secondary_color: string;
  welcome_title: string;
  welcome_subtitle: string;
  logo_icon: string;
  welcome_video_url?: string;
  always_show_welcome?: number; // <--- 0 ou 1 (NOVO CAMPO)
}

interface ConfigContextData {
  config: AppConfig;
  refreshConfig: () => Promise<void>;
}

const ConfigContext = createContext<ConfigContextData>({} as ConfigContextData);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // 2. Adicionamos o campo no estado inicial
  const [config, setConfig] = useState<AppConfig>({
    company_name: "Carregando...",
    portal_name: "",
    primary_color: "#10b981",
    secondary_color: "#059669",
    welcome_title: "",
    welcome_subtitle: "",
    logo_icon: "Box",
    welcome_video_url: "",
    always_show_welcome: 1, // <--- Valor padrão: Sempre mostrar (1)
  });

  const refreshConfig = async () => {
    try {
      const response = await fetch("http://localhost:3005/settings");
      const data = await response.json();
      console.log("Dados recebidos do banco:", data);
      setConfig(data);
    } catch (error) {
      console.error("Erro ao carregar configs:", error);
    }
  };

  useEffect(() => {
    refreshConfig();
  }, []);

  return (
    <ConfigContext.Provider value={{ config, refreshConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => useContext(ConfigContext);
