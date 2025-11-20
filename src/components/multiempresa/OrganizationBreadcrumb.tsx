import React from 'react';
import { ChevronRight, Building2, Building } from 'lucide-react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { cn } from '@/lib/utils';

interface OrganizationBreadcrumbProps {
  className?: string;
}

export function OrganizationBreadcrumb({ className }: OrganizationBreadcrumbProps) {
  const { currentOrganization, currentCompany } = useOrganization();

  if (!currentOrganization) {
    return null;
  }

  return (
    <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <div className="flex items-center gap-1">
        <Building2 className="h-4 w-4" />
        <span>{currentOrganization.name}</span>
      </div>
      
      {currentCompany && (
        <>
          <ChevronRight className="h-4 w-4" />
          <div className="flex items-center gap-1">
            <Building className="h-4 w-4" />
            <span className="font-medium text-foreground">{currentCompany.nome_fantasia}</span>
            {currentCompany.region && (
              <span className="text-xs bg-muted px-2 py-1 rounded">
                {currentCompany.region}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}