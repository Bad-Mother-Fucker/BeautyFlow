import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Trattamento, InsertTrattamento } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { ClipboardList, Plus, Edit2, Trash2, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTrattamentoSchema } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

type VersioniForm = { label: string; prezzo: string }[];

export default function TrattamentiPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTrattamento, setEditingTrattamento] = useState<Trattamento | null>(null);
  const [versioni, setVersioni] = useState<VersioniForm>([{ label: "", prezzo: "" }]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Non autorizzato", description: "Accesso richiesto. Reindirizzamento...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: trattamenti, isLoading } = useQuery<Trattamento[]>({
    queryKey: ["/api/trattamenti"],
    enabled: isAuthenticated,
  });

  const form = useForm<InsertTrattamento>({
    resolver: zodResolver(insertTrattamentoSchema),
    defaultValues: { 
      nome: "", 
      descrizione: null, 
      tipo: "",
      versioni: {}
    },
  });

  const editForm = useForm<InsertTrattamento>({
    resolver: zodResolver(insertTrattamentoSchema),
    defaultValues: { 
      nome: "", 
      descrizione: null, 
      tipo: "",
      versioni: {}
    },
  });

  const addVersione = () => {
    setVersioni([...versioni, { label: "", prezzo: "" }]);
  };

  const removeVersione = (index: number) => {
    if (versioni.length > 1) {
      setVersioni(versioni.filter((_, i) => i !== index));
    }
  };

  const updateVersione = (index: number, field: "label" | "prezzo", value: string) => {
    const updated = [...versioni];
    updated[index][field] = value;
    setVersioni(updated);
  };

  const versioniToRecord = (v: VersioniForm): Record<string, number> => {
    const record: Record<string, number> = {};
    v.forEach((item) => {
      if (item.label && item.prezzo) {
        record[item.label] = parseFloat(item.prezzo);
      }
    });
    return record;
  };

  const recordToVersioni = (record: Record<string, number>): VersioniForm => {
    return Object.entries(record).map(([label, prezzo]) => ({ label, prezzo: prezzo.toString() }));
  };

  const createMutation = useMutation({
    mutationFn: async (data: InsertTrattamento) => {
      return await apiRequest("POST", "/api/trattamenti", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trattamenti"] });
      toast({ title: "Successo", description: "Trattamento creato con successo" });
      setIsCreateDialogOpen(false);
      form.reset();
      setVersioni([{ label: "", prezzo: "" }]);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Non autorizzato", description: "Accesso richiesto. Reindirizzamento...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: InsertTrattamento }) => {
      return await apiRequest("PUT", `/api/trattamenti/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trattamenti"] });
      toast({ title: "Successo", description: "Trattamento aggiornato" });
      setIsEditDialogOpen(false);
      setEditingTrattamento(null);
      setVersioni([{ label: "", prezzo: "" }]);
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/trattamenti/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trattamenti"] });
      toast({ title: "Successo", description: "Trattamento eliminato" });
    },
  });

  const handleCreate = (data: InsertTrattamento) => {
    const versioniRecord = versioniToRecord(versioni);
    if (Object.keys(versioniRecord).length === 0) {
      toast({ title: "Errore", description: "Aggiungi almeno una versione/prezzo", variant: "destructive" });
      return;
    }
    createMutation.mutate({ ...data, versioni: versioniRecord });
  };

  const handleEdit = (trattamento: Trattamento) => {
    setEditingTrattamento(trattamento);
    editForm.reset({
      nome: trattamento.nome,
      descrizione: trattamento.descrizione || "",
      tipo: trattamento.tipo,
      versioni: trattamento.versioni as Record<string, number>,
    });
    setVersioni(recordToVersioni(trattamento.versioni as Record<string, number>));
    setIsEditDialogOpen(true);
  };

  const handleUpdate = (data: InsertTrattamento) => {
    if (!editingTrattamento) return;
    const versioniRecord = versioniToRecord(versioni);
    if (Object.keys(versioniRecord).length === 0) {
      toast({ title: "Errore", description: "Aggiungi almeno una versione/prezzo", variant: "destructive" });
      return;
    }
    updateMutation.mutate({ id: editingTrattamento.id, data: { ...data, versioni: versioniRecord } });
  };

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={6} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <ClipboardList className="w-8 h-8 text-primary" />
            Catalogo Trattamenti
          </h1>
          <p className="text-muted-foreground mt-1">Gestione servizi con versioni e prezzi multipli</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-trattamento">
              <Plus className="w-4 h-4" />
              Nuovo Trattamento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading">Nuovo Trattamento</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Trattamento *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Es: Epilazione Laser" data-testid="input-nome" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-tipo">
                            <SelectValue placeholder="Seleziona tipo trattamento" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="epilazione">Epilazione</SelectItem>
                          <SelectItem value="pulizia viso">Pulizia Viso</SelectItem>
                          <SelectItem value="laser">Laser</SelectItem>
                          <SelectItem value="ipl">IPL</SelectItem>
                          <SelectItem value="peeling">Peeling</SelectItem>
                          <SelectItem value="massaggio">Massaggio</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>Categoria del trattamento</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="descrizione"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrizione</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          value={field.value ?? ""} 
                          rows={2} 
                          placeholder="Descrizione opzionale" 
                          data-testid="input-descrizione" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <FormLabel>Versioni / Prezzi *</FormLabel>
                    <Button type="button" variant="outline" size="sm" onClick={addVersione} data-testid="button-add-versione">
                      <Plus className="w-4 h-4 mr-1" />
                      Aggiungi Versione
                    </Button>
                  </div>
                  <FormDescription>
                    Aggiungi le varianti del trattamento (es: "Braccia" → 48.00, "Gambe" → 65.00)
                  </FormDescription>
                  <div className="space-y-2">
                    {versioni.map((v, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Input
                          placeholder="Nome versione (es: Braccia)"
                          value={v.label}
                          onChange={(e) => updateVersione(index, "label", e.target.value)}
                          data-testid={`input-versione-label-${index}`}
                        />
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Prezzo (€)"
                          value={v.prezzo}
                          onChange={(e) => updateVersione(index, "prezzo", e.target.value)}
                          className="w-32"
                          data-testid={`input-versione-prezzo-${index}`}
                        />
                        {versioni.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeVersione(index)}
                            data-testid={`button-remove-versione-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                    {createMutation.isPending ? "Creazione..." : "Crea Trattamento"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{trattamenti?.length || 0} Trattamenti</CardTitle>
        </CardHeader>
        <CardContent>
          {trattamenti && trattamenti.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Nome</TableHead>
                    <TableHead className="font-heading">Tipo</TableHead>
                    <TableHead className="font-heading">Descrizione</TableHead>
                    <TableHead className="font-heading">Versioni / Prezzi</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trattamenti.map((t) => {
                    const versioniRecord = t.versioni as Record<string, number>;
                    return (
                      <TableRow key={t.id} className="hover:bg-muted/30" data-testid={`row-trattamento-${t.id}`}>
                        <TableCell className="font-medium">{t.nome}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">{t.tipo}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                          {t.descrizione || "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(versioniRecord).map(([label, prezzo]) => (
                              <Badge key={label} variant="secondary" className="text-xs">
                                {label}: €{prezzo.toFixed(2)}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8" 
                              onClick={() => handleEdit(t)}
                              data-testid={`button-edit-${t.id}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => {
                                if (confirm("Sei sicuro di voler eliminare questo trattamento?")) {
                                  deleteMutation.mutate(t.id);
                                }
                              }}
                              data-testid={`button-delete-${t.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="Nessun Trattamento"
              description="Crea il tuo primo trattamento per iniziare a gestire i servizi."
              actionLabel="Crea Trattamento"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">Modifica Trattamento</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdate)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Trattamento *</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-nome" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="tipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-edit-tipo">
                          <SelectValue placeholder="Seleziona tipo trattamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="epilazione">Epilazione</SelectItem>
                        <SelectItem value="pulizia viso">Pulizia Viso</SelectItem>
                        <SelectItem value="laser">Laser</SelectItem>
                        <SelectItem value="ipl">IPL</SelectItem>
                        <SelectItem value="peeling">Peeling</SelectItem>
                        <SelectItem value="massaggio">Massaggio</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>Categoria del trattamento</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="descrizione"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrizione</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        value={field.value ?? ""} 
                        rows={2} 
                        data-testid="input-edit-descrizione" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <FormLabel>Versioni / Prezzi *</FormLabel>
                  <Button type="button" variant="outline" size="sm" onClick={addVersione} data-testid="button-edit-add-versione">
                    <Plus className="w-4 h-4 mr-1" />
                    Aggiungi Versione
                  </Button>
                </div>
                <div className="space-y-2">
                  {versioni.map((v, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <Input
                        placeholder="Nome versione"
                        value={v.label}
                        onChange={(e) => updateVersione(index, "label", e.target.value)}
                        data-testid={`input-edit-versione-label-${index}`}
                      />
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Prezzo"
                        value={v.prezzo}
                        onChange={(e) => updateVersione(index, "prezzo", e.target.value)}
                        className="w-32"
                        data-testid={`input-edit-versione-prezzo-${index}`}
                      />
                      {versioni.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeVersione(index)}
                          data-testid={`button-edit-remove-versione-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>Annulla</Button>
                <Button type="submit" disabled={updateMutation.isPending} data-testid="button-submit-edit">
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
