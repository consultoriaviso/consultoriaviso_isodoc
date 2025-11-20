
export interface FolderNode {
  id: string;
  name: string;
  suffix?: string; // Optional suffix for document numbering
  children: FolderNode[];
}

export interface FolderStructureProps {
  selectedFolder: string | null;
  onFolderSelect: (folderId: string, folderName: string, folderSuffix?: string) => void;
  onMenuToggle?: (isCollapsed: boolean) => void;
}

export const initialFolders: FolderNode[] = [
  {
    id: "1",
    name: "Documentos do Sistema",
    children: [
      {
        id: "1.1",
        name: "Procedimentos",
        suffix: "PRD",
        children: [
          { id: "1.1.1", name: "Operacionais", suffix: "PRO", children: [] },
          { id: "1.1.2", name: "Administrativos", suffix: "PRA", children: [] },
        ],
      },
      {
        id: "1.2",
        name: "Instruções de Trabalho",
        suffix: "ITR",
        children: [],
      },
    ],
  },
];
