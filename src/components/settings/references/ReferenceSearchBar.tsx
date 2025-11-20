
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface ReferenceSearchBarProps {
  searchQuery: string;
  onSearch: (query: string) => void;
}

export function ReferenceSearchBar({ searchQuery, onSearch }: ReferenceSearchBarProps) {
  return (
    <div className="relative mb-4">
      <div className="flex items-center space-x-2">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <Label htmlFor="search-references" className="sr-only">
            Buscar referências
          </Label>
          <Input
            id="search-references"
            placeholder="Buscar referências..."
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            className="h-9 pl-10"
            type="search"
          />
        </div>
      </div>
    </div>
  );
}
