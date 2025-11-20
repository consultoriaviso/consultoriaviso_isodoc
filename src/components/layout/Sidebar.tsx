
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Menu } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useSidebar } from "@/providers/SidebarProvider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarNavigation } from "./SidebarNavigation";
import { AdminSidebarNavigation } from "./AdminSidebarNavigation";
import { useEffect, useState } from "react";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const { session } = useAuth();
  const { isCollapsed, toggleSidebar } = useSidebar();
  const [isMobile, setIsMobile] = useState(false);
  
  // Check if user is SaaS admin
  const isSaasAdmin = session?.email === "consultoriaviso@gmail.com";

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024 && !isCollapsed) {
        toggleSidebar();
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // On mobile, sidebar should be hidden by default
  const sidebarWidth = isMobile
    ? isCollapsed ? '0px' : '240px'
    : isCollapsed ? '60px' : '240px';

  return (
    <div
      className={cn(
        "relative z-20 pb-12 border-r transition-all duration-300 h-full",
        className
      )}
      style={{ width: sidebarWidth, minWidth: sidebarWidth }}
    >
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "absolute right-[-12px] top-3 z-10",
          isMobile && isCollapsed && "left-4 right-auto"
        )}
        onClick={toggleSidebar}
      >
        {isCollapsed ? (
          <Menu className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </Button>

      <div className={cn("space-y-4 py-4", isMobile && isCollapsed && "hidden")}>
        <div className="px-3 py-2">
          <h2
            className={cn(
              "mb-2 px-4 text-lg font-semibold tracking-tight transition-all duration-300",
              isCollapsed && "opacity-0"
            )}
          >
            {isSaasAdmin ? "Admin SaaS" : "Menu"}
          </h2>
          
          <ScrollArea className="h-[calc(100vh-100px)]">
            {isSaasAdmin ? (
              <AdminSidebarNavigation isCollapsed={isCollapsed} />
            ) : (
              <SidebarNavigation isCollapsed={isCollapsed} />
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
