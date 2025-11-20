
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CompetenceProfile } from "@/types/competence";
import { ProfileDialog } from "./ProfileDialog";
import { FunctionDialog } from "./FunctionDialog";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export function ProfilesList() {
  const [profiles, setProfiles] = useState<CompetenceProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isFunctionDialogOpen, setIsFunctionDialogOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<CompetenceProfile | null>(null);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("competence_profiles")
        .select("*")
        .order("function_name");
      
      if (error) throw error;

      const profilesWithSkills = await Promise.all(
        data.map(async (profile) => {
          const { data: skillsData, error: skillsError } = await supabase
            .from("required_skills")
            .select("*")
            .eq("profile_id", profile.id);

          if (skillsError) throw skillsError;

          return {
            id: profile.id,
            functionName: profile.function_name,
            prerequisites: profile.prerequisites,
            documentUrls: profile.document_urls,
            createdAt: new Date(profile.created_at),
            updatedAt: new Date(profile.updated_at),
            requiredSkills: skillsData.map(skill => ({
              id: skill.id,
              skillName: skill.skill_name,
              level: skill.level
            }))
          } as CompetenceProfile;
        })
      );

      setProfiles(profilesWithSkills);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      toast.error("Erro ao carregar perfis de competência");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProfile = () => {
    setSelectedProfile(null);
    setIsProfileDialogOpen(true);
  };

  const handleEditProfile = (profile: CompetenceProfile) => {
    setSelectedProfile(profile);
    setIsProfileDialogOpen(true);
  };

  const handleCreateFunction = () => {
    setIsFunctionDialogOpen(true);
  };

  const handleCloseProfileDialog = () => {
    setIsProfileDialogOpen(false);
  };

  const handleDeleteProfile = async (profileId: string) => {
    try {
      // First delete related skills
      const { error: skillsError } = await supabase
        .from("required_skills")
        .delete()
        .eq("profile_id", profileId);

      if (skillsError) throw skillsError;

      // Then delete the profile
      const { error: profileError } = await supabase
        .from("competence_profiles")
        .delete()
        .eq("id", profileId);

      if (profileError) throw profileError;

      toast.success("Perfil de competência excluído com sucesso");
      fetchProfiles();
    } catch (error) {
      console.error("Error deleting profile:", error);
      toast.error("Erro ao excluir perfil de competência");
    }
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Perfis de Competência</h2>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCreateFunction} variant="outline" size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Nova Função
            </Button>
            <Button onClick={handleCreateProfile} size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Novo Perfil de Competência
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        ) : profiles.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Nenhum perfil de competência cadastrado.</p>
              <Button onClick={handleCreateProfile} className="mt-4">
                <PlusCircle className="h-4 w-4 mr-2" />
                Criar Perfil de Competência
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((profile) => (
              <Card key={profile.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{profile.functionName}</CardTitle>
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditProfile(profile)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => {
                          if (confirm("Tem certeza que deseja excluir este perfil?")) {
                            handleDeleteProfile(profile.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Competências Requeridas:</h4>
                    {profile.requiredSkills.length > 0 ? (
                      <ul className="text-sm space-y-1">
                        {profile.requiredSkills.map((skill, index) => (
                          <li key={index} className="flex justify-between">
                            <span>{skill.skillName}</span>
                            <span className="text-muted-foreground">{skill.level}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">Nenhuma competência definida.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ProfileDialog
        open={isProfileDialogOpen}
        onOpenChange={setIsProfileDialogOpen}
        profile={selectedProfile}
        onClose={handleCloseProfileDialog}
        onSaved={fetchProfiles}
      />

      <FunctionDialog
        open={isFunctionDialogOpen}
        onOpenChange={setIsFunctionDialogOpen}
        onSaved={fetchProfiles}
      />
    </>
  );
}
