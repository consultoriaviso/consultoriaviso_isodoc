import { Navbar } from "@/components/layout/Navbar";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";

export default function SchedulesPage() {
  const [reportClientId, setReportClientId] = useState("");
  const [reports, setReports] = useState<Array<{ name: string; key: string; url?: string }>>([]);
  const runBackupScheduler = async () => {
    try {
      const resp = await (supabase as any).functions.invoke('client-backup-scheduler', { body: {} })
      const { processed, ok, fail } = resp?.data || {}
      toast.success(`Backup agendado executado: ${ok||0} ok, ${fail||0} falhas (de ${processed||0})`)
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao executar backup agendado')
    }
  }

  const runRestoreTestReport = async () => {
    try {
      const resp = await (supabase as any).functions.invoke('client-restore-test-report', { body: {} })
      const total = Array.isArray(resp?.data?.reports) ? resp.data.reports.length : 0
      toast.success(`Relatório de teste gerado para ${total} clientes`)
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao gerar relatório de teste de restauração')
    }
  }

  const loadReports = async () => {
    try {
      if (!reportClientId) { toast.error('Informe o Client ID'); return }
      const { data, error } = await (supabase as any).storage.from('backups').list(reportClientId, { limit: 100, search: 'restore-test-' })
      if (error) { toast.error(error.message); return }
      const items = (data || []).map((d: any) => ({ name: d.name, key: `${reportClientId}/${d.name}` }))
      // criar URLs assinadas para download (válidas por 10 minutos)
      const withUrls: Array<{ name: string; key: string; url?: string }> = []
      for (const it of items) {
        try {
          const { data: signed } = await (supabase as any).storage.from('backups').createSignedUrl(it.key, 600)
          withUrls.push({ ...it, url: signed?.signedUrl })
        } catch (_) {
          withUrls.push(it)
        }
      }
      setReports(withUrls)
      toast.success(`${withUrls.length} relatórios encontrados`)
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao carregar relatórios')
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <AdminSidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => window.location.assign('/dashboard')} className="text-muted-foreground hover:text-foreground flex items-center">
                <span className="mr-2">◀</span> Voltar ao Painel de Controle
              </button>
              <div></div>
            </div>
            <h1 className="text-2xl font-bold mb-6">Agendamentos</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Backup Semanal</CardTitle>
                  <CardDescription>Executa backup para todos os clientes ativos. Recomenda-se cron: 0 3 * * 1</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">Função: client-backup-scheduler</div>
                  <Button onClick={runBackupScheduler}>Executar agora</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Relatório Mensal de Teste de Restauração</CardTitle>
                  <CardDescription>Valida backups e gera relatório. Recomenda-se cron: 0 4 1 * *</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">Função: client-restore-test-report</div>
                  <Button onClick={runRestoreTestReport}>Executar agora</Button>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Relatórios Gerados</CardTitle>
                  <CardDescription>Liste e baixe relatórios de teste de restauração por Client ID</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Input placeholder="uuid do cliente" value={reportClientId} onChange={e=> setReportClientId(e.target.value)} />
                    <Button onClick={loadReports}>Carregar</Button>
                  </div>
                  {reports.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhum relatório</p>
                  ) : (
                    <div className="space-y-2">
                      {reports.map(r => (
                        <div key={r.key} className="flex items-center justify-between">
                          <span>{r.name}</span>
                          {r.url ? (
                            <a href={r.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">Baixar</a>
                          ) : (
                            <span className="text-sm text-muted-foreground">sem URL</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  )
}
