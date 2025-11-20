
import React from "react";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { useProfile } from "@/hooks/useProfile";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { TooltipProvider } from "@/components/ui/tooltip";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { profile, isLoading } = useProfile();

  console.log("Layout rendering, profile loading:", isLoading);

  // Remove loading state since useProfile now returns immediately
  console.log("Profile loaded:", profile ? "Has profile" : "No profile");

  return (
    <SidebarProvider>
      <TooltipProvider>
        <div className="flex flex-col lg:flex-row h-screen overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Navbar />
            <main className="flex-1 overflow-y-auto bg-background px-6 py-6">
              {children}
            </main>
          </div>
        </div>
      </TooltipProvider>
    </SidebarProvider>
  );
}
