import React from "react";
import { X, Play } from "lucide-react";
import { useConfig } from "../contexts/ConfigContext";

interface WelcomeVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  embedUrl: string;
}

// --- FUNÇÃO MÁGICA PARA CORRIGIR LINKS ---
const getSmartEmbedUrl = (url: string) => {
  if (!url) return "";

  // Caso 1: Link do YouTube normal (watch?v=ID)
  if (url.includes("youtube.com/watch?v=")) {
    const videoId = url.split("v=")[1].split("&")[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }

  // Caso 2: Link do YouTube encurtado (youtu.be/ID)
  if (url.includes("youtu.be/")) {
    const videoId = url.split("youtu.be/")[1];
    return `https://www.youtube.com/embed/${videoId}`;
  }

  // Caso 3: Google Drive (view -> preview)
  if (url.includes("drive.google.com") && url.includes("/view")) {
    return url.replace("/view", "/preview");
  }

  // Se já for um link de embed ou outro, retorna igual
  return url;
};

const WelcomeVideoModal: React.FC<WelcomeVideoModalProps> = ({
  isOpen,
  onClose,
  embedUrl,
}) => {
  const { config } = useConfig();

  if (!isOpen) return null;

  // Usa a função mágica aqui
  const finalUrl = getSmartEmbedUrl(embedUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-90 p-4 transition-opacity duration-300">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden transform scale-100 transition-transform duration-300">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Play size={24} style={{ color: config.primary_color }} />
            Boas-Vindas ao {config.company_name}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 transition-colors p-1"
            title="Fechar"
          >
            <X size={24} />
          </button>
        </div>

        {/* Vídeo */}
        <div className="aspect-video bg-black">
          {finalUrl ? (
            <iframe
              className="w-full h-full"
              src={finalUrl}
              title="Vídeo de Boas-Vindas"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              frameBorder="0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <p>Nenhum vídeo configurado.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomeVideoModal;
