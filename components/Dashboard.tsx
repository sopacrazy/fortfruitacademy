import React from "react";
import { IconMapper } from "./IconMapper"; // CORRIGIDO
import { LearningModule } from "../types";
import { PlayCircle, FileText } from "lucide-react";
import { useConfig } from "../contexts/ConfigContext";

interface DashboardProps {
  modules: LearningModule[];
  onModuleSelect: (module: LearningModule) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ modules, onModuleSelect }) => {
  const { config } = useConfig();

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          <span style={{ color: config.primary_color }}>
            {config.company_name}
          </span>{" "}
          {config.portal_name}
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          {config.welcome_subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((module) => (
          <div
            key={module.id}
            onClick={() => onModuleSelect(module)}
            className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl border border-gray-100 hover:border-gray-200 cursor-pointer transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden"
            style={{ "--hover-border-color": config.primary_color } as any}
          >
            <div
              className={`absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 group-hover:opacity-20 transition-opacity ${module.color}`}
            />

            <div className="flex items-center gap-4 mb-4 relative z-10">
              <div
                className={`p-3 rounded-xl text-white shadow-md ${module.color}`}
              >
                <IconMapper name={module.iconName} className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 group-hover:text-gray-900 transition-colors">
                {module.name}
              </h3>
            </div>

            <p className="text-gray-500 text-sm mb-6 relative z-10 h-10 line-clamp-2">
              {module.description}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-gray-50 relative z-10">
              <div className="flex gap-3">
                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded-md flex items-center gap-1">
                  <PlayCircle size={12} /> {module.videos.length}
                </span>
                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded-md flex items-center gap-1">
                  <FileText size={12} /> {module.documents.length}
                </span>
              </div>
              <span
                className="flex items-center gap-1 text-sm font-semibold group-hover:translate-x-1 transition-transform"
                style={{ color: config.primary_color }}
              >
                Acessar
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
