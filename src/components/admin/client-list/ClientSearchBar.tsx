
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ClientSearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function ClientSearchBar({ searchTerm, onSearchChange }: ClientSearchBarProps) {
  return (
    <div className="mb-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou e-mail..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </div>
  );
}
