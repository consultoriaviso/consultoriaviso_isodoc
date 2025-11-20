
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderNode } from "@/types/folder";
import { toast } from "sonner";

interface MoveFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: FolderNode[];
  folderToMove: FolderNode | null;
  onMoveFolder: (sourceId: string, targetId: string) => void;
}

const formSchema = z.object({
  targetId: z.string().min(1, "Selecione uma localização para a pasta"),
});

type FormValues = z.infer<typeof formSchema>;

export function MoveFolderDialog({ 
  open, 
  onOpenChange, 
  folders, 
  folderToMove, 
  onMoveFolder 
}: MoveFolderDialogProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      targetId: "1", // Default to root folder
    },
  });

  // Function to recursively flatten the folder structure for the dropdown
  // and filter out the current folder and its children
  const flattenFolders = (
    folders: FolderNode[], 
    level = 0, 
    excludeId?: string
  ): { id: string; name: string; level: number }[] => {
    if (!folders || folders.length === 0) return [];
    
    return folders.reduce((acc, folder) => {
      // Skip this folder and its children if it's the one being moved
      if (folder.id === excludeId) return acc;
      
      acc.push({ id: folder.id, name: folder.name, level });
      if (folder.children && folder.children.length > 0) {
        acc.push(...flattenFolders(folder.children, level + 1, excludeId));
      }
      return acc;
    }, [] as { id: string; name: string; level: number }[]);
  };

  // Check if folder is an ancestor to prevent circular references
  const isAncestor = (potentialAncestor: string, folderId: string, allFolders: FolderNode[]): boolean => {
    if (potentialAncestor === folderId) return true;
    
    const findFolder = (id: string, folders: FolderNode[]): FolderNode | null => {
      for (const folder of folders) {
        if (folder.id === id) return folder;
        if (folder.children && folder.children.length > 0) {
          const found = findFolder(id, folder.children);
          if (found) return found;
        }
      }
      return null;
    };

    const folder = findFolder(folderId, allFolders);
    if (!folder || !folder.children) return false;

    for (const child of folder.children) {
      if (child.id === potentialAncestor || isAncestor(potentialAncestor, child.id, allFolders)) {
        return true;
      }
    }
    
    return false;
  };

  const flatFolders = flattenFolders(folders, 0, folderToMove?.id);
  
  const onSubmit = (values: FormValues) => {
    console.log("Moving folder with values:", values);
    if (folderToMove) {
      // Prevent moving to self
      if (values.targetId === folderToMove.id) {
        toast.error("Não é possível mover a pasta para ela mesma");
        return;
      }
      
      // Prevent moving to a descendant
      if (isAncestor(values.targetId, folderToMove.id, folders)) {
        toast.error("Não é possível mover uma pasta para dentro de sua própria hierarquia");
        return;
      }
      
      onMoveFolder(folderToMove.id, values.targetId);
      form.reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Mover Pasta</DialogTitle>
          <DialogDescription>
            {folderToMove 
              ? `Escolha o novo local para a pasta "${folderToMove.name}"`
              : "Selecione uma pasta para mover"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="targetId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nova Localização</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar pasta destino" />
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
              <Button type="submit">Mover Pasta</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
