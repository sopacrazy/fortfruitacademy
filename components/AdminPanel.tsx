import React, { useState, useMemo } from "react";
import { LearningModule, ModuleId, Video } from "../types";
import {
  Upload,
  Film,
  FileText,
  CheckCircle,
  AlertCircle,
  FolderPlus,
  Users,
  List,
  LayoutGrid, // NOVO ÍCONE PARA DEPARTAMENTOS
} from "lucide-react";
import UserManagementPanel from "./UserManagementPanel";
import ContentManagementPanel from "./ContentManagementPanel";
import DepartmentManagementPanel from "./DepartmentManagementPanel"; // IMPORTAÇÃO DO NOVO COMPONENTE

interface AdminPanelProps {
  modules: LearningModule[];
  onAddContent: (
    moduleId: ModuleId,
    type: "video" | "document",
    data: any
  ) => void;
  onModulesUpdated: (updatedModules: LearningModule[]) => void;
  onClose: () => void;
}

// Atualizando os modos para incluir 'modules'
type AdminPanelMode = "content" | "users" | "modules";
type ContentMode = "add" | "manage";

const AdminPanel: React.FC<AdminPanelProps> = ({
  modules,
  onAddContent,
  onModulesUpdated,
  onClose,
}) => {
  const [mode, setMode] = useState<AdminPanelMode>("content");
  const [contentMode, setContentMode] = useState<ContentMode>("add");

  // Estados para aba de conteúdo
  const [activeTab, setActiveTab] = useState<"video" | "document">("video");
  const [selectedModule, setSelectedModule] = useState<string>(
    modules.length > 0 ? modules[0].id : ""
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("");
  const [docType, setDocType] = useState<"PDF" | "DOC" | "XLS" | "LINK">("PDF");

  const existingCategories = useMemo(() => {
    const mod = modules.find((m) => m.id === selectedModule);
    if (!mod) return [];
    return Array.from(
      new Set(mod.videos.map((v: Video) => v.category || "Geral"))
    );
  }, [selectedModule, modules]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const brandedThumbnailUrl = `https://placehold.co/400x225/000000/000000.png`;

    if (activeTab === "video") {
      onAddContent(selectedModule as ModuleId, "video", {
        title,
        description,
        duration: duration || "00:00",
        category: category || "Geral",
        thumbnailUrl: brandedThumbnailUrl,
        videoUrl: url,
      });
      setSuccessMessage("Vídeo adicionado com sucesso!");
    } else {
      onAddContent(selectedModule as ModuleId, "document", {
        title,
        type: docType,
        url: url || "#",
      });
      setSuccessMessage("Arquivo adicionado com sucesso!");
    }

    setTitle("");
    setDescription("");
    setUrl("");
    setDuration("");
    setCategory("");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            {mode === "content" && <Upload className="text-fort-500" />}
            {mode === "users" && <Users className="text-fort-500" />}
            {mode === "modules" && <LayoutGrid className="text-fort-500" />}

            {mode === "content"
              ? "Gestão de Conteúdo"
              : mode === "users"
              ? "Gestão de Usuários"
              : "Estrutura da Empresa"}
          </h2>
          <p className="text-gray-500 mt-1">
            {mode === "content" && "Adicione vídeos e documentos."}
            {mode === "users" && "Gerencie acessos dos colaboradores."}
            {mode === "modules" &&
              "Crie, edite ou remova departamentos (Módulos)."}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-sm text-gray-500 hover:text-gray-800 underline"
        >
          Voltar ao Portal
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* TABS PRINCIPAIS */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          <button
            onClick={() => setMode("content")}
            className={`flex-1 py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
              mode === "content"
                ? "bg-fort-50 text-fort-600 border-b-2 border-fort-500"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            <Film size={18} /> Conteúdo
          </button>
          <button
            onClick={() => setMode("modules")}
            className={`flex-1 py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
              mode === "modules"
                ? "bg-fort-50 text-fort-600 border-b-2 border-fort-500"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            <LayoutGrid size={18} /> Departamentos
          </button>
          <button
            onClick={() => setMode("users")}
            className={`flex-1 py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
              mode === "users"
                ? "bg-fort-50 text-fort-600 border-b-2 border-fort-500"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            <Users size={18} /> Usuários
          </button>
        </div>

        <div className="p-8">
          {/* MODO: GESTÃO DE DEPARTAMENTOS */}
          {mode === "modules" && (
            <DepartmentManagementPanel
              modules={modules}
              onModulesUpdated={onModulesUpdated}
            />
          )}

          {/* MODO: GESTÃO DE CONTEÚDO */}
          {mode === "content" && (
            <>
              <div className="flex border-b border-gray-100 mb-6">
                <button
                  onClick={() => setContentMode("add")}
                  className={`py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                    contentMode === "add"
                      ? "text-fort-600 border-b-2 border-fort-500"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <Upload size={14} /> Adicionar Novo
                </button>
                <button
                  onClick={() => setContentMode("manage")}
                  className={`py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                    contentMode === "manage"
                      ? "text-fort-600 border-b-2 border-fort-500"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <List size={14} /> Gerenciar Existente
                </button>
              </div>

              {contentMode === "manage" && (
                <ContentManagementPanel
                  modules={modules}
                  onModulesUpdated={onModulesUpdated}
                />
              )}

              {contentMode === "add" && (
                <>
                  {/* FORMULÁRIO ANTIGO DE ADICIONAR (Mantido igual) */}
                  {modules.length === 0 ? (
                    <div className="text-center p-8 text-gray-500">
                      <AlertCircle className="mx-auto mb-2 h-8 w-8 text-orange-400" />
                      <p>
                        Você precisa criar um departamento antes de adicionar
                        conteúdo.
                      </p>
                      <button
                        onClick={() => setMode("modules")}
                        className="text-fort-600 underline mt-2"
                      >
                        Ir para Departamentos
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="flex border-b border-gray-100 mb-6">
                        <button
                          type="button"
                          onClick={() => setActiveTab("video")}
                          className={`py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 ${
                            activeTab === "video"
                              ? "text-fort-600 border-b-2 border-fort-500"
                              : "text-gray-500"
                          }`}
                        >
                          <Film size={14} /> Novo Vídeo
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("document")}
                          className={`py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 ${
                            activeTab === "document"
                              ? "text-fort-600 border-b-2 border-fort-500"
                              : "text-gray-500"
                          }`}
                        >
                          <FileText size={14} /> Novo Arquivo
                        </button>
                      </div>

                      {successMessage && (
                        <div className="p-4 bg-green-50 text-green-700 rounded flex items-center gap-2">
                          <CheckCircle size={20} /> {successMessage}
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Departamento
                        </label>
                        <select
                          value={selectedModule}
                          onChange={(e) => setSelectedModule(e.target.value)}
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                        >
                          {modules.map((mod) => (
                            <option key={mod.id} value={mod.id}>
                              {mod.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Título
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                        />
                      </div>

                      {activeTab === "video" && (
                        <>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Duração
                              </label>
                              <input
                                type="text"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                placeholder="10:00"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Categoria
                              </label>
                              <input
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                list="cat-suggestions"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                              />
                              <datalist id="cat-suggestions">
                                {existingCategories.map((c) => (
                                  <option key={c} value={c} />
                                ))}
                              </datalist>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Link do Vídeo
                            </label>
                            <input
                              type="url"
                              value={url}
                              onChange={(e) => setUrl(e.target.value)}
                              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Descrição
                            </label>
                            <textarea
                              value={description}
                              onChange={(e) => setDescription(e.target.value)}
                              rows={3}
                              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                            />
                          </div>
                        </>
                      )}

                      {activeTab === "document" && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Tipo
                            </label>
                            <select
                              value={docType}
                              onChange={(e) =>
                                setDocType(e.target.value as any)
                              }
                              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                            >
                              <option value="PDF">PDF</option>
                              <option value="DOC">Word</option>
                              <option value="XLS">Excel</option>
                              <option value="LINK">Link</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Link/URL
                            </label>
                            <input
                              type="text"
                              value={url}
                              onChange={(e) => setUrl(e.target.value)}
                              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full bg-fort-500 text-white font-bold py-3 rounded-lg hover:bg-fort-600"
                      >
                        Adicionar Conteúdo
                      </button>
                    </form>
                  )}
                </>
              )}
            </>
          )}

          {/* MODO: GESTÃO DE USUÁRIOS */}
          {mode === "users" && <UserManagementPanel />}
        </div>

        <div className="bg-gray-50 p-4 text-center border-t border-gray-100 text-xs text-gray-500">
          <AlertCircle size={14} className="inline mr-1" /> Alterações salvas
          automaticamente.
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
