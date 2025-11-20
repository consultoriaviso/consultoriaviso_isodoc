
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Folder, Pencil, ChevronDown, ChevronRight, MoveVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { FolderNode } from "@/types/folder";
import { FolderEditForm } from "./FolderEditForm";
import { AddFolderForm } from "./AddFolderForm";
import { Badge } from "@/components/ui/badge";

interface FolderItemProps {
  folder: FolderNode;
  level: number;
  isExpanded: boolean;
  isSelected: boolean;
  isAdmin: boolean;
  editingFolder: string | null;
  editingName: string;
  isAddingFolder: boolean;
  parentFolderId: string | null;
  newFolderName: string;
  expandedFolders: Set<string>;
  selectedFolder: string | null;
  onToggle: (folderId: string) => void;
  onSelect: (folderId: string, folderName: string) => void;
  onStartEdit: (folder: FolderNode, e: React.MouseEvent) => void;
  onStartAddFolder: (parentId: string) => void;
  onMoveFolder: (folder: FolderNode, e: React.MouseEvent) => void;
  onEditingNameChange: (value: string) => void;
  onSaveEdit: (folderId: string) => void;
  onCancelEdit: () => void;
  onNewFolderNameChange: (value: string) => void;
  onAddFolder: () => void;
  onDragStart: (folderId: string, e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (targetFolderId: string, e: React.DragEvent) => void;
}

export function FolderItem({
  folder,
  level,
  isExpanded,
  isSelected,
  isAdmin,
  editingFolder,
  editingName,
  isAddingFolder,
  parentFolderId,
  newFolderName,
  expandedFolders,
  selectedFolder,
  onToggle,
  onSelect,
  onStartEdit,
  onStartAddFolder,
  onMoveFolder,
  onEditingNameChange,
  onSaveEdit,
  onCancelEdit,
  onNewFolderNameChange,
  onAddFolder,
  onDragStart,
  onDragOver,
  onDrop,
}: FolderItemProps) {
  console.log(`Rendering folder item: ${folder.id}, isSelected: ${isSelected}, selectedFolder: ${selectedFolder}`);
  
  // Ensure children is always an array
  const children = folder.children || [];
  const hasChildren = children.length > 0;
  
  return (
    <div
      style={{ marginLeft: `${level * 12}px` }}
      draggable={isAdmin}
      onDragStart={(e) => onDragStart(folder.id, e)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(folder.id, e)}
      className="select-none"
    >
      <div
        className={cn(
          "flex items-center p-2 rounded-lg hover:bg-secondary group",
          isSelected ? "bg-secondary" : ""
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(folder.id);
          }}
        >
          {hasChildren &&
            (isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            ))}
        </Button>
        <div className="flex items-center gap-2 flex-1">
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onSelect(folder.id, folder.name)}
            onClick={(e) => e.stopPropagation()}
            className="text-primary border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <Folder className="h-4 w-4" />
          <div 
            className="flex-1 flex items-center justify-between"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(folder.id, folder.name);
            }}
          >
            {editingFolder === folder.id ? (
              <FolderEditForm
                editingName={editingName}
                onEditingNameChange={onEditingNameChange}
                onSave={() => onSaveEdit(folder.id)}
                onCancel={onCancelEdit}
              />
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-sm">{folder.name}</span>
                  {folder.suffix && (
                    <Badge variant="outline" className="text-xs px-1.5 py-0 h-5">
                      {folder.suffix}
                    </Badge>
                  )}
                </div>
                {isAdmin && (
                  <div className="flex gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 hover:bg-secondary-foreground/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartEdit(folder, e);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 hover:bg-secondary-foreground/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveFolder(folder, e);
                      }}
                      title="Mover pasta"
                    >
                      <MoveVertical className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {isExpanded && (
        <div className="ml-4">
          {children.map((child) => (
            <FolderItem
              key={child.id}
              folder={child}
              level={level + 1}
              isExpanded={expandedFolders.has(child.id)}
              isSelected={selectedFolder === child.id}
              isAdmin={isAdmin}
              editingFolder={editingFolder}
              editingName={editingName}
              isAddingFolder={isAddingFolder}
              parentFolderId={parentFolderId}
              newFolderName={newFolderName}
              expandedFolders={expandedFolders}
              selectedFolder={selectedFolder}
              onToggle={onToggle}
              onSelect={onSelect}
              onStartEdit={onStartEdit}
              onStartAddFolder={onStartAddFolder}
              onMoveFolder={onMoveFolder}
              onEditingNameChange={onEditingNameChange}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
              onNewFolderNameChange={onNewFolderNameChange}
              onAddFolder={onAddFolder}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
            />
          ))}
          {isAddingFolder && parentFolderId === folder.id && (
            <AddFolderForm
              newFolderName={newFolderName}
              onNewFolderNameChange={onNewFolderNameChange}
              onAdd={onAddFolder}
            />
          )}
        </div>
      )}
    </div>
  );
}
