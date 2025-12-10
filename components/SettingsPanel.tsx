import React, { useState, useEffect } from "react";
import { Save, RefreshCw, Monitor, Type, Video } from "lucide-react";
import { useConfig } from "../contexts/ConfigContext";
import { IconMapper } from "./IconMapper";

const AVAILABLE_ICONS = [
  "BookText",
  "Apple",
  "Globe",
  "Zap",
  "Box",
  "Briefcase",
  "Layout",
];

interface SettingsPanelProps {
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose }) => {
  const { config, refreshConfig } = useConfig();
  const [formData, setFormData] = useState(config);
  const [isSaving, setIsSaving] = useState(false);

  // Sincroniza o formulário com a config atual quando o componente abre
  useEffect(() => {
    setFormData(config);
  }, [config]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Envia TODAS as configurações
      await fetch("http://localhost:3005/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      await refreshConfig(); // Atualiza o site inteiro na hora!
      alert("Configurações salvas com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      {/* CABEÇALHO EXTERNO */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Monitor style={{ color: config.primary_color }} />
            Identidade Visual do Portal
          </h2>
          <p className="text-gray-500 mt-1">
            Personalize cores, nomes, textos e vídeos do sistema.
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-sm text-gray-500 hover:text-gray-800 underline"
        >
          Voltar ao Portal
        </button>
      </div>

      {/* CARTÃO BRANCO COM O FORMULÁRIO */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* BLOCO 1: Identidade */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Nome da Empresa
              </label>
              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-opacity-50 outline-none transition-all"
                style={{ focusRingColor: formData.primary_color } as any}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Nome do Portal
              </label>
              <input
                type="text"
                name="portal_name"
                value={formData.portal_name}
                onChange={handleChange}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-opacity-50 outline-none transition-all"
              />
            </div>
          </div>

          {/* BLOCO 2: Cores */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Cor Primária (Botões, Destaques)
              </label>
              <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
                <input
                  type="color"
                  name="primary_color"
                  value={formData.primary_color}
                  onChange={handleChange}
                  className="w-10 h-10 p-0.5 rounded cursor-pointer border-none bg-transparent"
                />
                <span className="text-gray-600 font-mono uppercase">
                  {formData.primary_color}
                </span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Cor Secundária (Gradientes)
              </label>
              <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
                <input
                  type="color"
                  name="secondary_color"
                  value={formData.secondary_color}
                  onChange={handleChange}
                  className="w-10 h-10 p-0.5 rounded cursor-pointer border-none bg-transparent"
                />
                <span className="text-gray-600 font-mono uppercase">
                  {formData.secondary_color}
                </span>
              </div>
            </div>
          </div>

          {/* BLOCO 3: Logo */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Ícone do Logo
            </label>
            <div className="flex gap-4 flex-wrap">
              {AVAILABLE_ICONS.map((icon) => (
                <div
                  key={icon}
                  onClick={() => setFormData({ ...formData, logo_icon: icon })}
                  className={`cursor-pointer p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all w-24 ${
                    formData.logo_icon === icon
                      ? "bg-opacity-10 border-opacity-100"
                      : "border-gray-100 hover:bg-gray-50"
                  }`}
                  style={{
                    borderColor:
                      formData.logo_icon === icon ? formData.primary_color : "",
                    backgroundColor:
                      formData.logo_icon === icon
                        ? `${formData.primary_color}10`
                        : "",
                  }}
                >
                  <IconMapper
                    name={icon}
                    className={
                      formData.logo_icon === icon ? "" : "text-gray-400"
                    }
                    style={
                      formData.logo_icon === icon
                        ? { color: formData.primary_color }
                        : {}
                    }
                  />
                  <span
                    className={`text-xs font-medium ${
                      formData.logo_icon === icon ? "" : "text-gray-500"
                    }`}
                    style={
                      formData.logo_icon === icon
                        ? { color: formData.primary_color }
                        : {}
                    }
                  >
                    {icon}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* BLOCO 4: Textos e Mídia */}
          <div className="space-y-4 pt-6 border-t border-gray-100">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              <Type size={18} /> Textos e Mídia da Tela de Entrada
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Título de Boas-vindas
                </label>
                <input
                  type="text"
                  name="welcome_title"
                  value={formData.welcome_title}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-opacity-50 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Subtítulo
                </label>
                <input
                  type="text"
                  name="welcome_subtitle"
                  value={formData.welcome_subtitle}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-opacity-50 outline-none"
                />
              </div>

              {/* --- CAMPO DO VÍDEO --- */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-2">
                  <Video size={16} /> Link do Vídeo de Boas-vindas (Embed)
                </label>
                <input
                  type="text"
                  name="welcome_video_url"
                  // Usa valor vazio se for null para não quebrar o React
                  value={formData.welcome_video_url || ""}
                  onChange={handleChange}
                  placeholder="Ex: https://drive.google.com/file/d/SEU_ID/preview"
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-opacity-50 outline-none font-mono text-xs text-gray-600"
                />
                <p className="text-xs text-gray-400 mt-1 mb-3">
                  Recomendado: Link de 'Visualização' do Google Drive ou Embed
                  do YouTube.
                </p>

                {/* --- CHECKBOX DE EXIBIÇÃO --- */}
                <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <input
                    type="checkbox"
                    id="always_show_welcome"
                    // Converte 0/1 para boolean
                    checked={Number(formData.always_show_welcome) === 1}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        always_show_welcome: e.target.checked ? 1 : 0,
                      })
                    }
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <label
                    htmlFor="always_show_welcome"
                    className="text-sm font-medium text-gray-700 cursor-pointer select-none"
                  >
                    Exibir vídeo de boas-vindas <strong>toda vez</strong> que o
                    usuário entrar?
                    <p className="text-xs text-gray-400 font-normal mt-1">
                      Se desmarcado, o vídeo aparecerá{" "}
                      <strong>apenas uma vez</strong> para novos usuários (ou
                      quem ainda não viu).
                    </p>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-xl flex justify-center items-center gap-2 hover:opacity-90 transition-all transform active:scale-[0.99]"
              style={{ backgroundColor: formData.primary_color }}
            >
              {isSaving ? <RefreshCw className="animate-spin" /> : <Save />}
              Salvar Configurações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPanel;
