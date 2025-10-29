import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OrdineProdotti } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { FileText, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOrdineProdottiSchema } from "@shared/schema";
import type { z } from "zod";

export default function OrdiniFornitoriPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: ordini, isLoading } = useQuery<OrdineProdotti[]>({
    queryKey: ["/api/ordini-fornitori"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertOrdineProdottiSchema>>({
    resolver: zodResolver(insertOrdineProdottiSchema),
    defaultValues: {
      dataOrdine: new Date().toISOString().split("T")[0],
      nomeFornitore: "",
      stato: "in_corso",
      totale: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertOrdineProdottiSchema>) => {
      return await apiRequest("POST", "/api/ordini-fornitori", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ordini-fornitori"] });
      toast({ title: "Successo", description: "Ordine creato con successo" });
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
            <FileText className="w-8 h-8 text-primary" />
            Ordini Fornitori
          </h1>
          <p className="text-muted-foreground mt-1">Gestione ordini prodotti ai fornitori</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-ordine">
              <Plus className="w-4 h-4" />
              Nuovo Ordine
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Nuovo Ordine Fornitore</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nomeFornitore"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Fornitore *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="es. Beauty Supplies SRL" data-testid="input-nome-fornitore" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dataOrdine"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Ordine</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-data-ordine" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="totale"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Totale (€)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="0.00" data-testid="input-totale" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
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
                          <SelectItem value="in_corso">In Corso</SelectItem>
                          <SelectItem value="ricevuto">Ricevuto</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-ordine">
                    {createMutation.isPending ? "Creazione..." : "Crea Ordine"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{ordini?.length || 0} Ordini Fornitori</CardTitle>
        </CardHeader>
        <CardContent>
          {ordini && ordini.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">ID</TableHead>
                    <TableHead className="font-heading">Fornitore</TableHead>
                    <TableHead className="font-heading">Data Ordine</TableHead>
                    <TableHead className="font-heading">Totale</TableHead>
                    <TableHead className="font-heading">Stato</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordini.map((o) => (
                    <TableRow key={o.id} className="hover:bg-muted/30" data-testid={`row-ordine-${o.id}`}>
                      <TableCell className="font-mono text-sm text-muted-foreground">#{o.id}</TableCell>
                      <TableCell className="font-medium">{o.nomeFornitore}</TableCell>
                      <TableCell>{new Date(o.dataOrdine).toLocaleDateString("it-IT")}</TableCell>
                      <TableCell className="font-semibold">€{parseFloat(o.totale).toFixed(2)}</TableCell>
                      <TableCell>
                        <StatusBadge status={o.stato} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="Nessun Ordine"
              description="Crea il tuo primo ordine fornitore per gestire l'inventario."
              actionLabel="Crea Ordine"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
