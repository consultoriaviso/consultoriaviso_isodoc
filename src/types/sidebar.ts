
// Helper type definitions for the sidebar navigation
export interface SidebarNavItem {
  icon: React.ComponentType;
  label: string;
  onClick: () => void;
  isCollapsed: boolean;
  variant?: "default" | "ghost" | "destructive";
  className?: string;
  isChild?: boolean;
}

export interface SidebarCategoryProps {
  icon: React.ComponentType;
  label: string;
  isCollapsed: boolean;
  children: React.ReactNode;
}
