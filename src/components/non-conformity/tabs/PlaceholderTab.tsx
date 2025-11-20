
import React from "react";

interface PlaceholderTabProps {
  title: string;
}

export function PlaceholderTab({ title }: PlaceholderTabProps) {
  return (
    <div className="p-4 text-center text-muted-foreground">
      Conteúdo da {title} será implementado na próxima fase
    </div>
  );
}
