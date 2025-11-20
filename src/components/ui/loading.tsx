
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface LoadingProps {
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({ className }) => {
  return (
    <div className={`flex flex-col items-center justify-center space-y-4 ${className || ''}`}>
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      <p className="text-muted-foreground">Carregando...</p>
    </div>
  );
};

export const TableLoading = () => {
  return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-full rounded-md" />
      <Skeleton className="h-8 w-full rounded-md" />
      <Skeleton className="h-8 w-full rounded-md" />
      <Skeleton className="h-8 w-full rounded-md" />
      <Skeleton className="h-8 w-full rounded-md" />
    </div>
  );
};

export const CardLoading = () => {
  return (
    <div className="rounded-lg border p-4 space-y-4">
      <Skeleton className="h-8 w-1/3 rounded-md" />
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-8 w-1/4 rounded-md" />
    </div>
  );
};
