import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Promozione } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { Tag, Plus, Edit2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPromozioneSchema } from "@shared/schema";
import type { z } from "zod";

export default function PromozioniPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: promozioni, isLoading } = useQuery<Promozione[]>({
    queryKey: ["/api/promozioni"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertPromozioneSchema>>({
    resolver: zodResolver(insertPromozioneSchema),
    defaultValues: { nome: "", descrizione: "", sconto: "", dataInizio: "", dataFine: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertPromozioneSchema>) => {
      return await apiRequest("POST", "/api/promozioni", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promozioni"] });
      toast({ title: "Successo", description: "Promozione creata con successo" });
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

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={6} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <Tag className="w-8 h-8 text-primary" />
            Promozioni
          </h1>
          <p className="text-muted-foreground mt-1">Gestione promozioni e offerte speciali</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-promozione">
              <Plus className="w-4 h-4" />
              Nuova Promozione
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Nuova Promozione</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Promozione *</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-nome-promozione" />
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
                        <Textarea {...field} rows={2} data-testid="input-descrizione" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sconto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sconto (€ o %)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="10% o 5.00€" data-testid="input-sconto" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dataInizio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Inizio</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-data-inizio" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dataFine"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Fine</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-data-fine" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-promozione">
                    {createMutation.isPending ? "Creazione..." : "Crea Promozione"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{promozioni?.length || 0} Promozioni</CardTitle>
        </CardHeader>
        <CardContent>
          {promozioni && promozioni.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Nome</TableHead>
                    <TableHead className="font-heading">Descrizione</TableHead>
                    <TableHead className="font-heading">Sconto</TableHead>
                    <TableHead className="font-heading">Periodo</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {promozioni.map((p) => (
                    <TableRow key={p.id} className="hover:bg-muted/30" data-testid={`row-promozione-${p.id}`}>
                      <TableCell className="font-medium">{p.nome}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-md truncate">{p.descrizione || "-"}</TableCell>
                      <TableCell className="font-semibold text-primary">{p.sconto || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.dataInizio ? new Date(p.dataInizio).toLocaleDateString("it-IT") : "-"} → {p.dataFine ? new Date(p.dataFine).toLocaleDateString("it-IT") : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-${p.id}`}>
                            <Edit2 className="w-4 h-4" />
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
              icon={Tag}
              title="Nessuna Promozione"
              description="Crea la tua prima promozione per attirare nuovi clienti."
              actionLabel="Crea Promozione"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
