
import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, X, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

export type OptionType = {
  id: string;
  username: string;
};

interface MultiSelectProps {
  options: OptionType[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  creatable?: boolean;
  className?: string;
}

export function MultiSelect({
  options = [], // Ensure options is always an array
  value = [], // Ensure value is always an array
  onChange,
  placeholder = "Selecionar itens...",
  creatable = false,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  // Ensure options and value are always arrays
  const safeOptions = Array.isArray(options) ? options : [];
  const safeValue = Array.isArray(value) ? value : [];

  // Early return with a fallback UI if options is null or undefined
  if (!options) {
    return (
      <div className={cn("border border-input px-3 py-2 text-sm rounded-md", className)}>
        <div className="flex gap-1 flex-wrap">
          <span className="text-muted-foreground">Carregando...</span>
        </div>
      </div>
    );
  }

  // Create a map for easy lookup of options by ID
  const valueMap = React.useMemo(() => {
    const map = new Map<string, OptionType>();
    if (!Array.isArray(safeOptions)) return map;
    
    safeOptions.forEach((option) => {
      if (option && typeof option === 'object' && 'id' in option) {
        map.set(option.id, option);
      }
    });
    return map;
  }, [safeOptions]);

  // Get selected options based on the IDs in value
  const selectedOptions = React.useMemo(() => {
    if (!Array.isArray(safeValue)) return [];
    
    return safeValue
      .map((id) => valueMap.get(id))
      .filter(Boolean) as OptionType[];
  }, [safeValue, valueMap]);

  const handleSelect = React.useCallback(
    (id: string) => {
      if (!Array.isArray(safeValue)) {
        onChange([id]);
        return;
      }
      
      if (safeValue.includes(id)) {
        onChange(safeValue.filter((v) => v !== id));
      } else {
        onChange([...safeValue, id]);
      }
    },
    [safeValue, onChange]
  );

  const handleRemove = React.useCallback(
    (id: string) => {
      if (!Array.isArray(safeValue)) {
        onChange([]);
        return;
      }
      
      onChange(safeValue.filter((v) => v !== id));
    },
    [safeValue, onChange]
  );

  const handleClear = React.useCallback(() => {
    onChange([]);
  }, [onChange]);

  // Filter options based on search
  const filteredOptions = React.useMemo(() => {
    if (!search || !Array.isArray(safeOptions)) return safeOptions;
    
    return safeOptions.filter((option) =>
      option && option.username && option.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [safeOptions, search]);

  // Handle creation of a new option
  const handleCreate = React.useCallback(() => {
    if (creatable && search && !safeOptions.some(o => o && o.username === search)) {
      const newOption = {
        id: `new-${Date.now()}`,
        username: search
      };
      
      onChange([...safeValue, newOption.id]);
      setSearch("");
    }
  }, [creatable, search, safeOptions, safeValue, onChange]);

  return (
    <div className={cn("space-y-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            type="button"
          >
            {selectedOptions && selectedOptions.length > 0
              ? `${selectedOptions.length} selecionado${selectedOptions.length > 1 ? 's' : ''}`
              : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 min-w-[240px] max-h-[300px] overflow-y-auto z-50 bg-white">
          <Command>
            <CommandInput 
              placeholder="Procurar..." 
              onValueChange={setSearch}
              value={search}
              className="h-9"
            />
            <CommandEmpty>
              {creatable ? (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mx-auto my-2" 
                  onClick={handleCreate}
                  type="button"
                >
                  Criar "{search}"
                </Button>
              ) : (
                "Nenhum item encontrado"
              )}
            </CommandEmpty>
            <CommandGroup className="overflow-hidden">
              {filteredOptions && filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  option && (
                    <CommandItem
                      key={option.id}
                      value={option.id}
                      onSelect={() => handleSelect(option.id)}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          safeValue.includes(option.id) ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {option.username || "Usuário sem nome"}
                    </CommandItem>
                  )
                ))
              ) : (
                <div className="py-2 px-4 text-sm text-muted-foreground">
                  Nenhum usuário disponível
                </div>
              )}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Display selected items */}
      {selectedOptions && selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {selectedOptions.map((option) => (
            option && (
              <Badge
                key={option.id}
                variant="secondary"
                className="px-2 py-1 flex items-center space-x-1"
              >
                <span>{option.username || "Usuário sem nome"}</span>
                <X
                  className="h-3 w-3 cursor-pointer ml-1"
                  onClick={() => handleRemove(option.id)}
                />
              </Badge>
            )
          ))}
          {selectedOptions.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={handleClear}
              type="button"
            >
              Limpar todos
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
