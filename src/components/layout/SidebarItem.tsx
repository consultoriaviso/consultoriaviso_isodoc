
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  isCollapsed: boolean;
  variant?: "default" | "ghost" | "destructive";
  className?: string;
  isChild?: boolean;
}

export function SidebarItem({
  icon: Icon,
  label,
  onClick,
  isCollapsed,
  variant = "ghost",
  className = "",
  isChild = false,
}: SidebarItemProps) {
  const itemContent = (
    <>
      <Icon className={cn("h-4 w-4 flex-shrink-0", !isCollapsed && !isChild && "mr-2", isChild && "mr-2")} />
      {!isCollapsed && <span className="truncate">{label}</span>}
    </>
  );

  if (isCollapsed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={variant}
              className={cn("w-full justify-center", className)}
              onClick={onClick}
            >
              <Icon className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Button
      variant={variant}
      className={cn(
        "w-full justify-start",
        isChild && "py-1.5 h-auto font-normal",
        className
      )}
      onClick={onClick}
    >
      {itemContent}
    </Button>
  );
}
