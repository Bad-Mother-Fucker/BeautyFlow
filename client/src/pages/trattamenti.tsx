import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Trattamento } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { ClipboardList, Plus, Edit2, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTrattamentoSchema } from "@shared/schema";
import type { z } from "zod";

export default function TrattamentiPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: trattamenti, isLoading } = useQuery<Trattamento[]>({
    queryKey: ["/api/trattamenti"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertTrattamentoSchema>>({
    resolver: zodResolver(insertTrattamentoSchema),
    defaultValues: { nome: "", descrizione: "", durata: 60, prezzo: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertTrattamentoSchema>) => {
      return await apiRequest("POST", "/api/trattamenti", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trattamenti"] });
      toast({ title: "Successo", description: "Trattamento creato con successo" });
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

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/trattamenti/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trattamenti"] });
      toast({ title: "Successo", description: "Trattamento eliminato" });
    },
  });

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={6} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <ClipboardList className="w-8 h-8 text-primary" />
            Trattamenti
          </h1>
          <p className="text-muted-foreground mt-1">Gestione anagrafica trattamenti e servizi</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-trattamento">
              <Plus className="w-4 h-4" />
              Nuovo Trattamento
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Nuovo Trattamento</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Trattamento *</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-nome-trattamento" />
                      </FormControl>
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
                        <Textarea {...field} rows={3} data-testid="input-descrizione" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="durata"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Durata (minuti)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} data-testid="input-durata" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="prezzo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prezzo (€)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="0.00" data-testid="input-prezzo" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-trattamento">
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
                    <TableHead className="font-heading">Descrizione</TableHead>
                    <TableHead className="font-heading">Durata</TableHead>
                    <TableHead className="font-heading">Prezzo</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trattamenti.map((t) => (
                    <TableRow key={t.id} className="hover:bg-muted/30" data-testid={`row-trattamento-${t.id}`}>
                      <TableCell className="font-medium">{t.nome}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-md truncate">{t.descrizione || "-"}</TableCell>
                      <TableCell>{t.durata} min</TableCell>
                      <TableCell className="font-semibold">€{parseFloat(t.prezzo).toFixed(2)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-${t.id}`}>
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
                  ))}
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
    </div>
  );
}
