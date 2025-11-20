
import { Card, CardContent } from "@/components/ui/card";
import { FileText, AlertTriangle, Users, ClipboardList, BarChart2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";

export const DashboardStats = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const clientId = (session as any)?.client_id as string | undefined;

  const [ncCount, setNcCount] = useState(0);
  const [docCount, setDocCount] = useState(0);
  const [indCount, setIndCount] = useState(0);
  const [audCount, setAudCount] = useState(0);
  const [userCount, setUserCount] = useState(1);

  useEffect(() => {
    let active = true;
    const fetchCounts = async () => {
      if (!clientId) { setNcCount(0); setDocCount(0); setIndCount(0); setAudCount(0); setUserCount(1); return; }
      try {
        const [nc, docs, inds, auds, users] = await Promise.all([
          supabase.from("non_conformities").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("status", "Aberta"),
          supabase.from("documents").select("id", { count: "exact", head: true }).eq("client_id", clientId),
          supabase.from("indicators").select("id", { count: "exact", head: true }).eq("client_id", clientId),
          supabase.from("audit_programs").select("id", { count: "exact", head: true }).eq("client_id", clientId),
          supabase.from("users_auth").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("active", true),
        ]);
        if (!active) return;
        setNcCount(nc.count || 0);
        setDocCount(docs.count || 0);
        setIndCount(inds.count || 0);
        setAudCount(auds.count || 0);
        setUserCount(users.count || 1);
      } catch {
        if (!active) return;
        setNcCount(0); setDocCount(0); setIndCount(0); setAudCount(0); setUserCount(1);
      }
    };
    fetchCounts();
    return () => { active = false; };
  }, [clientId]);

  const stats = [
    { title: "Não Conformidades", value: String(ncCount), description: "Abertas", icon: AlertTriangle, color: "text-yellow-500", bgColor: "bg-yellow-100", route: "/non-conformities" },
    { title: "Documentos",          value: String(docCount), description: "Ativos",  icon: FileText,     color: "text-blue-500",   bgColor: "bg-blue-100",  route: "/documents" },
    { title: "Indicadores",          value: String(indCount), description: "Monitorados", icon: BarChart2,   color: "text-green-500",  bgColor: "bg-green-100", route: "/indicators" },
    { title: "Auditorias",           value: String(audCount), description: "Programadas", icon: ClipboardList,color: "text-purple-500", bgColor: "bg-purple-100", route: "/audits" },
    { title: "Usuários",             value: String(userCount), description: "Ativos",  icon: Users,        color: "text-indigo-500", bgColor: "bg-indigo-100", route: "/users" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {stats.map((stat, index) => (
        <Card 
          key={index}
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => navigate(stat.route)}
        >
          <CardContent className="p-6 flex items-center space-x-4">
            <div className={`p-2 rounded-full ${stat.bgColor}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </p>
              <div className="flex items-baseline space-x-2">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
