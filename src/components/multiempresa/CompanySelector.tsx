import React from 'react';
import { 
  Building2, 
  ChevronDown, 
  Building, 
  MapPin,
  Users,
  CheckCircle
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useOrganization } from '@/contexts/OrganizationContext';
import { cn } from '@/lib/utils';

interface CompanySelectorProps {
  className?: string;
}

export function CompanySelector({ className }: CompanySelectorProps) {
  const {
    currentOrganization,
    currentCompany,
    userOrganizations,
    companyHierarchy,
    switchOrganization,
    switchCompany,
    isLoading
  } = useOrganization();

  if (isLoading || !currentOrganization) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md">
          <Building2 className="h-4 w-4 animate-pulse" />
          <span className="text-sm text-muted-foreground">Carregando...</span>
        </div>
      </div>
    );
  }

  const getCompanyTypeIcon = (type: string) => {
    switch (type) {
      case 'headquarters':
        return <Building className="h-3 w-3" />;
      case 'subsidiary':
        return <Building2 className="h-3 w-3" />;
      case 'branch':
        return <MapPin className="h-3 w-3" />;
      default:
        return <Building className="h-3 w-3" />;
    }
  };

  const getCompanyTypeLabel = (type: string) => {
    switch (type) {
      case 'headquarters':
        return 'Matriz';
      case 'subsidiary':
        return 'Filial';
      case 'branch':
        return 'Unidade';
      default:
        return 'Empresa';
    }
  };

  const getCurrentOrganizationData = () => {
    return userOrganizations.find(org => org.organization_id === currentOrganization?.id);
  };

  const orgData = getCurrentOrganizationData();

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="outline" 
            className="flex items-center gap-2 min-w-[200px] justify-between hover:bg-accent/50"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              {getCompanyTypeIcon(currentCompany?.company_type || 'headquarters')}
              <div className="flex flex-col items-start min-w-0">
                <span className="text-sm font-medium truncate max-w-[120px]">
                  {currentCompany?.nome_fantasia || 'Selecionar Empresa'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {currentOrganization.name}
                </span>
              </div>
              {currentCompany?.region && (
                <Badge variant="secondary" className="text-xs">
                  {currentCompany.region}
                </Badge>
              )}
            </div>
            <ChevronDown className="h-4 w-4 shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="start" className="w-[320px]">
          {/* Organizações */}
          <DropdownMenuLabel className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Organizações
          </DropdownMenuLabel>
          
          {userOrganizations.map((org) => (
            <DropdownMenuItem
              key={org.organization_id}
              onClick={() => switchOrganization(org.organization_id)}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                <div className="flex flex-col">
                  <span className="font-medium">{org.organization_name}</span>
                  <span className="text-xs text-muted-foreground">
                    {org.companies.length} empresas • {org.access_level}
                  </span>
                </div>
              </div>
              {currentOrganization?.id === org.organization_id && (
                <CheckCircle className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator />

          {/* Empresas da organização atual */}
          <DropdownMenuLabel className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Empresas - {currentOrganization.name}
          </DropdownMenuLabel>

          {companyHierarchy.length === 0 ? (
            <DropdownMenuItem disabled>
              <span className="text-muted-foreground">Nenhuma empresa encontrada</span>
            </DropdownMenuItem>
          ) : (
            companyHierarchy.map((company) => {
              const isSelected = currentCompany?.id === company.company_id;
              const indentation = company.level * 16;
              
              return (
                <DropdownMenuItem
                  key={company.company_id}
                  onClick={() => switchCompany(company.company_id)}
                  className="flex items-center justify-between"
                  style={{ paddingLeft: `${12 + indentation}px` }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {getCompanyTypeIcon(company.company_type)}
                    <div className="flex flex-col min-w-0">
                      <span className={cn(
                        "truncate",
                        isSelected ? "font-medium" : "font-normal"
                      )}>
                        {company.company_name}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={company.company_type === 'headquarters' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {getCompanyTypeLabel(company.company_type)}
                        </Badge>
                        {company.region && (
                          <Badge variant="outline" className="text-xs">
                            {company.region}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                  )}
                </DropdownMenuItem>
              );
            })
          )}

          {orgData && ['admin', 'master'].includes(orgData.access_level) && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Building2 className="h-4 w-4 mr-2" />
                Gerenciar Empresas
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}