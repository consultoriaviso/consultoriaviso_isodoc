
import { Brain, Trash, Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/management-review/Spinner";

interface AITextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onAIProcess: () => Promise<void>;
  onClear: () => void;
  aiResult: string;
  isLoading: boolean;
  readOnly?: boolean;
  placeholder?: string;
  rows?: number;
}

export function AITextField({
  label,
  value,
  onChange,
  onAIProcess,
  onClear,
  aiResult,
  isLoading,
  readOnly = false,
  placeholder = "Digite aqui...",
  rows = 4
}: AITextFieldProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </label>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onAIProcess}
            disabled={isLoading || !value}
            title="Processar com IA"
          >
            {isLoading ? <Spinner className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
          </Button>
          {aiResult && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onClear}
              title="Limpar resultado da IA"
            >
              <Trash className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        readOnly={readOnly}
        className="resize-none"
      />
      
      {aiResult && (
        <div className="mt-2 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Resultado IA
            </label>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(!isEditing)}
              title={isEditing ? "Salvar" : "Editar manualmente"}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
          <Textarea
            value={aiResult}
            onChange={(e) => onChange(e.target.value)}
            className="bg-blue-50 resize-none"
            rows={3}
            readOnly={!isEditing}
          />
        </div>
      )}
    </div>
  );
}
