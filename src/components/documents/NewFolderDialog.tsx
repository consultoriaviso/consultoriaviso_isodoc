
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderNode } from "@/types/folder";

interface NewFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: FolderNode[];
  onCreateFolder: (name: string, suffix: string, parentId: string) => void;
}

const formSchema = z.object({
  name: z.string().min(1, "Nome da pasta é obrigatório"),
  suffix: z.string().max(3, "O sufixo deve ter no máximo 3 letras").refine(val => val === '' || /^[A-Za-z]{1,3}$/.test(val), {
    message: "O sufixo deve conter apenas letras (máximo 3)"
  }),
  parentId: z.string().min(1, "Selecione uma localização para a pasta"),
});

type FormValues = z.infer<typeof formSchema>;

export function NewFolderDialog({ open, onOpenChange, folders, onCreateFolder }: NewFolderDialogProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      suffix: "",
      parentId: "1", // Default to root folder
    },
  });

  // Function to recursively flatten the folder structure for the dropdown
  const flattenFolders = (folders: FolderNode[], level = 0): { id: string; name: string; level: number }[] => {
    if (!folders || folders.length === 0) return [];
    
    return folders.reduce((acc, folder) => {
      acc.push({ id: folder.id, name: folder.name, level });
      if (folder.children && folder.children.length > 0) {
        acc.push(...flattenFolders(folder.children, level + 1));
      }
      return acc;
    }, [] as { id: string; name: string; level: number }[]);
  };

  const flatFolders = flattenFolders(folders);
  console.log("Flattened folders for select:", flatFolders);

  const onSubmit = (values: FormValues) => {
    console.log("Submitting new folder with values:", values);
    onCreateFolder(values.name, values.suffix.toUpperCase(), values.parentId);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nova Pasta</DialogTitle>
          <DialogDescription>
            Crie uma nova pasta na estrutura de documentos.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Pasta</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o nome da pasta" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="suffix"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sufixo (Máx. 3 letras)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Ex: PRO" 
                      maxLength={3} 
                      {...field} 
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z]/g, '').substring(0, 3);
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Localização</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar pasta pai" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {flatFolders.length > 0 ? (
                        flatFolders.map((folder) => (
                          <SelectItem key={folder.id} value={folder.id}>
                            <span style={{ marginLeft: `${folder.level * 16}px` }}>
                              {folder.name}
                            </span>
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="1">Documentos do Sistema</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">Criar Pasta</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
