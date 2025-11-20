import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export default function VerifyInvite() {
  const [status, setStatus] = useState<{ ok: boolean; msg: string }>({ ok: false, msg: "Verificando..." });
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const run = async () => {
      if (!token) { setStatus({ ok: false, msg: "Token ausente" }); return; }
      const { data, error } = await (supabase as any).functions.invoke('user-verify-invite', { body: { token } });
      if (error) setStatus({ ok: false, msg: error.message || "Falha ao verificar" });
      else setStatus({ ok: true, msg: `E-mail verificado para ${data?.email || ''}` });
    };
    run();
  }, []);

  return (
    <Layout>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Confirmação de E-mail</h1>
        <p className={status.ok ? "text-green-700" : "text-red-700"}>{status.msg}</p>
        <Button onClick={() => window.location.href = "/auth"}>Entrar</Button>
      </div>
    </Layout>
  );
}

