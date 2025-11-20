
import { useState } from "react";
import { ChevronDown, ChevronRight, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarCategoryProps {
  icon: LucideIcon;
  label: string;
  isCollapsed: boolean;
  children: React.ReactNode;
}

export function SidebarCategory({
  icon: Icon,
  label,
  isCollapsed,
  children,
}: SidebarCategoryProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="space-y-1">
      <Button
        variant="ghost"
        className={cn(
          "w-full justify-start",
          isExpanded && "font-semibold bg-accent"
        )}
        onClick={toggleExpand}
      >
        <Icon className="h-4 w-4 flex-shrink-0 mr-2" />
        {!isCollapsed && (
          <>
            <span className="truncate">{label}</span>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 ml-auto" />
            ) : (
              <ChevronRight className="h-4 w-4 ml-auto" />
            )}
          </>
        )}
      </Button>
      
      {isExpanded && !isCollapsed && (
        <div className="pl-6 space-y-1">
          {children}
        </div>
      )}
    </div>
  );
}
