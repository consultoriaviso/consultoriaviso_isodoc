
import { useAuth } from "@/providers/AuthProvider";
import { UserProfileMenu } from "./UserProfileMenu";
import { ConfigMenu } from "./ConfigMenu";
import { NotificationIndicator } from "./NotificationIndicator";
import { useNavigate } from "react-router-dom";
import { ClientLogo } from "./ClientLogo";
import { Logo } from "./Logo";

export const Navbar = () => {
  const { session } = useAuth();
  const navigate = useNavigate();
  
  // Check if user is admin SaaS
  const isSaasAdmin = session?.email === "consultoriaviso@gmail.com";
  
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          {isSaasAdmin ? (
            <>
              <Logo size="md" />
              <button 
                onClick={() => navigate("/admin")}
                className="text-xl font-semibold text-primary ml-4 hover:text-primary/80 transition-colors"
              >
                Painel Administrativo SaaS
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <ClientLogo size="md" />
            </div>
          )}
        </div>
        {session && (
          <div className="flex items-center gap-2">
            <NotificationIndicator />
            <ConfigMenu isCollapsed={false} />
            <UserProfileMenu />
          </div>
        )}
      </div>
    </header>
  );
};
