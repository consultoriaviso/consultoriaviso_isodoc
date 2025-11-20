
import React, { useState } from "react";
import { User, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/providers/AuthProvider";
import { Tooltip } from "@/components/ui/tooltip";
import { TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface AvatarSelectorProps {
  users: { id: string; username: string; role?: string }[];
  selectedUsers: string[];
  onUserSelect: (userId: string) => void;
  title: string;
  disabled?: boolean;
  currentUser?: boolean;
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  users,
  selectedUsers,
  onUserSelect,
  title,
  disabled = false,
  currentUser = false,
}) => {
  const { session } = useAuth();

  // Filter out already selected users for display clarity if needed
  const handleSelect = (userId: string) => {
    if (disabled) return;
    onUserSelect(userId);
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">{title}</h3>
      
      <div className="flex flex-wrap gap-3">
        {currentUser && session?.user_id && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "relative cursor-not-allowed",
                  )}
                >
                  <Avatar className="h-12 w-12 border-2 border-primary bg-primary/10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {session.username ? session.username.charAt(0).toUpperCase() : "V"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 rounded-full bg-primary p-0.5">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </div>
                  <span className="mt-1 block text-center text-xs font-medium">Você</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Você (criador do documento)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {users.map((user) => {
          const isSelected = selectedUsers.includes(user.id);
          return (
            <TooltipProvider key={user.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      "relative cursor-pointer transition-all duration-200",
                      disabled && "opacity-50 cursor-not-allowed",
                      isSelected && "scale-110"
                    )}
                    onClick={() => handleSelect(user.id)}
                  >
                    <Avatar className={cn(
                      "h-12 w-12 border-2", 
                      isSelected 
                        ? "border-primary" 
                        : "border-muted-foreground/20"
                    )}>
                      <AvatarFallback className={cn(
                        isSelected ? "bg-primary/10 text-primary" : "bg-muted"
                      )}>
                        {user.username ? user.username.charAt(0).toUpperCase() : "U"}
                      </AvatarFallback>
                    </Avatar>
                    {isSelected && (
                      <div className="absolute -bottom-1 -right-1 rounded-full bg-primary p-0.5">
                        <CheckCircle2 className="h-4 w-4 text-white" />
                      </div>
                    )}
                    <span className="mt-1 block text-center text-xs font-medium truncate max-w-[48px]">
                      {user.username}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{user.username}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}

        {users.length === 0 && (
          <div className="flex items-center justify-center p-4 rounded-md bg-muted text-muted-foreground w-full">
            <User className="h-4 w-4 mr-2" />
            <span className="text-sm">Nenhum usuário com permissão encontrado</span>
          </div>
        )}
      </div>
    </div>
  );
};
