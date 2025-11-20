import React, { useState, useEffect } from "react";
import { Partner, BankInfo } from '@/types/partner';
import { PartnerForm } from "./PartnerForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function PartnersManagement() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('partners')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Erro ao buscar parceiros:", error);
        toast.error("Erro ao buscar parceiros: " + error.message);
      } else {
        const transformedPartners = data.map((item: any) => {
          let bankInfo: BankInfo = { bank: '', agency: '', account: '' };
          
          if (item.bank_info) {
            try {
              if (typeof item.bank_info === 'string') {
                bankInfo = JSON.parse(item.bank_info);
              } 
              else if (typeof item.bank_info === 'object') {
                bankInfo = {
                  bank: item.bank_info.bank || '',
                  agency: item.bank_info.agency || '',
                  account: item.bank_info.account || '',
                  pix: item.bank_info.pix
                };
              }
            } catch (e) {
              console.error('Error parsing bank info:', e);
            }
          }
          
          return {
            id: item.id,
            name: item.name,
            email: item.email,
            phone: item.phone,
            company_name: item.company_name,
            created_at: item.created_at,
            document: item.document,
            active: item.active,
            commission_rate: item.commission_rate,
            bank_info: bankInfo
          } as Partner;
        });

        setPartners(transformedPartners);
      }
    } catch (error: any) {
      console.error("Erro inesperado ao buscar parceiros:", error);
      toast.error("Erro inesperado ao buscar parceiros: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredPartners = partners.filter(partner =>
    partner.name.toLowerCase().includes(search.toLowerCase()) ||
    partner.email.toLowerCase().includes(search.toLowerCase()) ||
    (partner.company_name && partner.company_name.toLowerCase().includes(search.toLowerCase())) ||
    (partner.document && partner.document.toLowerCase().includes(search.toLowerCase()))
  );

  const handleEditPartner = (partner: Partner) => {
    setSelectedPartner(partner);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gerenciar Parceiros</h1>
        <Input
          type="search"
          placeholder="Buscar parceiro..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Comissão</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">Carregando...</TableCell>
              </TableRow>
            ) : filteredPartners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">Nenhum parceiro encontrado.</TableCell>
              </TableRow>
            ) : (
              filteredPartners.map((partner) => (
                <TableRow key={partner.id}>
                  <TableCell>{partner.name}</TableCell>
                  <TableCell>{partner.email}</TableCell>
                  <TableCell>{partner.phone || "N/A"}</TableCell>
                  <TableCell>{partner.company_name || "N/A"}</TableCell>
                  <TableCell>{partner.commission_rate}%</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" onClick={() => handleEditPartner(partner)}>
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {selectedPartner && (
        <PartnerForm 
          partner={selectedPartner} 
          onCancel={() => setSelectedPartner(null)}
          onPartnerSaved={() => {
            setSelectedPartner(null);
            fetchPartners();
          }}
        />
      )}
    </div>
  );
}
