
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Menu } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useSidebar } from "@/providers/SidebarProvider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AdminSidebarNavigation } from "./AdminSidebarNavigation";

interface AdminSidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function AdminSidebar({ className }: AdminSidebarProps) {
  const { session } = useAuth();
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <div
      className={cn(
        "relative pb-12 border-r transition-all duration-300",
        isCollapsed ? "w-[60px]" : "w-[240px]",
        className
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-[-12px] top-3 z-10"
        onClick={toggleSidebar}
      >
        {isCollapsed ? (
          <Menu className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </Button>

      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2
            className={cn(
              "mb-2 px-4 text-lg font-semibold tracking-tight transition-all duration-300",
              isCollapsed && "opacity-0"
            )}
          >
            Admin
          </h2>
          
          <ScrollArea className="h-[calc(100vh-100px)]">
            <AdminSidebarNavigation isCollapsed={isCollapsed} />
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
