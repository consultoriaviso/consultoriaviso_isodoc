
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { Department } from "@/types/supabase-custom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2, Edit2, Plus } from "lucide-react";

export function DepartmentsSettings() {
  const { session } = useAuth();
  const clientId = (session as any)?.client_id;
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newDepartment, setNewDepartment] = useState("");
  const [editDepartmentId, setEditDepartmentId] = useState<string | null>(null);
  const [editDepartmentName, setEditDepartmentName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .eq('client_id', clientId)
        .order('name');

      if (error) {
        console.error("Erro ao carregar departamentos:", error);
        toast.error("Erro ao carregar departamentos");
      } else {
        setDepartments(data || []);
      }
    } catch (error) {
      console.error("Erro ao buscar departamentos:", error);
      toast.error("Erro ao carregar departamentos");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newDepartment) {
      toast.error("Nome do departamento não pode estar vazio");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const { data, error } = await supabase
        .from('departments')
        .insert({
          name: newDepartment,
          client_id: clientId
        });
      
      if (error) {
        throw new Error(error.message);
      }
      
      toast.success("Departamento adicionado com sucesso");
      setNewDepartment("");
      fetchDepartments();
    } catch (error: any) {
      console.error("Erro ao adicionar departamento:", error);
      toast.error(`Erro ao adicionar departamento: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editDepartmentName || !editDepartmentId) {
      toast.error("Nome do departamento não pode estar vazio");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('departments')
        .update({ name: editDepartmentName })
        .eq('id', editDepartmentId)
        .eq('client_id', clientId);
      
      if (error) {
        throw new Error(error.message);
      }
      
      toast.success("Departamento atualizado com sucesso");
      setEditDepartmentId(null);
      setEditDepartmentName("");
      fetchDepartments();
    } catch (error: any) {
      console.error("Erro ao atualizar departamento:", error);
      toast.error(`Erro ao atualizar departamento: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (department: Department) => {
    setDepartmentToDelete(department);
    setShowDeleteAlert(true);
  };

  const handleDeleteDepartment = async () => {
    if (!departmentToDelete) return;
    
    try {
      const { error } = await supabase
        .from('departments')
        .delete()
        .eq('id', departmentToDelete.id)
        .eq('client_id', clientId);
      
      if (error) {
        throw new Error(error.message);
      }
      
      toast.success("Departamento excluído com sucesso");
      fetchDepartments();
    } catch (error: any) {
      console.error("Erro ao excluir departamento:", error);
      toast.error(`Erro ao excluir departamento: ${error.message}`);
    } finally {
      setShowDeleteAlert(false);
      setDepartmentToDelete(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Departamentos</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAddDepartment} className="mb-4 flex gap-2">
          <Input
            type="text"
            placeholder="Nome do departamento"
            value={newDepartment}
            onChange={(e) => setNewDepartment(e.target.value)}
            disabled={isSubmitting}
          />
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Plus className="mr-2 h-4 w-4 animate-spin" />
                Adicionando...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar
              </>
            )}
          </Button>
        </form>

        {isLoading ? (
          <div className="flex items-center justify-center p-4">
            Carregando departamentos...
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((department) => (
                  <TableRow key={department.id}>
                    <TableCell className="font-medium">{department.id}</TableCell>
                    <TableCell>
                      {editDepartmentId === department.id ? (
                        <form onSubmit={handleUpdateDepartment} className="flex gap-2">
                          <Input
                            type="text"
                            value={editDepartmentName}
                            onChange={(e) => setEditDepartmentName(e.target.value)}
                            className="max-w-[200px]"
                            disabled={isSubmitting}
                          />
                          <Button type="submit" size="sm" disabled={isSubmitting}>
                            {isSubmitting ? "Salvando..." : "Salvar"}
                          </Button>
                        </form>
                      ) : (
                        department.name
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {editDepartmentId === department.id ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditDepartmentId(null);
                            setEditDepartmentName("");
                          }}
                          disabled={isSubmitting}
                        >
                          Cancelar
                        </Button>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditDepartmentId(department.id);
                              setEditDepartmentName(department.name);
                            }}
                            disabled={isSubmitting}
                          >
                            <Edit2 className="mr-2 h-4 w-4" />
                            Editar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => confirmDelete(department)}
                            disabled={isSubmitting}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Excluir
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {departments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">
                      Nenhum departamento cadastrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação irá excluir o departamento permanentemente. Tem certeza que deseja
              continuar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDepartment} disabled={isSubmitting}>
              {isSubmitting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
