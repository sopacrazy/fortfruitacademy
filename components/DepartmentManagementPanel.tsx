import React, { useState, useRef } from "react";
import { LearningModule } from "../types";
import { storageService } from "../services/storageService";
import {
  Trash2,
  Edit2,
  Plus,
  Save,
  X,
  // Importando os ícones para o preview
  Users,
  FileText,
  ShoppingCart,
  DollarSign,
  Calculator,
  Laptop,
  PieChart,
  Truck,
  Package,
  Heart,
  Zap,
  Globe,
} from "lucide-react";

// Lista de nomes de ícones disponíveis
const AVAILABLE_ICONS = [
  "Users",
  "FileText",
  "ShoppingCart",
  "DollarSign",
  "Calculator",
  "Laptop",
  "PieChart",
  "Truck",
  "Package",
  "Heart",
  "Zap",
  "Globe",
];

// Lista de cores disponíveis
const AVAILABLE_COLORS = [
  "bg-rose-500",
  "bg-blue-500",
  "bg-fort-500",
  "bg-amber-500",
  "bg-purple-500",
  "bg-teal-600",
  "bg-indigo-600",
  "bg-orange-600",
  "bg-slate-600",
  "bg-pink-600",
];

interface Props {
  modules: LearningModule[];
  onModulesUpdated: (modules: LearningModule[]) => void;
}

const DepartmentManagementPanel: React.FC<Props> = ({
  modules,
  onModulesUpdated,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Referência para o topo do formulário (para o scroll)
  const formTopRef = useRef<HTMLDivElement>(null);

  // Form States
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [iconName, setIconName] = useState("Users");
  const [color, setColor] = useState("bg-fort-500");

  const renderIconPreview = (name: string, size: number = 20) => {
    switch (name) {
      case "Users":
        return <Users size={size} />;
      case "FileText":
        return <FileText size={size} />;
      case "ShoppingCart":
        return <ShoppingCart size={size} />;
      case "DollarSign":
        return <DollarSign size={size} />;
      case "Calculator":
        return <Calculator size={size} />;
      case "Laptop":
        return <Laptop size={size} />;
      case "PieChart":
        return <PieChart size={size} />;
      case "Truck":
        return <Truck size={size} />;
      case "Package":
        return <Package size={size} />;
      case "Heart":
        return <Heart size={size} />;
      case "Zap":
        return <Zap size={size} />;
      case "Globe":
        return <Globe size={size} />;
      default:
        return <Users size={size} />;
    }
  };

  const handleEdit = (mod: LearningModule) => {
    setIsEditing(true);
    setEditId(mod.id);
    setId(mod.id);
    setName(mod.name);
    setDescription(mod.description);
    setIconName(mod.iconName);
    setColor(mod.color);

    // Rola suavemente até o formulário
    if (formTopRef.current) {
      formTopRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditId(null);
    setId("");
    setName("");
    setDescription("");
    setIconName("Users");
    setColor("bg-fort-500");
  };

  const handleDelete = async (modId: string) => {
    if (
      confirm(
        `Tem certeza que deseja excluir o departamento ${modId}? Todo o conteúdo dele será apagado!`
      )
    ) {
      try {
        const updated = await storageService.deleteModule(modId);
        onModulesUpdated(updated);
      } catch (error) {
        alert("Erro ao excluir. Verifique se o servidor está online.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let updated;
      if (isEditing && editId) {
        updated = await storageService.updateModule(editId, {
          name,
          description,
          iconName,
          color,
        });
      } else {
        updated = await storageService.createModule({
          id,
          name,
          description,
          iconName,
          color,
        });
      }

      alert("Departamento salvo com sucesso!");
      onModulesUpdated(updated);
      handleCancel();
    } catch (error) {
      alert("Erro ao salvar. Verifique se o ID já existe.");
    }
  };

  return (
    <div className="space-y-8">
      {/* FORMULÁRIO DE CRIAÇÃO/EDIÇÃO */}
      {/* A ref está aqui para o scroll encontrar este elemento */}
      <div
        ref={formTopRef}
        className={`p-6 rounded-xl border transition-colors duration-500 ${
          isEditing
            ? "bg-blue-50 border-blue-300 shadow-md ring-1 ring-blue-200"
            : "bg-gray-50 border-gray-200"
        }`}
      >
        <h3
          className={`font-bold mb-4 flex items-center gap-2 ${
            isEditing ? "text-blue-800" : "text-gray-800"
          }`}
        >
          {isEditing ? (
            <Edit2 size={20} className="text-blue-600" />
          ) : (
            <Plus size={20} className="text-fort-600" />
          )}
          {isEditing ? `Editando: ${name}` : "Criar Novo Departamento"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sigla/ID (Ex: TI, RH)
              </label>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value.toUpperCase())}
                disabled={isEditing}
                className={`w-full p-2 border rounded-lg uppercase font-bold tracking-wider ${
                  isEditing
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-white focus:ring-2 focus:ring-fort-500 outline-none"
                }`}
                placeholder="MKT"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Departamento
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 border rounded-lg bg-white focus:ring-2 focus:ring-fort-500 outline-none"
                placeholder="Marketing e Vendas"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border rounded-lg bg-white focus:ring-2 focus:ring-fort-500 outline-none"
              placeholder="Responsável pela divulgação..."
            />
          </div>

          {/* SELEÇÃO VISUAL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ícone do Departamento
              </label>
              <div className="flex flex-wrap gap-2 p-3 bg-white rounded-lg border border-gray-200">
                {AVAILABLE_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setIconName(icon)}
                    className={`p-2 rounded-lg border transition-all flex flex-col items-center justify-center w-10 h-10 ${
                      iconName === icon
                        ? "bg-fort-100 border-fort-500 text-fort-600 ring-2 ring-fort-200"
                        : "bg-white border-transparent hover:bg-gray-50 text-gray-400"
                    }`}
                    title={icon}
                  >
                    {renderIconPreview(icon, 18)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cor do Cartão
              </label>
              <div className="flex flex-wrap gap-2 p-3 bg-white rounded-lg border border-gray-200">
                {AVAILABLE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${c} ${
                      color === c
                        ? "border-gray-800 scale-110 ring-2 ring-offset-1 ring-gray-300"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t border-gray-200 mt-4">
            <button
              type="submit"
              className={`flex-1 text-white py-3 rounded-lg font-bold shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 ${
                isEditing
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-fort-600 hover:bg-fort-700"
              }`}
            >
              <Save size={18} />{" "}
              {isEditing ? "Salvar Alterações" : "Criar Departamento"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* LISTA DE DEPARTAMENTOS EXISTENTES */}
      <div className="space-y-4">
        <h4 className="font-bold text-gray-700 border-b border-gray-200 pb-2">
          Departamentos Ativos ({modules.length})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl ${mod.color} flex items-center justify-center text-white shadow-sm`}
                >
                  {renderIconPreview(mod.iconName, 20)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">{mod.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200 font-mono text-gray-600">
                      {mod.id}
                    </span>
                    <span>• {mod.videos.length} vídeos</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(mod)}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Editar"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(mod.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Excluir (Cuidado!)"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DepartmentManagementPanel;
