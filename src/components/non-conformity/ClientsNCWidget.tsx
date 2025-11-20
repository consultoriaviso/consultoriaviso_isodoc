import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

export function ClientsNCWidget() {
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        // Try grouping by related_client_id if column exists
        const { data, error } = await supabase
          .from('non_conformities')
          .select('related_client_id')
        if (error) throw error
        const ids = (data || []).map((r:any)=> r.related_client_id).filter((x:any)=> !!x)
        const unique = new Set(ids)
        setCount(unique.size)
      } catch (e:any) {
        setError(e?.message || 'N/A')
        setCount(0)
      }
    }
    run()
  }, [])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">NCs por Cliente</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{count ?? '—'}</div>
        {error && <div className="text-xs text-muted-foreground mt-1">{error}</div>}
      </CardContent>
    </Card>
  )
}

