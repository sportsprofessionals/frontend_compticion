export interface Permission {
  id: string;
  name: string;
  description: string;
  icon: string;
  category:
    | "users"
    | "venues"
    | "tournaments"
    | "teams"
    | "matches"
    | "reports"
    | "system";
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NavItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  permission: string;
  category: string;
}

// Todas las funcionalidades disponibles con permisos granulares
export const PERMISSIONS: Permission[] = [
  // === USUARIOS ===
  // Ver usuarios
  {
    id: "view_users",
    name: "Ver usuarios",
    description: "Ver la lista de usuarios del sistema",
    icon: "Eye",
    category: "users",
  },
  // Crear usuarios
  {
    id: "create_users",
    name: "Crear usuarios",
    description: "Crear nuevos usuarios en el sistema",
    icon: "UserPlus",
    category: "users",
  },
  // Gestionar usuarios (editar/eliminar)
  {
    id: "manage_users",
    name: "Gestionar usuarios",
    description: "Editar y eliminar usuarios del sistema",
    icon: "Users",
    category: "users",
  },

  // === ROLES ===
  // Ver roles
  {
    id: "view_roles",
    name: "Ver roles",
    description: "Ver la lista de roles del sistema",
    icon: "Eye",
    category: "users",
  },
  // Crear roles
  {
    id: "create_roles",
    name: "Crear roles",
    description: "Crear nuevos roles en el sistema",
    icon: "ShieldPlus",
    category: "users",
  },
  // Gestionar roles (editar/eliminar)
  {
    id: "manage_roles",
    name: "Gestionar roles",
    description: "Editar y eliminar roles del sistema",
    icon: "Shield",
    category: "users",
  },

  // === SEDES ===
  // Ver sedes
  {
    id: "view_venues",
    name: "Ver sedes",
    description: "Ver la lista de sedes deportivas",
    icon: "Eye",
    category: "venues",
  },
  // Crear sedes
  {
    id: "create_venues",
    name: "Crear sedes",
    description: "Crear nuevas sedes deportivas",
    icon: "MapPinPlus",
    category: "venues",
  },
  // Gestionar sedes (editar/eliminar)
  {
    id: "manage_venues",
    name: "Gestionar sedes",
    description: "Editar y eliminar sedes deportivas",
    icon: "MapPin",
    category: "venues",
  },

  // === TORNEOS ===
  // Ver torneos
  {
    id: "view_tournaments",
    name: "Ver torneos",
    description: "Ver la lista de torneos",
    icon: "Eye",
    category: "tournaments",
  },
  // Crear torneos
  {
    id: "create_tournaments",
    name: "Crear torneos",
    description: "Crear nuevos torneos",
    icon: "TrophyPlus",
    category: "tournaments",
  },
  // Gestionar torneos (editar/eliminar)
  {
    id: "manage_tournaments",
    name: "Gestionar torneos",
    description: "Editar y eliminar torneos",
    icon: "Trophy",
    category: "tournaments",
  },

  // === EQUIPOS ===
  // Ver equipos
  {
    id: "view_teams",
    name: "Ver equipos",
    description: "Ver la lista de equipos deportivos",
    icon: "Eye",
    category: "teams",
  },
  // Crear equipos
  {
    id: "create_teams",
    name: "Crear equipos",
    description: "Crear nuevos equipos deportivos",
    icon: "UsersPlus",
    category: "teams",
  },
  // Gestionar equipos (editar/eliminar)
  {
    id: "manage_teams",
    name: "Gestionar equipos",
    description: "Editar y eliminar equipos deportivos",
    icon: "Users",
    category: "teams",
  },

  // === PARTIDOS Y ARBITRAJE ===
  // Ver partidos
  {
    id: "view_matches",
    name: "Ver partidos",
    description: "Ver información de partidos",
    icon: "Eye",
    category: "matches",
  },
  // Asignar árbitros
  {
    id: "assign_referees",
    name: "Asignar árbitros",
    description: "Asignar árbitros a partidos",
    icon: "UserCheck",
    category: "matches",
  },
  // Subir resultados
  {
    id: "upload_results",
    name: "Subir resultados",
    description: "Cargar resultados de partidos",
    icon: "Target",
    category: "matches",
  },
  // Reportar incidentes
  {
    id: "report_incidents",
    name: "Reportar incidentes",
    description: "Reportar incidentes durante partidos",
    icon: "AlertTriangle",
    category: "matches",
  },

  // === REPORTES Y ESTADÍSTICAS ===
  // Ver calendarios
  {
    id: "view_calendars",
    name: "Ver calendarios",
    description: "Consultar calendarios de partidos",
    icon: "Calendar",
    category: "reports",
  },
  // Ver estadísticas
  {
    id: "view_statistics",
    name: "Ver estadísticas",
    description: "Consultar estadísticas y reportes",
    icon: "BarChart3",
    category: "reports",
  },

  // === CONFIGURACIÓN DEL SISTEMA ===
  // Configuración del sistema
  {
    id: "system_config",
    name: "Configuración del sistema",
    description: "Configurar parámetros del sistema",
    icon: "Settings",
    category: "system",
  },
  // Páginas públicas
  {
    id: "manage_public_pages",
    name: "Administrar páginas públicas",
    description: "Gestionar contenido de páginas públicas de sedes",
    icon: "Globe",
    category: "system",
  },
  // Ver páginas públicas
  {
    id: "view_public_pages",
    name: "Ver páginas públicas",
    description: "Ver páginas públicas de sedes",
    icon: "Eye",
    category: "system",
  },
  // Crear páginas públicas
  {
    id: "create_public_pages",
    name: "Crear páginas públicas",
    description: "Crear páginas públicas para sedes",
    icon: "GlobePlus",
    category: "system",
  },
  // Editar páginas públicas
  {
    id: "edit_public_pages",
    name: "Editar páginas públicas",
    description: "Editar contenido de páginas públicas",
    icon: "Edit3",
    category: "system",
  },
  // Eliminar páginas públicas
  {
    id: "delete_public_pages",
    name: "Eliminar páginas públicas",
    description: "Eliminar páginas públicas de sedes",
    icon: "Trash2",
    category: "system",
  },

  // === PERMISOS ADICIONALES ===
  // Eliminar usuarios
  {
    id: "delete_users",
    name: "Eliminar usuarios",
    description: "Eliminar usuarios del sistema",
    icon: "UserMinus",
    category: "users",
  },
  // Eliminar sedes
  {
    id: "delete_venues",
    name: "Eliminar sedes",
    description: "Eliminar sedes deportivas",
    icon: "MapPinMinus",
    category: "venues",
  },
  // Eliminar torneos
  {
    id: "delete_tournaments",
    name: "Eliminar torneos",
    description: "Eliminar torneos del sistema",
    icon: "TrophyMinus",
    category: "tournaments",
  },
  // Eliminar equipos
  {
    id: "delete_teams",
    name: "Eliminar equipos",
    description: "Eliminar equipos deportivos",
    icon: "UsersMinus",
    category: "teams",
  },
  // Eliminar roles
  {
    id: "delete_roles",
    name: "Eliminar roles",
    description: "Eliminar roles del sistema",
    icon: "ShieldMinus",
    category: "users",
  },

  // === TIPOS DE DOCUMENTO ===
  // Ver tipos de documento
  {
    id: "view_document_types",
    name: "Ver tipos de documento",
    description: "Ver tipos de documento del sistema",
    icon: "Eye",
    category: "system",
  },
  // Crear tipos de documento
  {
    id: "create_document_types",
    name: "Crear tipos de documento",
    description: "Crear nuevos tipos de documento",
    icon: "FilePlus",
    category: "system",
  },
  // Gestionar tipos de documento
  {
    id: "manage_document_types",
    name: "Gestionar tipos de documento",
    description: "Editar tipos de documento",
    icon: "FileText",
    category: "system",
  },
  // Eliminar tipos de documento
  {
    id: "delete_document_types",
    name: "Eliminar tipos de documento",
    description: "Eliminar tipos de documento",
    icon: "FileMinus",
    category: "system",
  },

  // === TIPOS DE DEPORTE ===
  // Ver tipos de deporte
  {
    id: "view_sport_types",
    name: "Ver tipos de deporte",
    description: "Ver tipos de deporte del sistema",
    icon: "Eye",
    category: "system",
  },
  // Crear tipos de deporte
  {
    id: "create_sport_types",
    name: "Crear tipos de deporte",
    description: "Crear nuevos tipos de deporte",
    icon: "TargetPlus",
    category: "system",
  },
  // Gestionar tipos de deporte
  {
    id: "manage_sport_types",
    name: "Gestionar tipos de deporte",
    description: "Editar tipos de deporte",
    icon: "Target",
    category: "system",
  },
  // Eliminar tipos de deporte
  {
    id: "delete_sport_types",
    name: "Eliminar tipos de deporte",
    description: "Eliminar tipos de deporte",
    icon: "TargetMinus",
    category: "system",
  },

  // === DASHBOARD Y ESTADÍSTICAS ===
  // Ver dashboard
  {
    id: "view_dashboard",
    name: "Ver dashboard",
    description: "Acceder al dashboard principal",
    icon: "BarChart3",
    category: "reports",
  },
  // Ver partidos de árbitro
  {
    id: "view_referee_matches",
    name: "Ver partidos de árbitro",
    description: "Ver partidos asignados como árbitro",
    icon: "Eye",
    category: "matches",
  },
  // Subir resultados de partidos
  {
    id: "upload_match_results",
    name: "Subir resultados de partidos",
    description: "Cargar resultados de partidos asignados",
    icon: "Target",
    category: "matches",
  },
  // Ver calendario
  {
    id: "view_calendar",
    name: "Ver calendario",
    description: "Ver calendario de partidos",
    icon: "Calendar",
    category: "reports",
  },
];

// Items de navegación
export const NAV_ITEMS: NavItem[] = [
  {
    id: "users",
    name: "Gestionar usuarios",
    path: "/dashboard/usuarios",
    icon: "Users",
    permission: "manage_users",
    category: "Usuarios",
  },
  {
    id: "venues",
    name: "Gestionar sedes",
    path: "/dashboard/venues",
    icon: "MapPin",
    permission: "manage_venues",
    category: "Sedes",
  },
  {
    id: "tournaments",
    name: "Torneos",
    path: "/dashboard/tournaments",
    icon: "Trophy",
    permission: "manage_tournaments",
    category: "Competiciones",
  },
  {
    id: "teams",
    name: "Equipos",
    path: "/dashboard/equipos",
    icon: "Shield",
    permission: "view_teams",
    category: "Competiciones",
  },
  {
    id: "referees",
    name: "Árbitros",
    path: "/dashboard/referees",
    icon: "UserCheck",
    permission: "assign_referees",
    category: "Partidos",
  },
  {
    id: "results",
    name: "Resultados",
    path: "/dashboard/results",
    icon: "Target",
    permission: "upload_results",
    category: "Partidos",
  },
  {
    id: "incidents",
    name: "Incidencias",
    path: "/dashboard/incidents",
    icon: "AlertTriangle",
    permission: "report_incidents",
    category: "Reportes",
  },
  {
    id: "calendar",
    name: "Calendario",
    path: "/dashboard/calendar",
    icon: "Calendar",
    permission: "view_calendars",
    category: "Reportes",
  },
  {
    id: "statistics",
    name: "Estadísticas",
    path: "/dashboard/statistics",
    icon: "BarChart3",
    permission: "view_statistics",
    category: "Reportes",
  },
  {
    id: "settings",
    name: "Configuración",
    path: "/dashboard/settings",
    icon: "Settings",
    permission: "system_config",
    category: "Sistema",
  },
];
