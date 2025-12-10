import React, { createContext, useState, useContext, useEffect } from "react";

// Define o formato das configurações
export interface AppConfig {
  company_name: string;
  portal_name: string;
  primary_color: string;
  secondary_color: string;
  welcome_title: string;
  welcome_subtitle: string;
  logo_icon: string;
}

// Valores padrão caso a API falhe
const defaultConfig: AppConfig = {
  company_name: "Fort Fruit",
  portal_name: "Academy",
  primary_color: "#10b981",
  secondary_color: "#059669",
  welcome_title: "Bem-vindo",
  welcome_subtitle: "Acesso restrito",
  logo_icon: "BookText",
};

const ConfigContext = createContext<{
  config: AppConfig;
  refreshConfig: () => Promise<void>;
}>({ config: defaultConfig, refreshConfig: async () => {} });

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);

  const refreshConfig = async () => {
    try {
      const response = await fetch("http://localhost:3005/settings");
      if (response.ok) {
        const data = await response.json();
        setConfig(data);

        // Mágica: Atualiza as variáveis CSS globais para refletir as cores
        document.documentElement.style.setProperty(
          "--primary-color",
          data.primary_color
        );
        document.documentElement.style.setProperty(
          "--secondary-color",
          data.secondary_color
        );
      }
    } catch (error) {
      console.error("Erro ao carregar config:", error);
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
