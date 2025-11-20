import { useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function BackupSettings() {
  const [clientId, setClientId] = useState<string | null>(null)
  const [backups, setBackups] = useState<Array<{ name: string; key: string }>>([])

  useEffect(() => {
    const resolveClient = async () => {
      try {
        // tenta obter client_id do profile
        const { data } = await supabase.from('profiles').select('client_id').limit(1).single()
        if (data?.client_id) setClientId(String(data.client_id))
      } catch (_) {}
    }
    resolveClient()
  }, [])

  const loadBackups = async () => {
    try {
      if (!clientId) return
      const resp = await (supabase as any).functions.invoke('client-backup-list', { body: { client_id: clientId } })
      const items = resp?.data?.backups || []
      setBackups(items)
    } catch (_) {}
  }

  useEffect(() => { loadBackups() }, [clientId])

  const handleBackup = async () => {
    try {
      if (!clientId) { toast.error('Cliente não identificado'); return }
      const resp = await (supabase as any).functions.invoke('client-backup-create', { body: { client_id: clientId } })
      if (resp?.data?.ok) {
        toast.success('Backup criado com sucesso')
        await loadBackups()
      } else {
        toast.error(resp?.data?.error || 'Falha ao criar backup')
      }
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao criar backup')
    }
  }

  const publicUrlBase = (supabase as any).storageUrl || ''

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Backup dos Dados</h2>
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">Crie um backup completo dos dados da sua empresa</div>
            <Button onClick={handleBackup}>Fazer backup agora</Button>
          </div>
          <div>
            <h3 className="text-sm font-medium mb-2">Backups recentes</h3>
            {backups.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum backup encontrado</p>
            ) : (
              <ul className="space-y-1">
                {backups.map(b => (
                  <li key={b.key} className="flex items-center justify-between">
                    <span>{b.name}</span>
                    <a href={`${publicUrlBase}/storage/v1/object/public/backups/${b.key}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">Baixar</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
