
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReviewSettingsProps {
  needsReview: string;
  onNeedsReviewChange: (value: string) => void;
  reviewPeriod: string;
  onReviewPeriodChange: (value: string) => void;
  author: string;
}

export const ReviewSettings: React.FC<ReviewSettingsProps> = ({
  needsReview,
  onNeedsReviewChange,
  reviewPeriod,
  onReviewPeriodChange,
  author,
}) => {
  return (
    <>
      <div className="space-y-2">
        <Label>Necessita de Revisão?</Label>
        <Select
          value={needsReview}
          onValueChange={onNeedsReviewChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="yes">Sim</SelectItem>
            <SelectItem value="no">Não</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {needsReview === "yes" && (
        <div className="space-y-2">
          <Label>Prazo de Revisão (meses)</Label>
          <Input
            type="number"
            value={reviewPeriod}
            onChange={(e) => onReviewPeriodChange(e.target.value)}
            placeholder="Ex: 12"
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>Autor</Label>
        <Input
          value={author || ""}
          disabled
          className="bg-muted"
        />
      </div>
    </>
  );
};
