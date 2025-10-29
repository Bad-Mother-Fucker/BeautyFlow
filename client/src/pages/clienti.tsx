// Clienti Page - Advanced table with CRUD, filters, sorting, bulk actions
// Following design_guidelines.md: Professional data table with comprehensive features
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Cliente } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { Users, Plus, Edit2, Trash2, ArrowUpDown, Search, Filter, Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClienteSchema } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { z } from "zod";

// Extended form schema to include contact data
const formSchema = insertClienteSchema.extend({
  nome: z.string().min(1, "Nome richiesto"),
  cognome: z.string().min(1, "Cognome richiesto"),
  email: z.string().email("Email non valida").optional().or(z.literal("")),
  telefono: z.string().optional(),
  noteContatto: z.string().optional(),
  campagna: z.string().optional(),
}).omit({ contattoId: true });

export default function ClientiPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortField, setSortField] = useState<"id" | "nome" | "cognome">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [recensioneFilter, setRecensioneFilter] = useState<string>("all");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: clienti, isLoading } = useQuery<Cliente[]>({
    queryKey: ["/api/clienti"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      cognome: "",
      email: "",
      telefono: "",
      noteContatto: "",
      campagna: "",
      fototipo: undefined,
      keapId: undefined,
      recensioneInviata: false,
      paccoReferralRicevuto: false,
      referralId: undefined,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      return await apiRequest("POST", "/api/clienti", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clienti"] });
      toast({ title: "Successo", description: "Cliente creato con successo" });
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
    mutationFn: async ({ id, data }: { id: number; data: Partial<z.infer<typeof formSchema>> }) => {
      return await apiRequest("PUT", `/api/clienti/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clienti"] });
      toast({ title: "Successo", description: "Cliente aggiornato con successo" });
      setIsEditDialogOpen(false);
      setEditingCliente(null);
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
      await apiRequest("DELETE", `/api/clienti/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clienti"] });
      toast({ title: "Successo", description: "Cliente eliminato con successo" });
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      await Promise.all(ids.map(id => apiRequest("DELETE", `/api/clienti/${id}`, undefined)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clienti"] });
      toast({ title: "Successo", description: `${selectedIds.length} clienti eliminati` });
      setSelectedIds([]);
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (cliente: Cliente) => {
    setEditingCliente(cliente);
    form.setValue("nome", cliente.nome || "");
    form.setValue("cognome", cliente.cognome || "");
    form.setValue("email", cliente.email || "");
    form.setValue("telefono", cliente.telefono || "");
    form.setValue("noteContatto", cliente.noteContatto || "");
    form.setValue("campagna", cliente.campagna || "");
    form.setValue("fototipo", cliente.fototipo || undefined);
    form.setValue("keapId", cliente.keapId || undefined);
    form.setValue("recensioneInviata", cliente.recensioneInviata || false);
    form.setValue("paccoReferralRicevuto", cliente.paccoReferralRicevuto || false);
    form.setValue("referralId", cliente.referralId || undefined);
    setIsEditDialogOpen(true);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredClienti?.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredClienti?.map(c => c.id) || []);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSort = (field: "id" | "nome" | "cognome") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredClienti = clienti
    ?.filter((cliente) => {
      const matchesRecensione = 
        recensioneFilter === "all" || 
        (recensioneFilter === "inviata" && cliente.recensioneInviata) ||
        (recensioneFilter === "non_inviata" && !cliente.recensioneInviata);
      
      const matchesSearch = !searchQuery || 
        cliente.nome?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cliente.cognome?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cliente.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cliente.telefono?.includes(searchQuery) ||
        cliente.id.toString().includes(searchQuery);
      
      return matchesRecensione && matchesSearch;
    })
    .sort((a, b) => {
      const multiplier = sortOrder === "asc" ? 1 : -1;
      if (sortField === "nome") {
        return multiplier * ((a.nome || "").localeCompare(b.nome || ""));
      }
      if (sortField === "cognome") {
        return multiplier * ((a.cognome || "").localeCompare(b.cognome || ""));
      }
      return multiplier * (a.id - b.id);
    });

  if (authLoading || isLoading) {
    return (
      <div className="p-6 md:p-8">
        <TableSkeleton rows={10} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Clienti
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestione anagrafica clienti e storico
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-cliente">
              <Plus className="w-4 h-4" />
              Nuovo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Crea Nuovo Cliente</DialogTitle>
              <DialogDescription>
                Inserisci i dati del nuovo cliente
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-nome" placeholder="Nome" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cognome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cognome *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-cognome" placeholder="Cognome" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input {...field} type="email" data-testid="input-email" placeholder="email@esempio.it" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="telefono"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefono</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-telefono" placeholder="+39 123 456 7890" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="campagna"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campagna Marketing</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-campagna" placeholder="es. Facebook Ads Primavera 2025" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fototipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fototipo (1-6)</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="number" 
                          min={1} 
                          max={6}
                          data-testid="input-fototipo" 
                          placeholder="1-6"
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const val = e.target.value === "" ? undefined : parseInt(e.target.value);
                            field.onChange(val);
                          }}
                        />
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
                      <FormLabel>Note</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="input-note" placeholder="Note aggiuntive sul cliente..." rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="recensioneInviata"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-3 space-y-0">
                        <FormControl>
                          <Checkbox 
                            checked={field.value} 
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-recensione"
                          />
                        </FormControl>
                        <FormLabel className="!mt-0">Recensione Inviata</FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="paccoReferralRicevuto"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-3 space-y-0">
                        <FormControl>
                          <Checkbox 
                            checked={field.value} 
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-referral"
                          />
                        </FormControl>
                        <FormLabel className="!mt-0">Pacco Referral Ricevuto</FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    data-testid="button-cancel-create"
                  >
                    Annulla
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending}
                    data-testid="button-submit-create"
                  >
                    {createMutation.isPending ? "Creazione..." : "Crea Cliente"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center justify-between flex-wrap gap-4">
            <span>Lista Clienti ({filteredClienti?.length || 0})</span>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cerca clienti..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={recensioneFilter} onValueChange={setRecensioneFilter}>
                <SelectTrigger className="w-48" data-testid="select-filter-recensione">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutti i clienti</SelectItem>
                  <SelectItem value="inviata">Recensione inviata</SelectItem>
                  <SelectItem value="non_inviata">Recensione non inviata</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Bulk Actions Bar */}
          {selectedIds.length > 0 && (
            <div className="mb-4 p-4 bg-accent/50 rounded-md flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedIds.length} cliente/i selezionato/i
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIds([])}
                  data-testid="button-deselect-all"
                >
                  Deseleziona Tutti
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm(`Sei sicuro di voler eliminare ${selectedIds.length} cliente/i?`)) {
                      bulkDeleteMutation.mutate(selectedIds);
                    }
                  }}
                  disabled={bulkDeleteMutation.isPending}
                  data-testid="button-bulk-delete"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {bulkDeleteMutation.isPending ? "Eliminazione..." : "Elimina Selezionati"}
                </Button>
              </div>
            </div>
          )}

          {/* Table */}
          {filteredClienti && filteredClienti.length > 0 ? (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedIds.length === filteredClienti.length}
                        onCheckedChange={toggleSelectAll}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort("id")}
                        data-testid="sort-id"
                      >
                        ID <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort("nome")}
                        data-testid="sort-nome"
                      >
                        Nome <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort("cognome")}
                        data-testid="sort-cognome"
                      >
                        Cognome <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Telefono</TableHead>
                    <TableHead>Campagna</TableHead>
                    <TableHead>Fototipo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClienti.map((cliente) => (
                    <TableRow key={cliente.id} data-testid={`row-cliente-${cliente.id}`}>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(cliente.id)}
                          onCheckedChange={() => toggleSelect(cliente.id)}
                          data-testid={`checkbox-select-${cliente.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium" data-testid={`text-id-${cliente.id}`}>
                        {cliente.id}
                      </TableCell>
                      <TableCell data-testid={`text-nome-${cliente.id}`}>
                        {cliente.nome}
                      </TableCell>
                      <TableCell data-testid={`text-cognome-${cliente.id}`}>
                        {cliente.cognome}
                      </TableCell>
                      <TableCell className="text-muted-foreground" data-testid={`text-email-${cliente.id}`}>
                        {cliente.email || "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground" data-testid={`text-telefono-${cliente.id}`}>
                        {cliente.telefono || "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm" data-testid={`text-campagna-${cliente.id}`}>
                        {cliente.campagna || "-"}
                      </TableCell>
                      <TableCell className="text-center" data-testid={`text-fototipo-${cliente.id}`}>
                        {cliente.fototipo ? (
                          <Badge variant="outline" className="text-xs">
                            {cliente.fototipo}
                          </Badge>
                        ) : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {cliente.recensioneInviata && (
                            <Badge variant="secondary" className="text-xs" data-testid={`badge-recensione-${cliente.id}`}>
                              Recensione
                            </Badge>
                          )}
                          {cliente.paccoReferralRicevuto && (
                            <Badge variant="secondary" className="text-xs" data-testid={`badge-referral-${cliente.id}`}>
                              Referral
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/clienti/${cliente.id}`)}
                            data-testid={`button-detail-${cliente.id}`}
                            title="Vedi dettagli"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(cliente)}
                            data-testid={`button-edit-${cliente.id}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questo cliente?")) {
                                deleteMutation.mutate(cliente.id);
                              }
                            }}
                            data-testid={`button-delete-${cliente.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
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
              icon={Users}
              title="Nessun Cliente"
              description="Aggiungi il tuo primo cliente per iniziare a gestire la tua base clienti."
              actionLabel="Crea Cliente"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifica Cliente</DialogTitle>
            <DialogDescription>
              Aggiorna i dati del cliente
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => {
              if (editingCliente) {
                updateMutation.mutate({ id: editingCliente.id, data });
              }
            })} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome *</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-edit-nome" placeholder="Nome" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cognome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cognome *</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-edit-cognome" placeholder="Cognome" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} type="email" data-testid="input-edit-email" placeholder="email@esempio.it" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="telefono"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefono</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-edit-telefono" placeholder="+39 123 456 7890" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="campagna"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campagna Marketing</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-campagna" placeholder="es. Facebook Ads Primavera 2025" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fototipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fototipo (1-6)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number" 
                        min={1} 
                        max={6}
                        data-testid="input-edit-fototipo" 
                        placeholder="1-6"
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const val = e.target.value === "" ? undefined : parseInt(e.target.value);
                          field.onChange(val);
                        }}
                      />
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
                    <FormLabel>Note</FormLabel>
                    <FormControl>
                      <Textarea {...field} data-testid="input-edit-note" placeholder="Note aggiuntive sul cliente..." rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="recensioneInviata"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-3 space-y-0">
                      <FormControl>
                        <Checkbox 
                          checked={field.value} 
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-edit-recensione"
                        />
                      </FormControl>
                      <FormLabel className="!mt-0">Recensione Inviata</FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paccoReferralRicevuto"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-3 space-y-0">
                      <FormControl>
                        <Checkbox 
                          checked={field.value} 
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-edit-referral"
                        />
                      </FormControl>
                      <FormLabel className="!mt-0">Pacco Referral Ricevuto</FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingCliente(null);
                  }}
                  data-testid="button-cancel-edit"
                >
                  Annulla
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateMutation.isPending}
                  data-testid="button-submit-edit"
                >
                  {updateMutation.isPending ? "Salvataggio..." : "Salva Modifiche"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
