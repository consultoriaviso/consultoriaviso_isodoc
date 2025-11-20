import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  AuditResult,
  NonConformity,
  Improvement,
  NonConformitySeverity,
} from "@/types/audit";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { User } from "@/types/user";
import { UserRole } from "@/types/auth";

interface AuditResultsProps {
  auditId: string;
}

export function AuditResults({ auditId }: AuditResultsProps) {
  const [results, setResults] = useState<AuditResult[]>([]);
  const [nonConformities, setNonConformities] = useState<NonConformity[]>([]);
  const [improvements, setImprovements] = useState<Improvement[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [openResultModal, setOpenResultModal] = useState(false);
  const [openNonConformityModal, setOpenNonConformityModal] = useState(false);
  const [openImprovementModal, setOpenImprovementModal] = useState(false);
  const [selectedResult, setSelectedResult] = useState<AuditResult | null>(null);
  const [selectedNonConformity, setSelectedNonConformity] = useState<NonConformity | null>(null);
  const [selectedImprovement, setSelectedImprovement] = useState<Improvement | null>(null);
  const [nonConformity, setNonConformity] = useState<Partial<NonConformity>>({
    description: '',
    severity: 'minor',
    responsible: '',
    dueDate: '',
    status: 'open',
  });
  const [improvement, setImprovement] = useState<Partial<Improvement>>({
    description: '',
    responsible: '',
    dueDate: '',
    status: 'open',
  });
  const [newResult, setNewResult] = useState<Partial<AuditResult>>({
    findings: '',
  });
  const [date, setDate] = useState<Date | undefined>(new Date());
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchAuditResults = async () => {
      try {
        // Fetch audit results from Supabase with client_id filtering
        const { data: { session } } = await supabase.auth.getSession();
        const clientId = session?.user?.user_metadata?.client_id;
        
        if (!clientId) {
          setResults([]);
          setNonConformities([]);
          setImprovements([]);
          setUsers([]);
          return;
        }

        // Fetch actual users from Supabase with client_id filter
        const { data: usersData, error: usersError } = await supabase
          .from('users_auth')
          .select('id, username, email, role, active, client_id')
          .eq('client_id', clientId);

        if (usersError) throw usersError;
        
        // Transform to match User type - ensuring role is cast to UserRole
        const formattedUsers: User[] = usersData.map(u => ({
          id: u.id,
          username: u.username,
          name: u.username, // Using username as name since full_name might not be available
          email: u.email,
          role: u.role as UserRole, // Cast to UserRole type
          active: u.active
        }));
        
        setUsers(formattedUsers);

        // Fetch audit results with client_id filter
        const { data: resultsData, error: resultsError } = await supabase
          .from('audit_results')
          .select('*')
          .eq('audit_id', auditId)
          .eq('client_id', clientId);

        if (resultsError) {
          console.log('audit_results table might not exist, starting with empty results');
          setResults([]);
        } else {
          const transformedResults: AuditResult[] = (resultsData || []).map(result => ({
            id: result.id,
            auditId: result.audit_id,
            findings: result.findings || '',
            date: result.date || new Date().toISOString(),
            auditorId: result.auditor_id || '',
            status: result.status || 'open'
          }));
          setResults(transformedResults);
        }

        // Fetch non-conformities with client_id filter
        const { data: ncData, error: ncError } = await supabase
          .from('non_conformities')
          .select('*')
          .eq('audit_id', auditId)
          .eq('client_id', clientId);

        if (ncError) {
          console.log('non_conformities table might not exist, starting with empty data');
          setNonConformities([]);
        } else {
          const transformedNCs: NonConformity[] = (ncData || []).map(nc => ({
            id: nc.id,
            auditId: nc.audit_id,
            description: nc.description || '',
            severity: nc.severity as NonConformitySeverity || 'minor',
            responsible: nc.responsible || '',
            dueDate: nc.due_date || '',
            status: nc.status || 'open'
          }));
          setNonConformities(transformedNCs);
        }

        // Fetch improvements with client_id filter
        const { data: improvementsData, error: improvementsError } = await supabase
          .from('improvements')
          .select('*')
          .eq('audit_id', auditId)
          .eq('client_id', clientId);

        if (improvementsError) {
          console.log('improvements table might not exist, starting with empty data');
          setImprovements([]);
        } else {
          const transformedImprovements: Improvement[] = (improvementsData || []).map(imp => ({
            id: imp.id,
            auditId: imp.audit_id,
            description: imp.description || '',
            responsible: imp.responsible || '',
            dueDate: imp.due_date || '',
            status: imp.status || 'open'
          }));
          setImprovements(transformedImprovements);
        }

      } catch (error) {
        console.error("Error fetching audit results:", error);
        toast.error("Failed to load audit results.");
        // Set empty arrays on error to ensure no data leakage
        setResults([]);
        setNonConformities([]);
        setImprovements([]);
        setUsers([]);
      }
    };

    fetchAuditResults();
  }, [auditId]);

  const handleOpenResultModal = () => {
    setOpenResultModal(true);
  };

  const handleCloseResultModal = () => {
    setOpenResultModal(false);
    setSelectedResult(null);
    setNewResult({ findings: '' });
    setDate(undefined);
  };

  const handleOpenNonConformityModal = () => {
    setOpenNonConformityModal(true);
  };

  const handleCloseNonConformityModal = () => {
    setOpenNonConformityModal(false);
    setSelectedNonConformity(null);
    setNonConformity({ description: '', severity: 'minor', responsible: '', dueDate: '', status: 'open' });
  };

  const handleOpenImprovementModal = () => {
    setOpenImprovementModal(true);
  };

  const handleCloseImprovementModal = () => {
    setOpenImprovementModal(false);
    setSelectedImprovement(null);
    setImprovement({ description: '', responsible: '', dueDate: '', status: 'open' });
  };

  const handleCreateResult = async () => {
    if (!newResult.findings || !date) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const clientId = session?.user?.user_metadata?.client_id;
      
      if (!clientId) {
        toast.error("Client ID not found");
        return;
      }

      // Insert to database with client_id
      const { data: createdResult, error: createError } = await supabase
        .from('audit_results')
        .insert([{
          audit_id: auditId,
          findings: newResult.findings,
          date: date.toISOString().split('T')[0],
          auditor_id: "current-user", // We would normally get this from auth
          status: 'open',
          client_id: clientId
        }])
        .select()
        .single();

      if (createError) throw createError;

      const newResultItem: AuditResult = {
        id: createdResult.id,
        auditId: auditId,
        findings: createdResult.findings,
        date: createdResult.date,
        auditorId: createdResult.auditor_id,
        status: createdResult.status,
      };

      setResults(prev => [...prev, newResultItem]);
      toast.success("Audit result created successfully!");
      handleCloseResultModal();
      
    } catch (error: any) {
      console.error("Error creating audit result:", error);
      toast.error(error.message || "Failed to create audit result.");
    }
  };

  const handleCreateNonConformity = async () => {
    if (!nonConformity.description || !nonConformity.severity || !nonConformity.responsible || !nonConformity.dueDate || !nonConformity.status) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const clientId = session?.user?.user_metadata?.client_id;
      
      if (!clientId) {
        toast.error("Client ID not found");
        return;
      }

      // Insert to database with client_id
      const { data: createdNC, error: createError } = await supabase
        .from('non_conformities')
        .insert([{
          audit_id: auditId,
          description: nonConformity.description || '',
          severity: nonConformity.severity as NonConformitySeverity,
          responsible: nonConformity.responsible || '',
          due_date: nonConformity.dueDate || '',
          status: nonConformity.status || 'open',
          client_id: clientId
        }])
        .select()
        .single();

      if (createError) throw createError;

      const newNonConformityItem: NonConformity = {
        id: createdNC.id,
        auditId: auditId,
        description: createdNC.description || '',
        severity: createdNC.severity as NonConformitySeverity,
        responsible: createdNC.responsible || '',
        dueDate: createdNC.due_date || '',
        status: createdNC.status || 'open',
      };

      setNonConformities(prev => [...prev, newNonConformityItem]);
      toast.success("Non-conformity created successfully!");
      handleCloseNonConformityModal();
      
    } catch (error: any) {
      console.error("Error creating non-conformity:", error);
      toast.error(error.message || "Failed to create non-conformity.");
    }
  };

  const handleCreateImprovement = async () => {
    if (!improvement.description || !improvement.responsible || !improvement.dueDate || !improvement.status) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const clientId = session?.user?.user_metadata?.client_id;
      
      if (!clientId) {
        toast.error("Client ID not found");
        return;
      }

      // Insert to database with client_id
      const { data: createdImprovement, error: createError } = await supabase
        .from('improvements')
        .insert([{
          audit_id: auditId,
          description: improvement.description || '',
          responsible: improvement.responsible || '',
          due_date: improvement.dueDate || '',
          status: improvement.status || 'open',
          client_id: clientId
        }])
        .select()
        .single();

      if (createError) throw createError;

      const newImprovementItem: Improvement = {
        id: createdImprovement.id,
        auditId: auditId,
        description: createdImprovement.description || '',
        responsible: createdImprovement.responsible || '',
        dueDate: createdImprovement.due_date || '',
        status: createdImprovement.status || 'open',
      };

      setImprovements(prev => [...prev, newImprovementItem]);
      toast.success("Improvement created successfully!");
      handleCloseImprovementModal();
      
    } catch (error: any) {
      console.error("Error creating improvement:", error);
      toast.error(error.message || "Failed to create improvement.");
    }
  };

  const severityOptions: NonConformitySeverity[] = ["minor", "major", "critical"];

  // Helper function to get username for display
  const getUsernameById = (userId: string): string => {
    const user = users.find(u => u.id === userId);
    return user ? user.username : 'Unknown';
  };

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>Audit Results</CardTitle>
          <CardDescription>Manage audit results, non-conformities, and improvements.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 space-x-2">
            <Button onClick={handleOpenResultModal}>Add Result</Button>
            <Button onClick={handleOpenNonConformityModal}>Add Non-Conformity</Button>
            <Button onClick={handleOpenImprovementModal}>Add Improvement</Button>
          </div>

          <h3 className="text-lg font-semibold mt-6 mb-2">Results</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Findings</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Auditor</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.length > 0 ? (
                results.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>{result.findings}</TableCell>
                    <TableCell>{result.date}</TableCell>
                    <TableCell>{getUsernameById(result.auditorId)}</TableCell>
                    <TableCell>{result.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4">No results found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <h3 className="text-lg font-semibold mt-6 mb-2">Non-Conformities</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Responsible</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {nonConformities.length > 0 ? (
                nonConformities.map((nc) => (
                  <TableRow key={nc.id}>
                    <TableCell>{nc.description}</TableCell>
                    <TableCell>{nc.severity}</TableCell>
                    <TableCell>{getUsernameById(nc.responsible)}</TableCell>
                    <TableCell>{nc.dueDate}</TableCell>
                    <TableCell>{nc.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-4">No non-conformities found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <h3 className="text-lg font-semibold mt-6 mb-2">Improvements</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Responsible</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {improvements.length > 0 ? (
                improvements.map((imp) => (
                  <TableRow key={imp.id}>
                    <TableCell>{imp.description}</TableCell>
                    <TableCell>{getUsernameById(imp.responsible)}</TableCell>
                    <TableCell>{imp.dueDate}</TableCell>
                    <TableCell>{imp.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4">No improvements found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Result Modal */}
      {openResultModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Add Audit Result</h3>
              <div className="mt-2">
                <Label htmlFor="findings">Findings</Label>
                <Textarea
                  id="findings"
                  rows={3}
                  placeholder="Enter findings"
                  value={newResult.findings || ''}
                  onChange={(e) => setNewResult({ ...newResult, findings: e.target.value })}
                />
              </div>
              <div className="mt-2">
                <Label htmlFor="date">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="center" side="bottom">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      disabled={(date) =>
                        date > new Date()
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="items-center px-4 py-3 mt-4">
                <Button className="w-full mb-2" onClick={handleCreateResult}>
                  Create
                </Button>
                <Button className="w-full" variant="outline" onClick={handleCloseResultModal}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Non-Conformity Modal */}
      {openNonConformityModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Add Non-Conformity</h3>
              <div className="mt-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={3}
                  placeholder="Enter description"
                  value={nonConformity.description || ''}
                  onChange={(e) => setNonConformity({ ...nonConformity, description: e.target.value })}
                />
              </div>
              <div className="mt-2">
                <Label htmlFor="severity">Severity</Label>
                <Select 
                  value={nonConformity.severity}
                  onValueChange={(value) => setNonConformity({ ...nonConformity, severity: value as NonConformitySeverity })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    {severityOptions.map((severity) => (
                      <SelectItem key={severity} value={severity}>{severity}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-2">
                <Label htmlFor="responsible">Responsible</Label>
                <Select 
                  value={nonConformity.responsible}
                  onValueChange={(userValue) => setNonConformity({ ...nonConformity, responsible: userValue })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select responsible" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>{user.username}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  type="date"
                  id="dueDate"
                  value={nonConformity.dueDate || ''}
                  onChange={(e) => setNonConformity({ ...nonConformity, dueDate: e.target.value })}
                />
              </div>
              <div className="mt-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={nonConformity.status}
                  onValueChange={(value) => setNonConformity({ ...nonConformity, status: value })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="items-center px-4 py-3 mt-4">
                <Button className="w-full mb-2" onClick={handleCreateNonConformity}>
                  Create
                </Button>
                <Button className="w-full" variant="outline" onClick={handleCloseNonConformityModal}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Improvement Modal */}
      {openImprovementModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Add Improvement</h3>
              <div className="mt-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={3}
                  placeholder="Enter description"
                  value={improvement.description || ''}
                  onChange={(e) => setImprovement({ ...improvement, description: e.target.value })}
                />
              </div>
              <div className="mt-2">
                <Label htmlFor="responsible">Responsible</Label>
                <Select 
                  value={improvement.responsible}
                  onValueChange={(userValue) => setImprovement({ ...improvement, responsible: userValue })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select responsible" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>{user.username}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  type="date"
                  id="dueDate"
                  value={improvement.dueDate || ''}
                  onChange={(e) => setImprovement({ ...improvement, dueDate: e.target.value })}
                />
              </div>
              <div className="mt-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={improvement.status}
                  onValueChange={(value) => setImprovement({ ...improvement, status: value })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="items-center px-4 py-3 mt-4">
                <Button className="w-full mb-2" onClick={handleCreateImprovement}>
                  Create
                </Button>
                <Button className="w-full" variant="outline" onClick={handleCloseImprovementModal}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
