
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building, Settings, Share2 } from "lucide-react";
import { SidebarItem } from "./SidebarItem";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/AuthProvider";

interface ConfigMenuProps {
  isCollapsed: boolean;
}

export function ConfigMenu({ isCollapsed }: ConfigMenuProps) {
  const [configExpanded, setConfigExpanded] = useState(false);
  const navigate = useNavigate();
  const { session } = useAuth();

  const toggleConfigMenu = () => {
    setConfigExpanded(!configExpanded);
  };

  if (isCollapsed) {
    return (
      <SidebarItem
        icon={Settings}
        label="Configurações"
        onClick={() => navigate("/settings")}
        isCollapsed={isCollapsed}
      />
    );
  }

  return (
    <div>
      <Button
        variant="ghost"
        className="w-full justify-start"
        onClick={toggleConfigMenu}
      >
        <Settings className="mr-2 h-4 w-4" />
        Configurações
      </Button>
      
      {configExpanded && (
        <div className="ml-6 space-y-1 mt-1">
          <Button
            variant="ghost"
            className="w-full justify-start text-sm"
            onClick={() => navigate("/settings")}
          >
            <Building className="mr-2 h-3.5 w-3.5" />
            Configuração da Empresa
          </Button>
          {session?.role === 'partner' && (
            <Button
              variant="ghost"
              className="w-full justify-start text-sm"
              onClick={() => navigate("/partner/embed-settings")}
            >
              <Share2 className="mr-2 h-3.5 w-3.5" />
              Integração com Site
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
