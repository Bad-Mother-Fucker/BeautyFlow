import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OpportunityCustomer } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { TrendingUp, Plus, Edit2, Eye, Trash2, ArrowUpDown } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOpportunityCustomerSchema } from "@shared/schema";
import type { z } from "zod";

export default function OpportunityCustomerPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState<OpportunityCustomer | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statoFilter, setStatoFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortField, setSortField] = useState<"id" | "clienteId" | "data">("data");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: opportunities, isLoading } = useQuery<OpportunityCustomer[]>({
    queryKey: ["/api/opportunity-customer"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertOpportunityCustomerSchema>>({
    resolver: zodResolver(insertOpportunityCustomerSchema),
    defaultValues: {
      stato: "aperta",
      data: new Date().toISOString().split("T")[0],
      proposta: "",
      noteEsito: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertOpportunityCustomerSchema>) => {
      return await apiRequest("POST", "/api/opportunity-customer", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunity-customer"] });
      toast({ title: "Successo", description: "Opportunity Customer creata con successo" });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<z.infer<typeof insertOpportunityCustomerSchema>> }) => {
      return await apiRequest("PUT", `/api/opportunity-customer/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunity-customer"] });
      toast({ title: "Successo", description: "Opportunity aggiornata con successo" });
      setIsEditDialogOpen(false);
      setEditingOpportunity(null);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/opportunity-customer/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunity-customer"] });
      toast({ title: "Successo", description: "Opportunity eliminata con successo" });
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      await Promise.all(ids.map(id => apiRequest("DELETE", `/api/opportunity-customer/${id}`, undefined)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunity-customer"] });
      toast({ title: "Successo", description: `${selectedIds.length} opportunities eliminate` });
      setSelectedIds([]);
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (opp: OpportunityCustomer) => {
    setEditingOpportunity(opp);
    form.setValue("clienteId", opp.clienteId);
    form.setValue("proposta", opp.proposta || "");
    form.setValue("data", opp.data);
    form.setValue("operatoreId", opp.operatoreId);
    form.setValue("stato", opp.stato);
    form.setValue("noteEsito", opp.noteEsito || "");
    setIsEditDialogOpen(true);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredOpportunities?.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOpportunities?.map(o => o.id) || []);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSort = (field: "id" | "clienteId" | "data") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredOpportunities = opportunities
    ?.filter((opp) => {
      const matchesStato = statoFilter === "all" || opp.stato === statoFilter;
      const matchesSearch = !searchQuery || 
        opp.proposta?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.id.toString().includes(searchQuery) ||
        opp.clienteId.toString().includes(searchQuery) ||
        opp.noteEsito?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStato && matchesSearch;
    })
    .sort((a, b) => {
      const multiplier = sortOrder === "asc" ? 1 : -1;
      if (sortField === "data") {
        return multiplier * (new Date(a.data).getTime() - new Date(b.data).getTime());
      }
      return multiplier * (a[sortField] - b[sortField]);
    });

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={8} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" />
            Opportunity Customer
          </h1>
          <p className="text-muted-foreground mt-1">Gestisci opportunity per clienti esistenti</p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-opportunity-customer">
              <Plus className="w-4 h-4" />
              Nuova Opportunity
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading">Nuova Opportunity Customer</DialogTitle>
              <DialogDescription>Crea un'opportunità per un cliente esistente</DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="clienteId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente ID *</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} data-testid="input-cliente-id" />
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
                        <Input {...field} placeholder="es. Pacchetto Benessere, Trattamento Anti-Età" data-testid="input-proposta" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="data"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-data" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="operatoreId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Operatore ID</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)} data-testid="input-operatore-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stato"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stato</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-stato">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="aperta">Aperta</SelectItem>
                          <SelectItem value="chiusa_win">Chiusa - Win</SelectItem>
                          <SelectItem value="chiusa_loss">Chiusa - Loss</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="noteEsito"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Note Esito</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} data-testid="input-note-esito" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-opportunity">
                    {createMutation.isPending ? "Creazione..." : "Crea Opportunity"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setEditingOpportunity(null);
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading">Modifica Opportunity Customer</DialogTitle>
              <DialogDescription>Aggiorna i dettagli dell'opportunità</DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => {
                if (editingOpportunity) {
                  updateMutation.mutate({ id: editingOpportunity.id, data });
                }
              })} className="space-y-4">
                <FormField
                  control={form.control}
                  name="clienteId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente ID *</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} data-testid="input-cliente-id-edit" />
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
                        <Input {...field} data-testid="input-proposta-edit" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stato"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stato</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-stato-edit">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="aperta">Aperta</SelectItem>
                          <SelectItem value="chiusa_win">Chiusa - Win</SelectItem>
                          <SelectItem value="chiusa_loss">Chiusa - Loss</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="noteEsito"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Note Esito</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} data-testid="input-note-esito-edit" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={updateMutation.isPending} data-testid="button-submit-opportunity-edit">
                    {updateMutation.isPending ? "Aggiornamento..." : "Aggiorna Opportunity"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <Card className="bg-primary/10 border-primary">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-medium">{selectedIds.length} selezionati</span>
                <Button variant="outline" size="sm" onClick={() => setSelectedIds([])} data-testid="button-clear-selection">
                  Deseleziona
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm(`Eliminare ${selectedIds.length} opportunities?`)) {
                      bulkDeleteMutation.mutate(selectedIds);
                    }
                  }}
                  disabled={bulkDeleteMutation.isPending}
                  data-testid="button-bulk-delete"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Elimina selezionati
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <Input
              placeholder="Cerca per ID, Cliente, Proposta, Note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:flex-1"
              data-testid="input-search"
            />
            <Select value={statoFilter} onValueChange={setStatoFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-stato-filter">
                <SelectValue placeholder="Filtra per stato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti gli stati</SelectItem>
                <SelectItem value="aperta">Aperta</SelectItem>
                <SelectItem value="chiusa_win">Chiusa - Win</SelectItem>
                <SelectItem value="chiusa_loss">Chiusa - Loss</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{filteredOpportunities?.length || 0} Opportunity Customer</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOpportunities && filteredOpportunities.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[50px]">
                      <input
                        type="checkbox"
                        checked={selectedIds.length === filteredOpportunities?.length && filteredOpportunities.length > 0}
                        onChange={toggleSelectAll}
                        className="cursor-pointer"
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead className="font-heading">
                      <Button variant="ghost" size="sm" onClick={() => handleSort("id")} className="h-8 px-2" data-testid="sort-id">
                        ID <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="font-heading">
                      <Button variant="ghost" size="sm" onClick={() => handleSort("clienteId")} className="h-8 px-2" data-testid="sort-cliente">
                        Cliente ID <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="font-heading">
                      <Button variant="ghost" size="sm" onClick={() => handleSort("data")} className="h-8 px-2" data-testid="sort-data">
                        Data <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="font-heading">Proposta</TableHead>
                    <TableHead className="font-heading">Stato</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOpportunities.map((opp) => (
                    <TableRow key={opp.id} className="hover:bg-muted/30" data-testid={`row-opportunity-${opp.id}`}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(opp.id)}
                          onChange={() => toggleSelect(opp.id)}
                          className="cursor-pointer"
                          data-testid={`checkbox-select-${opp.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">#{opp.id}</TableCell>
                      <TableCell className="font-medium">Cliente #{opp.clienteId}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(opp.data).toLocaleDateString("it-IT")}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="text-sm text-muted-foreground truncate">{opp.proposta || "-"}</div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={opp.stato} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-view-${opp.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(opp)}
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
              title="Nessuna Opportunity Customer"
              description="Crea la tua prima opportunity per un cliente esistente."
              actionLabel="Crea Opportunity"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
