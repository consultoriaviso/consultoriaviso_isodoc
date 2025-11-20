
import * as React from "react";
import { X, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Command, CommandGroup, CommandItem } from "@/components/ui/command";
import { Command as CommandPrimitive } from "cmdk";

export type Option = {
  value: string;
  label: string;
};

interface MultiSelectProps {
  options: Option[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Selecione opções",
  className,
  disabled = false,
}: MultiSelectProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");

  // Garantir que as opções e valores selecionados são arrays
  const safeOptions = Array.isArray(options) ? options : [];
  const safeSelected = Array.isArray(selected) ? selected : [];

  const handleUnselect = React.useCallback((option: string) => {
    onChange(safeSelected.filter((s) => s !== option));
  }, [safeSelected, onChange]);

  const handleKeyDown = React.useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    const input = inputRef.current;
    if (input) {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (input.value === "" && safeSelected.length > 0) {
          const newSelected = [...safeSelected];
          newSelected.pop();
          onChange(newSelected);
        }
      }
      if (e.key === "Escape") {
        input.blur();
      }
    }
  }, [safeSelected, onChange]);

  // Filter out already selected items and ensure no undefined values
  const selectableOptions = React.useMemo(() => {
    if (!Array.isArray(safeOptions)) return [];
    
    // Verificar se cada opção é válida (tem value e label)
    const validOptions = safeOptions.filter(option => 
      option && typeof option === 'object' && 'value' in option && 'label' in option
    );
    
    // Filtrar opções já selecionadas
    return validOptions.filter(option => !safeSelected.includes(option.value));
  }, [safeOptions, safeSelected]);

  // Selected options for display
  const selectedOptions = React.useMemo(() => {
    return safeOptions.filter(option => 
      safeSelected.includes(option.value)
    );
  }, [safeOptions, safeSelected]);

  return (
    <Command
      onKeyDown={handleKeyDown}
      className="overflow-visible bg-white"
    >
      <div
        className={`group border border-input px-3 py-2 text-sm ring-offset-background rounded-md flex items-center ${!disabled ? 'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2' : 'opacity-70'}`}
        onClick={() => !disabled && setOpen(true)}
      >
        <div className="flex gap-1 flex-wrap flex-1">
          {selectedOptions.length > 0 ? (
            selectedOptions.map((option) => (
              <Badge key={option.value} variant="secondary">
                {option.label}
                {!disabled && (
                  <button
                    className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleUnselect(option.value);
                      }
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnselect(option.value);
                    }}
                    type="button"
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </button>
                )}
              </Badge>
            ))
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <CommandPrimitive.Input
            ref={inputRef}
            value={inputValue}
            onValueChange={setInputValue}
            onBlur={() => setOpen(false)}
            onFocus={() => !disabled && setOpen(true)}
            className="ml-2 bg-transparent outline-none placeholder:text-muted-foreground flex-1 hidden"
            disabled={disabled}
          />
        </div>
        <ChevronDown className="h-4 w-4 text-muted-foreground ml-auto" />
      </div>
      <div className="relative mt-2">
        {open && !disabled && selectableOptions.length > 0 && (
          <div className="absolute w-full z-50 top-0 rounded-md border bg-white text-popover-foreground shadow-md outline-none animate-in">
            <CommandGroup className="h-full overflow-auto max-h-60">
              {selectableOptions.map((option) => (
                <CommandItem
                  key={option.value}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onSelect={() => {
                    onChange([...safeSelected, option.value]);
                    setInputValue("");
                    setOpen(false);
                  }}
                  className="cursor-pointer hover:bg-gray-100"
                  value={option.value}
                >
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </div>
        )}
      </div>
    </Command>
  );
}
