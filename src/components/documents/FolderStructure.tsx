
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FolderPlus, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useProfile } from "@/hooks/useProfile";
import { FolderItem } from "./FolderItem";
import { FolderStructureProps, FolderNode, initialFolders } from "@/types/folder";
import { AddFolderForm } from "./AddFolderForm";
import { NewFolderDialog } from "./NewFolderDialog";
import { MoveFolderDialog } from "./MoveFolderDialog";

export const FolderStructure = ({
  selectedFolder,
  onFolderSelect,
  onMenuToggle,
}: FolderStructureProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [folders, setFolders] = useState<FolderNode[]>(() => {
    try {
      // Try to get folders from localStorage
      const savedFolders = localStorage.getItem('documentFolders');
      // Parse the folders and verify they're valid, otherwise use initialFolders
      if (savedFolders) {
        const parsedFolders = JSON.parse(savedFolders);
        // Check if it's an array and has at least one item
        return Array.isArray(parsedFolders) && parsedFolders.length > 0 ? parsedFolders : initialFolders;
      }
      return initialFolders;
    } catch (error) {
      console.error("Error loading folders from localStorage:", error);
      return initialFolders;
    }
  });
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["1"])
  );
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [parentFolderId, setParentFolderId] = useState<string | null>(null);
  const [editingFolder, setEditingFolder] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [draggedFolder, setDraggedFolder] = useState<string | null>(null);
  const [isNewFolderDialogOpen, setIsNewFolderDialogOpen] = useState(false);
  const [isMoveFolderDialogOpen, setIsMoveFolderDialogOpen] = useState(false);
  const [folderToMove, setFolderToMove] = useState<FolderNode | null>(null);

  const { profile } = useProfile();

  // Save folders to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('documentFolders', JSON.stringify(folders));
  }, [folders]);

  // Report collapsed state to parent component
  useEffect(() => {
    if (onMenuToggle) {
      onMenuToggle(isCollapsed);
    }
  }, [isCollapsed, onMenuToggle]);

  // Debug logs
  console.log("Estado atual do profile:", profile);
  const isAdmin = profile?.role === "admin" || profile?.role === "master";
  console.log("Verificação de admin:", { isAdmin, role: profile?.role });
  console.log("Current selected folder:", selectedFolder);
  console.log("Current folders state:", folders);

  const toggleFolder = (folderId: string) => {
    console.log(`Toggling folder: ${folderId}`);
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const findFolderById = (folders: FolderNode[], id: string): FolderNode | null => {
    for (const folder of folders) {
      if (folder.id === id) {
        return folder;
      }
      
      if (folder.children && folder.children.length > 0) {
        const foundInChildren = findFolderById(folder.children, id);
        if (foundInChildren) {
          return foundInChildren;
        }
      }
    }
    
    return null;
  };

  const handleFolderSelect = (folderId: string, folderName: string) => {
    console.log(`Selecting folder: ${folderId}, ${folderName}`);
    const selectedFolderNode = findFolderById(folders, folderId);
    onFolderSelect(folderId, folderName, selectedFolderNode?.suffix);
  };

  const startAddingFolder = (parentId: string) => {
    if (!isAdmin) {
      toast.error("Somente administradores podem criar pastas");
      return;
    }
    setIsAddingFolder(true);
    setParentFolderId(parentId);
    setNewFolderName("");
  };

  const addFolder = () => {
    if (!isAdmin) {
      toast.error("Somente administradores podem criar pastas");
      return;
    }

    if (!newFolderName.trim() || !parentFolderId) return;

    const addFolderToTree = (
      nodes: FolderNode[],
      parentId: string
    ): FolderNode[] => {
      return nodes.map((node) => {
        if (node.id === parentId) {
          const children = node.children || [];
          const newFolder = {
            id: `${node.id}.${children.length + 1}`,
            name: newFolderName,
            children: [],
          };
          return {
            ...node,
            children: [...children, newFolder],
          };
        }
        if (node.children && node.children.length > 0) {
          return {
            ...node,
            children: addFolderToTree(node.children, parentId),
          };
        }
        return node;
      });
    };

    setFolders(addFolderToTree(folders, parentFolderId));
    setIsAddingFolder(false);
    setNewFolderName("");
    setParentFolderId(null);
    toast.success("Pasta criada com sucesso!");
  };

  const startEditingFolder = (folder: FolderNode, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) {
      toast.error("Somente administradores podem editar pastas");
      return;
    }
    setEditingFolder(folder.id);
    setEditingName(folder.name);
  };

  const saveEditingFolder = (folderId: string) => {
    if (!isAdmin) {
      toast.error("Somente administradores podem editar pastas");
      return;
    }

    if (!editingName.trim()) return;

    const updateFolderName = (nodes: FolderNode[]): FolderNode[] => {
      return nodes.map((node) => {
        if (node.id === folderId) {
          return { ...node, name: editingName };
        }
        if (node.children && node.children.length > 0) {
          return { ...node, children: updateFolderName(node.children) };
        }
        return node;
      });
    };

    setFolders(updateFolderName(folders));
    setEditingFolder(null);
    setEditingName("");
    toast.success("Nome da pasta atualizado!");
  };

  const openMoveFolder = (folder: FolderNode, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) {
      toast.error("Somente administradores podem mover pastas");
      return;
    }
    setFolderToMove(folder);
    setIsMoveFolderDialogOpen(true);
  };

  const handleMoveFolder = (sourceId: string, targetId: string) => {
    if (!isAdmin) {
      toast.error("Somente administradores podem mover pastas");
      return;
    }
    
    if (sourceId === targetId) {
      toast.error("Não é possível mover a pasta para ela mesma");
      return;
    }
    
    const isDescendant = (parentId: string, childId: string): boolean => {
      const parent = findFolderById(folders, parentId);
      if (!parent) return false;
      
      for (const child of parent.children || []) {
        if (child.id === childId) return true;
        if (isDescendant(child.id, childId)) return true;
      }
      
      return false;
    };
    
    if (isDescendant(sourceId, targetId)) {
      toast.error("Não é possível mover uma pasta para dentro de sua própria subpasta");
      return;
    }
    
    // Clone the folders to avoid direct state mutations
    const foldersCopy = JSON.parse(JSON.stringify(folders));
    
    // Find and extract the source folder
    const findAndExtractFolder = (nodes: FolderNode[]): { updatedNodes: FolderNode[], extractedFolder: FolderNode | null } => {
      let extractedFolder: FolderNode | null = null;
      
      // First try to find the folder at this level
      const nodeIndex = nodes.findIndex(node => node.id === sourceId);
      
      if (nodeIndex >= 0) {
        // Found it, extract it
        extractedFolder = { ...nodes[nodeIndex] };
        const updatedNodes = [...nodes.slice(0, nodeIndex), ...nodes.slice(nodeIndex + 1)];
        return { updatedNodes, extractedFolder };
      }
      
      // Not found at this level, look in children
      const updatedNodes = [...nodes];
      for (let i = 0; i < updatedNodes.length; i++) {
        if (updatedNodes[i].children && updatedNodes[i].children.length > 0) {
          const result = findAndExtractFolder(updatedNodes[i].children);
          if (result.extractedFolder) {
            updatedNodes[i] = {
              ...updatedNodes[i],
              children: result.updatedNodes
            };
            return { updatedNodes, extractedFolder: result.extractedFolder };
          }
        }
      }
      
      return { updatedNodes: nodes, extractedFolder: null };
    };
    
    // Add the folder to the target location
    const addFolderToTarget = (nodes: FolderNode[], targetId: string, folderToAdd: FolderNode): FolderNode[] => {
      return nodes.map(node => {
        if (node.id === targetId) {
          // Ensure children is an array
          const children = node.children || [];
          return {
            ...node,
            children: [...children, folderToAdd]
          };
        }
        
        if (node.children && node.children.length > 0) {
          return {
            ...node,
            children: addFolderToTarget(node.children, targetId, folderToAdd)
          };
        }
        
        return node;
      });
    };
    
    // Extract the folder from its current location
    const { updatedNodes, extractedFolder } = findAndExtractFolder(foldersCopy);
    
    if (extractedFolder) {
      // Add it to the target location
      const finalFolders = addFolderToTarget(updatedNodes, targetId, extractedFolder);
      
      // Update state
      setFolders(finalFolders);
      
      // Expand the target folder
      setExpandedFolders(prev => {
        const newSet = new Set(prev);
        newSet.add(targetId);
        return newSet;
      });
      
      toast.success("Pasta movida com sucesso!");
    } else {
      toast.error("Não foi possível encontrar a pasta para mover");
    }
    
    setIsMoveFolderDialogOpen(false);
    setFolderToMove(null);
  };

  const handleDragStart = (folderId: string, e: React.DragEvent) => {
    if (!isAdmin) {
      e.preventDefault();
      toast.error("Somente administradores podem mover pastas");
      return;
    }
    setDraggedFolder(folderId);
    e.dataTransfer.setData("text/plain", folderId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!isAdmin) return;
    e.preventDefault();
  };

  const handleDrop = (targetFolderId: string, e: React.DragEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast.error("Somente administradores podem mover pastas");
      return;
    }
    
    if (!draggedFolder || draggedFolder === targetFolderId) {
      setDraggedFolder(null);
      return;
    }
    
    handleMoveFolder(draggedFolder, targetFolderId);
    setDraggedFolder(null);
  };

  const openNewFolderDialog = () => {
    if (!isAdmin) {
      toast.error("Somente administradores podem criar pastas");
      return;
    }
    setIsNewFolderDialogOpen(true);
  };

  const handleNewFolderCreate = (name: string, suffix: string, parentId: string) => {
    if (!isAdmin) {
      toast.error("Somente administradores podem criar pastas");
      return;
    }

    if (!name.trim() || !parentId) return;

    const addFolderToTree = (
      nodes: FolderNode[],
      targetId: string
    ): FolderNode[] => {
      return nodes.map((node) => {
        if (node.id === targetId) {
          const children = node.children || [];
          const newFolder = {
            id: `${node.id}.${children.length + 1}`,
            name,
            suffix: suffix || undefined,
            children: [],
          };
          return {
            ...node,
            children: [...children, newFolder],
          };
        }
        if (node.children && node.children.length > 0) {
          return {
            ...node,
            children: addFolderToTree(node.children, targetId),
          };
        }
        return node;
      });
    };

    setFolders(addFolderToTree(folders, parentId));
    setIsNewFolderDialogOpen(false);
    
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      newSet.add(parentId);
      return newSet;
    });
    
    toast.success("Pasta criada com sucesso!");
  };

  const renderFolder = (folder: FolderNode, level = 0) => {
    const folderIsSelected = selectedFolder === folder.id;
    console.log(`Rendering folder ${folder.id}, isSelected: ${folderIsSelected}, selectedFolder: ${selectedFolder}`);
    
    return (
      <FolderItem
        key={folder.id}
        folder={folder}
        level={level}
        isExpanded={expandedFolders.has(folder.id)}
        isSelected={folderIsSelected}
        isAdmin={isAdmin}
        editingFolder={editingFolder}
        editingName={editingName}
        isAddingFolder={isAddingFolder}
        parentFolderId={parentFolderId}
        newFolderName={newFolderName}
        expandedFolders={expandedFolders}
        selectedFolder={selectedFolder}
        onToggle={toggleFolder}
        onSelect={handleFolderSelect}
        onStartEdit={startEditingFolder}
        onStartAddFolder={startAddingFolder}
        onMoveFolder={openMoveFolder}
        onEditingNameChange={setEditingName}
        onSaveEdit={saveEditingFolder}
        onCancelEdit={() => setEditingFolder(null)}
        onNewFolderNameChange={setNewFolderName}
        onAddFolder={addFolder}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      />
    );
  };

  return (
    <Card className={cn("transition-all duration-300 min-w-0 overflow-hidden", 
      isCollapsed ? "w-16" : "w-64 max-w-[90vw]")}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          {!isCollapsed && <h2 className="text-lg font-semibold truncate">Estrutura</h2>}
          <div className="flex gap-2 items-center ml-auto">
            {!isCollapsed && (
              <Button
                variant="outline"
                size="sm"
                onClick={openNewFolderDialog}
                className="h-8 flex items-center"
                title="Adicionar Nova Pasta"
              >
                <FolderPlus className="h-4 w-4 mr-2" />
                <span>Nova Pasta</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 flex-shrink-0"
              onClick={() => setIsCollapsed(!isCollapsed)}
              title={isCollapsed ? "Expandir Menu" : "Recolher Menu"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        {!isCollapsed && (
          <div className="space-y-1 overflow-x-auto">
            {folders && folders.length > 0 ? (
              folders.map((folder) => renderFolder(folder))
            ) : (
              <div className="text-sm text-muted-foreground text-center py-4">
                Nenhuma pasta encontrada
              </div>
            )}
            {isAddingFolder && parentFolderId === "1" && (
              <AddFolderForm
                newFolderName={newFolderName}
                onNewFolderNameChange={setNewFolderName}
                onAdd={addFolder}
              />
            )}
          </div>
        )}
      </div>
      
      <NewFolderDialog 
        open={isNewFolderDialogOpen}
        onOpenChange={setIsNewFolderDialogOpen}
        folders={folders}
        onCreateFolder={handleNewFolderCreate}
      />
      
      <MoveFolderDialog
        open={isMoveFolderDialogOpen}
        onOpenChange={setIsMoveFolderDialogOpen}
        folders={folders}
        folderToMove={folderToMove}
        onMoveFolder={handleMoveFolder}
      />
    </Card>
  );
};
