import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DocumentReference } from "@/types/supabase-custom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ReferenceDialog } from "@/components/settings/references/ReferenceDialog";
import { DeleteReferenceDialog } from "@/components/settings/references/DeleteReferenceDialog";
import { ReferencesTable } from "@/components/settings/references/ReferencesTable";
import { ReferenceSearchBar } from "@/components/settings/references/ReferenceSearchBar";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

export function DocumentReferencesSettings() {
  const [references, setReferences] = useState<DocumentReference[]>([]);
  const [filteredReferences, setFilteredReferences] = useState<DocumentReference[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedReference, setSelectedReference] = useState<DocumentReference | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchReferences();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredReferences(references);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = references.filter(
        (ref) =>
          ref.group_name.toLowerCase().includes(query) ||
          ref.reference.toLowerCase().includes(query)
      );
      setFilteredReferences(filtered);
    }
  }, [searchQuery, references]);

  const fetchReferences = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('document_references' as any)
        .select('*')
        .order('group_name');

      if (error) {
        console.error("Erro ao carregar referências:", error);
        toast.error("Erro ao carregar referências de documentos");
      } else {
        setReferences((data as unknown as DocumentReference[]) || []);
        setFilteredReferences((data as unknown as DocumentReference[]) || []);
      }
    } catch (error) {
      console.error("Erro ao buscar referências:", error);
      toast.error("Erro ao carregar referências de documentos");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (reference?: DocumentReference) => {
    setSelectedReference(reference || null);
    setIsDialogOpen(true);
  };

  const handleOpenDeleteDialog = (reference: DocumentReference) => {
    setSelectedReference(reference);
    setIsDeleteDialogOpen(true);
  };

  const handleSaveReference = async (data: { group_name: string; reference: string; last_number?: number }) => {
    try {
      if (selectedReference) {
        // Atualizando referência existente
        const { error } = await supabase
          .from('document_references' as any)
          .update({
            group_name: data.group_name,
            reference: data.reference,
            ...(data.last_number !== undefined ? { last_number: data.last_number } : {})
          } as unknown as DocumentReference)
          .eq('id', selectedReference.id);

        if (error) throw error;
        toast.success("Referência atualizada com sucesso!");
      } else {
        // Adicionando nova referência
        const { error } = await supabase
          .from('document_references' as any)
          .insert({
            group_name: data.group_name,
            reference: data.reference,
            last_number: data.last_number || 0,
          } as unknown as DocumentReference);

        if (error) throw error;
        toast.success("Referência adicionada com sucesso!");
      }

      fetchReferences();
      return true;
    } catch (error: any) {
      console.error("Erro ao salvar referência:", error);
      toast.error(`Erro ao salvar referência: ${error.message}`);
      return false;
    }
  };

  const handleDeleteReference = async () => {
    if (!selectedReference) return false;

    try {
      const { error } = await supabase
        .from('document_references' as any)
        .delete()
        .eq('id', selectedReference.id);

      if (error) throw error;
      
      toast.success("Referência excluída com sucesso!");
      fetchReferences();
      return true;
    } catch (error: any) {
      console.error("Erro ao excluir referência:", error);
      toast.error(`Erro ao excluir referência: ${error.message}`);
      return false;
    }
  };

  return (
    <div>
      <Card>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Referências de Documentos</h2>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Referência
            </Button>
          </div>

          <ReferenceSearchBar searchQuery={searchQuery} onSearch={setSearchQuery} />

          {isLoading ? (
            <div className="flex justify-center">
              <Loader2 className="animate-spin h-6 w-6" />
            </div>
          ) : (
            <ReferencesTable
              references={filteredReferences}
              isLoading={isLoading}
              onEdit={handleOpenDialog}
              onDelete={handleOpenDeleteDialog}
            />
          )}

          <ReferenceDialog
            open={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            reference={selectedReference}
            onSave={handleSaveReference}
          />

          <DeleteReferenceDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            reference={selectedReference}
            onDelete={handleDeleteReference}
          />
        </CardContent>
      </Card>
    </div>
  );
}
