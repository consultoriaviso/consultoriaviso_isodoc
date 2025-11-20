import { useEffect, useState } from "react";
import { listCompanyClients, upsertCompanyClient, CompanyClient } from "@/services/companyClients";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CompanyClientsPage() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<CompanyClient[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CompanyClient>({ name: "", email: "", document: "", phone: "", contact_name: "", contact_email: "", contact_phone: "", address_street: "", address_number: "", address_complement: "", address_district: "", address_city: "", address_state: "", address_zip: "", contacts: [] });
  const [editing, setEditing] = useState<CompanyClient | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsClient, setDetailsClient] = useState<CompanyClient | null>(null);

  const load = async () => {
    try {
      const data = await listCompanyClients();
      setClients(data);
    } catch (e: any) {
      toast.error(e?.message || "Erro ao carregar clientes");
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = clients.filter(c => !search || (c.name||'').toLowerCase().includes(search.toLowerCase()) || (c.email||'').toLowerCase().includes(search.toLowerCase()));

  const handleSave = async () => {
    try {
      await upsertCompanyClient(form);
      toast.success("Cliente salvo");
      setOpen(false);
      setEditing(null);
      setForm({ name: "", email: "", document: "", phone: "", contact_name: "", contact_email: "", contact_phone: "", address_street: "", address_number: "", address_complement: "", address_district: "", address_city: "", address_state: "", address_zip: "" });
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Erro ao salvar cliente");
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", email: "", document: "", phone: "", contact_name: "", contact_email: "", contact_phone: "", address_street: "", address_number: "", address_complement: "", address_district: "", address_city: "", address_state: "", address_zip: "", contacts: [] });
    setOpen(true);
  };

  const openEdit = (c: CompanyClient) => {
    setEditing(c);
    setForm({
      id: c.id,
      name: c.name || "",
      email: c.email || "",
      document: c.document || "",
      phone: c.phone || "",
      contact_name: c.contact_name || "",
      contact_email: c.contact_email || "",
      contact_phone: c.contact_phone || "",
      address_street: c.address_street || "",
      address_number: c.address_number || "",
      address_complement: c.address_complement || "",
      address_district: c.address_district || "",
      address_city: c.address_city || "",
      address_state: c.address_state || "",
      address_zip: c.address_zip || "",
      contacts: c.contacts || [],
    });
    setOpen(true);
  };

  const openDetails = (c: CompanyClient) => {
    setDetailsClient(c);
    setDetailsOpen(true);
  };

  const addContact = () => {
    const next = [...(form.contacts || []), { name: "", email: "", phone: "", role: "" }]
    setForm({ ...form, contacts: next })
  }

  const updateContact = (idx: number, patch: Partial<{ name: string; email?: string; phone?: string; role?: string }>) => {
    const next = (form.contacts || []).map((c, i) => i === idx ? { ...c, ...patch } : c)
    setForm({ ...form, contacts: next })
  }

  const removeContact = (idx: number) => {
    const next = (form.contacts || []).filter((_, i) => i !== idx)
    setForm({ ...form, contacts: next })
  }

  return (
    <div>
      <div className="mb-2">
        <Button variant="link" onClick={()=> navigate('/dashboard') } className="px-0">
          <ChevronLeft className="mr-1 h-4 w-4" /> Voltar ao Painel de Controle
        </Button>
      </div>
      <Card>
      <CardContent className="p-6 space-y-4">
        <div className="flex gap-3">
          <Input placeholder="Buscar clientes..." value={search} onChange={e=> setSearch(e.target.value)} />
          <Button onClick={openNew}>Novo Cliente</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>CNPJ</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(c => (
              <TableRow key={c.id || c.name}>
                <TableCell>{c.name}</TableCell>
                <TableCell>{c.email || ""}</TableCell>
                <TableCell>{c.document || ""}</TableCell>
                <TableCell>{c.phone || ""}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={()=> openDetails(c)}>Detalhes</DropdownMenuItem>
                      <DropdownMenuItem onClick={()=> openEdit(c)}>Editar</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">Nenhum cliente</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-[800px] w-[95vw] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Nome</Label>
                <Input value={form.name} onChange={e=> setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <Label>Email</Label>
                <Input value={form.email} onChange={e=> setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <Label>CNPJ</Label>
                <Input value={form.document} onChange={e=> setForm({ ...form, document: e.target.value })} />
              </div>
              <div>
                <Label>Telefone</Label>
                <Input value={form.phone} onChange={e=> setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <Label>Contato - Nome</Label>
                <Input value={form.contact_name || ""} onChange={e=> setForm({ ...form, contact_name: e.target.value })} />
              </div>
              <div>
                <Label>Contato - Email</Label>
                <Input value={form.contact_email || ""} onChange={e=> setForm({ ...form, contact_email: e.target.value })} />
              </div>
              <div>
                <Label>Contato - Telefone</Label>
                <Input value={form.contact_phone || ""} onChange={e=> setForm({ ...form, contact_phone: e.target.value })} />
              </div>
              <div>
                <Label>Endereço - Rua</Label>
                <Input value={form.address_street || ""} onChange={e=> setForm({ ...form, address_street: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Número</Label>
                  <Input value={form.address_number || ""} onChange={e=> setForm({ ...form, address_number: e.target.value })} />
                </div>
                <div>
                  <Label>Complemento</Label>
                  <Input value={form.address_complement || ""} onChange={e=> setForm({ ...form, address_complement: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Bairro</Label>
                  <Input value={form.address_district || ""} onChange={e=> setForm({ ...form, address_district: e.target.value })} />
                </div>
                <div>
                  <Label>Cidade</Label>
                  <Input value={form.address_city || ""} onChange={e=> setForm({ ...form, address_city: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Estado</Label>
                  <Input value={form.address_state || ""} onChange={e=> setForm({ ...form, address_state: e.target.value })} />
                </div>
                <div>
                  <Label>CEP</Label>
                  <Input value={form.address_zip || ""} onChange={e=> setForm({ ...form, address_zip: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={()=> setOpen(false)}>Cancelar</Button>
                <Button onClick={handleSave}>Salvar</Button>
              </div>
              <div className="pt-4 space-y-3">
                <Label>Contatos adicionais</Label>
                {(form.contacts || []).map((ct, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                    <div>
                      <Label>Nome</Label>
                      <Input value={ct.name || ""} onChange={e=> updateContact(idx, { name: e.target.value })} />
                    </div>
                    <div>
                      <Label>E-mail</Label>
                      <Input value={ct.email || ""} onChange={e=> updateContact(idx, { email: e.target.value })} />
                    </div>
                    <div>
                      <Label>Telefone</Label>
                      <Input value={ct.phone || ""} onChange={e=> updateContact(idx, { phone: e.target.value })} />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label>Função/Cargo</Label>
                        <Input value={ct.role || ""} onChange={e=> updateContact(idx, { role: e.target.value })} />
                      </div>
                      <Button type="button" variant="outline" onClick={()=> removeContact(idx)}>Remover</Button>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="secondary" onClick={addContact}>Adicionar contato</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="sm:max-w-[700px] w-[95vw] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalhes do Cliente</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nome</Label>
                  <Input value={detailsClient?.name || ""} readOnly disabled />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={detailsClient?.email || ""} readOnly disabled />
                </div>
                <div>
                  <Label>CNPJ</Label>
                  <Input value={detailsClient?.document || ""} readOnly disabled />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input value={detailsClient?.phone || ""} readOnly disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Rua</Label>
                  <Input value={detailsClient?.address_street || ""} readOnly disabled />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Número</Label>
                    <Input value={detailsClient?.address_number || ""} readOnly disabled />
                  </div>
                  <div>
                    <Label>Complemento</Label>
                    <Input value={detailsClient?.address_complement || ""} readOnly disabled />
                  </div>
                </div>
                <div>
                  <Label>Bairro</Label>
                  <Input value={detailsClient?.address_district || ""} readOnly disabled />
                </div>
                <div>
                  <Label>Cidade</Label>
                  <Input value={detailsClient?.address_city || ""} readOnly disabled />
                </div>
                <div>
                  <Label>Estado</Label>
                  <Input value={detailsClient?.address_state || ""} readOnly disabled />
                </div>
                <div>
                  <Label>CEP</Label>
                  <Input value={detailsClient?.address_zip || ""} readOnly disabled />
                </div>
              </div>
              <div>
                <Label>Contatos</Label>
                <div className="space-y-2">
                  {(detailsClient?.contacts || []).length === 0 && (
                    <div className="text-sm text-muted-foreground">Nenhum contato</div>
                  )}
                  {(detailsClient?.contacts || []).map((ct, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <Input value={ct.name || ""} readOnly disabled />
                      <Input value={ct.email || ""} readOnly disabled />
                      <Input value={ct.phone || ""} readOnly disabled />
                      <Input value={ct.role || ""} readOnly disabled />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={()=> setDetailsOpen(false)}>Fechar</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
      </Card>
    </div>
  );
}
