import React, { useState, useEffect, useRef } from "react";
import {
  UserPlus,
  Save,
  Trash2,
  Edit2,
  User,
  Shield,
  Key,
  X,
  Building2,
} from "lucide-react";
import { storageService } from "../services/storageService";
import { LearningModule } from "../types";

// Interface atualizada com o campo department
interface UserData {
  id: number;
  username: string;
  role: string;
  department?: string; // Campo novo
}

const UserManagementPanel: React.FC = () => {
  const formTopRef = useRef<HTMLDivElement>(null);

  // Listas de Dados
  const [users, setUsers] = useState<UserData[]>([]);
  const [departments, setDepartments] = useState<LearningModule[]>([]); // Lista de departamentos para o select
  const [loading, setLoading] = useState(true);

  // Estados do Formulário
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [selectedDepartment, setSelectedDepartment] = useState(""); // Novo Estado

  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Carrega dados ao iniciar
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Buscamos usuários E departamentos ao mesmo tempo
      const [usersData, modulesData] = await Promise.all([
        storageService.getUsers(),
        storageService.getModules(),
      ]);

      setUsers(usersData);
      setDepartments(modulesData);
    } catch (error) {
      console.error("Erro ao carregar dados", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: UserData) => {
    setIsEditing(true);
    setEditId(user.id);
    setUsername(user.username);
    setRole(user.role);
    setSelectedDepartment(user.department || ""); // Preenche o departamento
    setPassword("");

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
    setUsername("");
    setPassword("");
    setRole("employee");
    setSelectedDepartment("");
    setMessage(null);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Tem certeza que deseja excluir o usuário "${name}"?`)) {
      try {
        await storageService.deleteUser(id);
        setMessage({ text: "Usuário excluído com sucesso!", type: "success" });
        loadData();
      } catch (error) {
        alert("Erro ao excluir usuário.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Validação: Departamento é obrigatório se não for Admin (opcional, depende da sua regra)
    if (role !== "admin" && !selectedDepartment) {
      setMessage({
        text: "Por favor, selecione um departamento.",
        type: "error",
      });
      return;
    }

    try {
      if (isEditing && editId) {
        // Atualizar
        await storageService.updateUser(editId, {
          username,
          password,
          role,
          department: selectedDepartment,
        });
        setMessage({
          text: "Usuário atualizado com sucesso!",
          type: "success",
        });
      } else {
        // Criar
        await storageService.addUser(
          username,
          password,
          role,
          selectedDepartment
        );
        setMessage({ text: "Usuário criado com sucesso!", type: "success" });
      }

      handleCancel();
      loadData(); // Recarrega tudo
    } catch (error: any) {
      setMessage({
        text: error.message || "Erro ao processar.",
        type: "error",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* --- FORMULÁRIO --- */}
      <div
        ref={formTopRef}
        className={`p-6 rounded-xl border transition-colors duration-500 ${
          isEditing
            ? "bg-blue-50 border-blue-300 shadow-md ring-1 ring-blue-200"
            : "bg-white border-gray-200 shadow-sm"
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <h3
            className={`text-lg font-bold flex items-center gap-2 ${
              isEditing ? "text-blue-700" : "text-gray-800"
            }`}
          >
            {isEditing ? (
              <Edit2 size={20} />
            ) : (
              <UserPlus size={20} className="text-fort-600" />
            )}
            {isEditing ? `Editando: ${username}` : "Criar Novo Colaborador"}
          </h3>
          {isEditing && (
            <button
              onClick={handleCancel}
              className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 bg-white px-3 py-1 rounded border hover:bg-gray-50 transition-colors"
            >
              <X size={16} /> Cancelar
            </button>
          )}
        </div>

        {message && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              message.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <User size={14} /> Usuário (ID Corporativo)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-fort-500 outline-none transition-all"
                placeholder="Ex: joao.silva"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Key size={14} />{" "}
                {isEditing ? "Nova Senha (Opcional)" : "Senha"}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-fort-500 outline-none transition-all"
                placeholder={
                  isEditing ? "Deixe vazio para manter a atual" : "••••••••"
                }
                required={!isEditing}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Select de Nível */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Shield size={14} /> Nível de Acesso
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-fort-500 outline-none transition-all"
              >
                <option value="employee">Colaborador (Acesso Padrão)</option>
                <option value="admin">Admin (Gestão Total)</option>
              </select>
            </div>

            {/* Select de Departamento (DINÂMICO) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Building2 size={14} /> Departamento
              </label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-fort-500 outline-none transition-all"
                required={role !== "admin"} // Admin pode não ter depto, mas colaborador deve ter
              >
                <option value="">Selecione um departamento...</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className={`w-full py-3 rounded-lg font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 ${
              isEditing
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-fort-600 hover:bg-fort-700"
            }`}
          >
            {isEditing ? <Save size={18} /> : <UserPlus size={18} />}
            {isEditing ? "Salvar Alterações" : "Criar Usuário"}
          </button>
        </form>
      </div>

      {/* --- LISTA DE USUÁRIOS --- */}
      <div className="space-y-4">
        <h4 className="font-bold text-gray-700 border-b border-gray-200 pb-2">
          Colaboradores Cadastrados ({users.length})
        </h4>

        {loading ? (
          <div className="text-center py-8 text-gray-500">
            Carregando usuários...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                      user.role === "admin" ? "bg-purple-500" : "bg-gray-400"
                    }`}
                  >
                    {user.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{user.username}</h4>
                    <div className="flex gap-2 mt-1">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${
                          user.role === "admin"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : "bg-gray-50 text-gray-600 border-gray-200"
                        }`}
                      >
                        {user.role === "admin"
                          ? "Administrador"
                          : "Colaborador"}
                      </span>
                      {/* Mostra o Departamento na Lista */}
                      {user.department && (
                        <span className="text-xs px-2 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-1">
                          <Building2 size={10} /> {user.department}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(user)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(user.id, user.username)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Excluir"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}

            {users.length === 0 && (
              <div className="text-center py-8 bg-gray-50 rounded-lg text-gray-400">
                Nenhum usuário encontrado.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagementPanel;
