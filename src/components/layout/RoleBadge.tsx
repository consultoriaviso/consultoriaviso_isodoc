
import React from "react";
import { Badge } from "@/components/ui/badge";
import { UserRole } from "@/types/auth";

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, className }) => {
  // Colors for different roles
  const roleColors: Record<string, string> = {
    master: "bg-red-100 text-red-800 hover:bg-red-100 border-red-200",
    admin: "bg-purple-100 text-purple-800 hover:bg-purple-100 border-purple-200",
    responsavel: "bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200",
    registrador: "bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200",
    revisor: "bg-cyan-100 text-cyan-800 hover:bg-cyan-100 border-cyan-200",
    seguidor: "bg-green-100 text-green-800 hover:bg-green-100 border-green-200",
    visualizador: "bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200",
    partner: "bg-indigo-100 text-indigo-800 hover:bg-indigo-100 border-indigo-200",
    partner_staff: "bg-teal-100 text-teal-800 hover:bg-teal-100 border-teal-200",
    manager: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200",
    user: "bg-slate-100 text-slate-800 hover:bg-slate-100 border-slate-200",
  };

  // Portuguese translation of roles for display
  const roleNames: Record<string, string> = {
    master: "Master",
    admin: "Administrador",
    responsavel: "Responsável",
    registrador: "Registrador",
    revisor: "Revisor",
    seguidor: "Seguidor",
    visualizador: "Visualizador",
    partner: "Parceiro",
    partner_staff: "Equipe do Parceiro",
    manager: "Gerente",
    user: "Usuário",
  };

  // Get the appropriate color class for the role, or default if not found
  const colorClass = roleColors[role] || "bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200";

  // Get the role name in Portuguese
  const roleName = roleNames[role] || role;

  return (
    <Badge className={`${colorClass} ${className || ""}`} variant="outline">
      {roleName}
    </Badge>
  );
};
