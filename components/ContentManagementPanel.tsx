import React, { useState } from "react";
import { LearningModule, Video, DocumentResource } from "../types";
import {
  Trash2,
  Edit,
  ChevronDown,
  ChevronRight,
  Folder,
  Film,
  FileText,
  XCircle,
  Play,
  ArrowUp, // NOVO
  ArrowDown, // NOVO
} from "lucide-react";
import { storageService } from "../services/storageService";
import ConfirmationModal from "./ConfirmationModal";

interface ContentManagementPanelProps {
  modules: LearningModule[];
  onModulesUpdated: (updatedModules: LearningModule[]) => void;
}

interface DeletionTarget {
  type: "video" | "document";
  id: string;
  title: string;
}

const ContentManagementPanel: React.FC<ContentManagementPanelProps> = ({
  modules,
  onModulesUpdated,
}) => {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set()
  );
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );
  const [isDeleting, setIsDeleting] = useState(false);
  // NOVO: Estado para bloquear botões enquanto salva a ordem
  const [isSaving, setIsSaving] = useState(false);

  const [deletionTarget, setDeletionTarget] = useState<DeletionTarget | null>(
    null
  );

  const toggleModule = (id: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedModules(newExpanded);
    if (!newExpanded.has(id)) {
      setExpandedCategories(new Set());
    }
  };

  const toggleCategory = (moduleId: string, category: string) => {
    const key = `${moduleId}-${category}`;
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedCategories(newExpanded);
  };

  const getGroupedVideos = (module: LearningModule) => {
    const groups: Record<string, Video[]> = {};

    // Primeiro ordenamos pelo order_index para garantir que apareçam na ordem certa
    const sortedVideos = [...module.videos].sort(
      (a, b) => (a.order_index || 0) - (b.order_index || 0)
    );

    sortedVideos.forEach((video) => {
      const cat = video.category || "Geral";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(video);
    });
    return groups;
  };

  // --- NOVA FUNÇÃO DE REORDENAÇÃO ---
  const handleMoveVideo = async (
    moduleId: string,
    category: string,
    videoId: string,
    direction: "up" | "down"
  ) => {
    setIsSaving(true);

    // 1. Encontrar o módulo e os vídeos dessa categoria
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;

    // Pegamos os vídeos desta categoria específica
    // Precisamos garantir que estejam ordenados visualmente antes de trocar
    const videosInCategory = module.videos
      .filter((v) => (v.category || "Geral") === category)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));

    const index = videosInCategory.findIndex((v) => v.id === videoId);
    if (index === -1) return;

    // 2. Troca Local (Swap)
    const newVideoList = [...videosInCategory];

    if (direction === "up") {
      if (index === 0) {
        setIsSaving(false);
        return;
      } // Já é o primeiro
      [newVideoList[index], newVideoList[index - 1]] = [
        newVideoList[index - 1],
        newVideoList[index],
      ];
    } else {
      if (index === newVideoList.length - 1) {
        setIsSaving(false);
        return;
      } // Já é o último
      [newVideoList[index], newVideoList[index + 1]] = [
        newVideoList[index + 1],
        newVideoList[index],
      ];
    }

    // 3. Preparar payload para o Banco
    // Mapeamos a nova posição do array para o campo 'order'
    const updates = newVideoList.map((v, i) => ({
      id: v.id,
      order: i,
    }));

    try {
      // Chama o serviço que criamos no passo anterior
      const updatedModules = await storageService.reorderVideos(updates);
      onModulesUpdated(updatedModules);
    } catch (error) {
      console.error("Erro ao reordenar:", error);
    } finally {
      setIsSaving(false);
    }
  };
  // ----------------------------------

  const openDeleteModal = (
    type: "video" | "document",
    id: string,
    title: string
  ) => {
    setDeletionTarget({ type, id, title });
  };

  const executeDelete = async () => {
    if (!deletionTarget) return;
    setIsDeleting(true);
    setDeletionTarget(null);
    try {
      const updatedModules = await storageService.deleteContent(
        deletionTarget.type,
        deletionTarget.id
      );
      onModulesUpdated(updatedModules);
    } catch (error) {
      console.error("Erro ao excluir conteúdo:", error);
      alert(`Falha ao excluir. Verifique a conexão.`);
    } finally {
      setIsDeleting(false);
    }
  };

  const ActionButtons = (
    type: "video" | "document",
    id: string,
    title: string
  ) => (
    <div className="flex gap-2 items-center ml-4">
      <button
        onClick={() => openDeleteModal(type, id, title)}
        disabled={isDeleting}
        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
        title="Excluir"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  return (
    <>
      <div className="space-y-4">
        {isSaving && (
          <div className="fixed top-4 right-4 bg-fort-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm animate-pulse">
            Salvando nova ordem...
          </div>
        )}

        {modules.length === 0 && (
          <div className="p-10 text-center bg-gray-50 rounded-lg text-gray-500">
            <XCircle size={32} className="mx-auto mb-2 text-red-400" />
            <p className="font-semibold">
              Nenhum módulo de treinamento encontrado.
            </p>
          </div>
        )}

        {modules.map((module) => {
          const isModuleExpanded = expandedModules.has(module.id);
          const groupedVideos = getGroupedVideos(module);

          return (
            <div
              key={module.id}
              className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden"
            >
              {/* MÓDULO HEADER */}
              <button
                onClick={() => toggleModule(module.id)}
                className={`w-full flex items-center p-4 text-left font-bold transition-colors ${
                  isModuleExpanded
                    ? "bg-fort-50 text-fort-700"
                    : "hover:bg-gray-50 text-gray-800"
                }`}
              >
                {isModuleExpanded ? (
                  <ChevronDown size={18} />
                ) : (
                  <ChevronRight size={18} />
                )}
                <span className="ml-2">
                  {module.name} (
                  {module.videos.length + module.documents.length} itens)
                </span>
              </button>

              {/* CONTEÚDO EXPANDIDO */}
              {isModuleExpanded && (
                <div className="p-4 space-y-4">
                  {/* LISTAGEM DE VÍDEOS */}
                  <h4 className="text-sm font-semibold text-gray-600 border-b pb-2 mb-3 flex items-center gap-2">
                    <Film size={16} /> Vídeos por Categoria
                  </h4>

                  {Object.entries(groupedVideos).map(([category, videos]) => {
                    const categoryKey = `${module.id}-${category}`;
                    const isCategoryExpanded =
                      expandedCategories.has(categoryKey);

                    return (
                      <div
                        key={categoryKey}
                        className="border border-gray-100 rounded-lg overflow-hidden mb-2"
                      >
                        {/* CATEGORIA HEADER */}
                        <button
                          onClick={() => toggleCategory(module.id, category)}
                          className="w-full flex items-center p-3 text-left bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors"
                        >
                          {isCategoryExpanded ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronRight size={14} />
                          )}
                          <span className="ml-2 flex items-center gap-2 text-gray-700">
                            <Folder size={16} className="text-orange-500" />{" "}
                            {category} ({videos.length})
                          </span>
                        </button>

                        {/* VÍDEOS DA CATEGORIA */}
                        {isCategoryExpanded && (
                          <div className="divide-y divide-gray-100 bg-white">
                            {videos.map((video, index) => (
                              <div
                                key={video.id}
                                className="flex justify-between items-center p-3 hover:bg-gray-50 text-sm group"
                              >
                                <div className="flex items-center gap-3 overflow-hidden">
                                  <span className="font-medium text-gray-800 flex items-center gap-2 truncate">
                                    <Play
                                      size={16}
                                      className="text-fort-500 shrink-0"
                                    />{" "}
                                    {video.title}
                                  </span>
                                </div>

                                {/* CONTROLES DE ORDEM E AÇÃO */}
                                <div className="flex items-center">
                                  {/* Botão Subir */}
                                  <button
                                    onClick={() =>
                                      handleMoveVideo(
                                        module.id,
                                        category,
                                        video.id,
                                        "up"
                                      )
                                    }
                                    disabled={index === 0 || isSaving}
                                    className="p-1.5 text-gray-400 hover:text-fort-600 hover:bg-fort-50 rounded disabled:opacity-20 transition-colors"
                                    title="Mover para cima"
                                  >
                                    <ArrowUp size={16} />
                                  </button>

                                  {/* Botão Descer */}
                                  <button
                                    onClick={() =>
                                      handleMoveVideo(
                                        module.id,
                                        category,
                                        video.id,
                                        "down"
                                      )
                                    }
                                    disabled={
                                      index === videos.length - 1 || isSaving
                                    }
                                    className="p-1.5 text-gray-400 hover:text-fort-600 hover:bg-fort-50 rounded disabled:opacity-20 transition-colors"
                                    title="Mover para baixo"
                                  >
                                    <ArrowDown size={16} />
                                  </button>

                                  <div className="w-px h-4 bg-gray-200 mx-2"></div>

                                  {ActionButtons(
                                    "video",
                                    video.id,
                                    video.title
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* LISTAGEM DE DOCUMENTOS (Sem reordenação por enquanto) */}
                  <h4 className="text-sm font-semibold text-gray-600 border-b pt-4 pb-2 mb-3 flex items-center gap-2">
                    <FileText size={16} /> Documentos ({module.documents.length}
                    )
                  </h4>
                  <div className="divide-y divide-gray-100 bg-white border border-gray-100 rounded-lg">
                    {module.documents.map((doc: DocumentResource) => (
                      <div
                        key={doc.id}
                        className="flex justify-between items-center p-3 hover:bg-gray-50 text-sm"
                      >
                        <span className="font-medium text-gray-800 flex items-center gap-2">
                          <FileText size={16} className="text-red-500" />{" "}
                          {doc.title} ({doc.type})
                        </span>
                        {ActionButtons("document", doc.id, doc.title)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {deletionTarget && (
        <ConfirmationModal
          isOpen={!!deletionTarget}
          onConfirm={executeDelete}
          onCancel={() => setDeletionTarget(null)}
          title={`Confirmar Exclusão de ${
            deletionTarget.type === "video" ? "Vídeo" : "Arquivo"
          }`}
          message={`Você tem certeza que deseja excluir permanentemente o item "${deletionTarget.title}"? Esta ação não pode ser desfeita.`}
          confirmText="Excluir Permanentemente"
        />
      )}
    </>
  );
};

export default ContentManagementPanel;
