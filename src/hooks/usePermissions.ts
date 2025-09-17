import { useState, useEffect } from "react";
import { NavItem } from "@/types/permissions";
import { authService } from "@/services/auth";

export const usePermissions = () => {
  const [userRole, setUserRole] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      // Asegurar que userRole sea siempre un string
      const roleName = user.role?.name || user.role || "user";
      setUserRole(typeof roleName === "string" ? roleName : "user");
      setIsAdmin(user.is_admin || false);
      setPermissions(user.permissions || []);
    }
  }, []);

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      name: "Dashboard",
      path: "/dashboard",
      icon: "Home",
      permission: "view_dashboard",
      category: "Dashboard",
    },
    {
      id: "users",
      name: "Usuarios",
      path: "/dashboard/usuarios",
      icon: "Users",
      permission: "view_users",
      category: "Usuarios",
    },
    {
      id: "equipos",
      name: "Equipos",
      path: "/dashboard/equipos",
      icon: "Shield",
      permission: "view_teams",
      category: "Equipos",
    },
    {
      id: "tournaments",
      name: "Torneos",
      path: "/dashboard/tournaments",
      icon: "Trophy",
      permission: "view_tournaments",
      category: "Torneos",
    },
    {
      id: "referees",
      name: "Asignar Árbitros",
      path: "/dashboard/referees",
      icon: "UserCheck",
      permission: "assign_referees",
      category: "Árbitros",
    },
    {
      id: "results",
      name: "Cargar Resultados",
      path: "/dashboard/results",
      icon: "Target",
      permission: "upload_results",
      category: "Resultados",
    },
    {
      id: "calendars",
      name: "Calendario",
      path: "/dashboard/calendars",
      icon: "Calendar",
      permission: "view_calendars",
      category: "Calendario",
    },
    {
      id: "statistics",
      name: "Estadísticas",
      path: "/dashboard/statistics",
      icon: "BarChart3",
      permission: "view_statistics",
      category: "Estadísticas",
    },
    {
      id: "public-pages",
      name: "Administrar Página",
      path: "/dashboard/public-pages",
      icon: "Globe",
      permission: "manage_public_pages",
      category: "Página Pública",
    },
    {
      id: "config",
      name: "Configuración",
      path: "/dashboard/config",
      icon: "Settings",
      permission: "system_config",
      category: "Configuración",
    },
    {
      id: "roles",
      name: "Roles",
      path: "/dashboard/roles",
      icon: "Key",
      permission: "view_roles",
      category: "Roles",
    },
  ];

  const hasPermission = (permission: string): boolean => {
    if (isAdmin) return true;
    return permissions.includes(permission);
  };

  // Filtrar elementos de navegación
  const filteredNavItems = navItems.filter((item) =>
    hasPermission(item.permission)
  );

  return {
    userRole,
    isAdmin,
    permissions,
    navItems: filteredNavItems,
  };
};
