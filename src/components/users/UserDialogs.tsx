
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SubstitutionForm } from "./SubstitutionForm";
import { UserDetails } from "./UserDetails";

interface UserDialogsProps {
  isSubstitutionDialogOpen: boolean;
  isDetailsDialogOpen: boolean;
  selectedUserId: string | null;
  onSubstitutionDialogClose: () => void;
  onDetailsDialogClose: () => void;
  setIsSubstitutionDialogOpen: (isOpen: boolean) => void;
  setIsDetailsDialogOpen: (isOpen: boolean) => void;
}

export function UserDialogs({
  isSubstitutionDialogOpen,
  isDetailsDialogOpen,
  selectedUserId,
  onSubstitutionDialogClose,
  onDetailsDialogClose,
  setIsSubstitutionDialogOpen,
  setIsDetailsDialogOpen
}: UserDialogsProps) {
  return (
    <>
      {/* Substitution Dialog */}
      <Dialog open={isSubstitutionDialogOpen} onOpenChange={setIsSubstitutionDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Substituir Usuário</DialogTitle>
            <DialogDescription>
              Substitua um usuário por outro.
            </DialogDescription>
          </DialogHeader>
          <SubstitutionForm 
            onSuccess={onSubstitutionDialogClose} 
            initialUserId={selectedUserId} 
          />
        </DialogContent>
      </Dialog>

      {/* User Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Detalhes do Usuário</DialogTitle>
            <DialogDescription>
              Informações detalhadas sobre o usuário.
            </DialogDescription>
          </DialogHeader>
          {selectedUserId && <UserDetails userId={selectedUserId} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
