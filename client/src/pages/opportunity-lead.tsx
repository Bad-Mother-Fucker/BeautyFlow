// Opportunity Lead Page - Advanced table with filters, sorting, bulk actions
// Following design_guidelines.md: Professional data table with comprehensive features
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OpportunityLeadWithDetails } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import {
  TrendingUp,
  Plus,
  Search,
  Filter,
  Edit2,
  Eye,
  Trash2,
  Download,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertOpportunityLeadSchema } from "@shared/schema";

const formSchema = insertOpportunityLeadSchema.extend({
  nomeContatto: z.string().min(1, "Nome richiesto"),
  cognomeContatto: z.string().min(1, "Cognome richiesto"),
  emailContatto: z.string().email("Email non valida").optional().or(z.literal("")),
  telefonoContatto: z.string().optional(),
  campagnaContatto: z.string().optional(),
});

export default function OpportunityLeadPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statoFilter, setStatoFilter] = useState<string>("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: opportunities, isLoading } = useQuery<OpportunityLeadWithDetails[]>({
    queryKey: ["/api/opportunity-lead", searchQuery, statoFilter],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      stato: "aperta",
      data: new Date().toISOString().split("T")[0],
      nomeContatto: "",
      cognomeContatto: "",
      emailContatto: "",
      telefonoContatto: "",
      campagnaContatto: "",
      noteContatto: "",
      proposta: "",
      noteEsito: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const response = await apiRequest("POST", "/api/opportunity-lead", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunity-lead"] });
      toast({
        title: "Successo",
        description: "Opportunity Lead creata con successo",
      });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Errore",
        description: error.message || "Impossibile creare la opportunity",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/opportunity-lead/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunity-lead"] });
      toast({
        title: "Successo",
        description: "Opportunity eliminata con successo",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createMutation.mutate(data);
  };

  const filteredOpportunities = opportunities?.filter((opp) => {
    const matchesSearch = searchQuery === "" ||
      opp.contatto?.nome?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.contatto?.cognome?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.contatto?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStato = statoFilter === "all" || opp.stato === statoFilter;
    return matchesSearch && matchesStato;
  });

  const handleSelectAll = () => {
    if (selectedIds.length === filteredOpportunities?.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOpportunities?.map((opp) => opp.id) || []);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  if (authLoading || isLoading) {
    return (
      <div className="p-8">
        <TableSkeleton rows={8} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" />
            Opportunity Lead
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestisci e traccia lead da campagne marketing
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="gap-2"
              data-testid="button-create-opportunity-lead"
            >
              <Plus className="w-4 h-4" />
              Nuova Opportunity
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading">
                Nuova Opportunity Lead
              </DialogTitle>
              <DialogDescription>
                Inserisci i dati del lead da campagna marketing
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Contatto Info */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nomeContatto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-nome-contatto" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cognomeContatto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cognome *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-cognome-contatto" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="emailContatto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} data-testid="input-email-contatto" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="telefonoContatto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefono</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-telefono-contatto" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="campagnaContatto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campagna Marketing</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="es. Facebook Ads Q4" data-testid="input-campagna" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="proposta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proposta</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="es. Prova gratuita, Open day" data-testid="input-proposta" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="noteContatto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Note Contatto</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Risposte ai moduli, interessi specifici..."
                          rows={3}
                          data-testid="input-note-contatto"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Annulla
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-opportunity"
                  >
                    {createMutation.isPending ? "Creazione..." : "Crea Opportunity"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cerca per nome, cognome o email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-opportunities"
              />
            </div>

            <Select value={statoFilter} onValueChange={setStatoFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-stato-filter">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtra per stato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti gli stati</SelectItem>
                <SelectItem value="aperta">Aperta</SelectItem>
                <SelectItem value="chiusa_win">Chiusa - Win</SelectItem>
                <SelectItem value="chiusa_loss">Chiusa - Loss</SelectItem>
              </SelectContent>
            </Select>

            {selectedIds.length > 0 && (
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" />
                Esporta ({selectedIds.length})
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center justify-between">
            <span>
              {filteredOpportunities?.length || 0} Opportunity Lead
            </span>
            {selectedIds.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                {selectedIds.length} selezionate
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOpportunities && filteredOpportunities.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedIds.length === filteredOpportunities.length}
                        onCheckedChange={handleSelectAll}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead className="font-heading">ID</TableHead>
                    <TableHead className="font-heading">Contatto</TableHead>
                    <TableHead className="font-heading">Email / Telefono</TableHead>
                    <TableHead className="font-heading">Data</TableHead>
                    <TableHead className="font-heading">Campagna</TableHead>
                    <TableHead className="font-heading">Proposta</TableHead>
                    <TableHead className="font-heading">Stato</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOpportunities.map((opp) => (
                    <TableRow
                      key={opp.id}
                      className="hover:bg-muted/30 transition-colors"
                      data-testid={`row-opportunity-${opp.id}`}
                    >
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(opp.id)}
                          onCheckedChange={() => handleSelectOne(opp.id)}
                          data-testid={`checkbox-opportunity-${opp.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        #{opp.id}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium text-foreground">
                            {opp.contatto?.nome} {opp.contatto?.cognome}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm space-y-1">
                          {opp.contatto?.email && (
                            <div className="text-muted-foreground">
                              {opp.contatto.email}
                            </div>
                          )}
                          {opp.contatto?.telefono && (
                            <div className="text-muted-foreground">
                              {opp.contatto.telefono}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(opp.data).toLocaleDateString("it-IT")}
                      </TableCell>
                      <TableCell>
                        {opp.contatto?.campagna && (
                          <span className="inline-flex px-2 py-1 rounded-md bg-secondary text-secondary-foreground text-xs font-medium">
                            {opp.contatto.campagna}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="text-sm text-muted-foreground truncate">
                          {opp.proposta || "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={opp.stato} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            data-testid={`button-view-${opp.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            data-testid={`button-edit-${opp.id}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questa opportunity?")) {
                                deleteMutation.mutate(opp.id);
                              }
                            }}
                            data-testid={`button-delete-${opp.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="Nessuna Opportunity Lead"
              description="Crea la tua prima opportunity da campagne marketing per iniziare a tracciare i lead."
              actionLabel="Crea Opportunity"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
