import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Operatore } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { UserCog, Plus, Edit2, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOperatoreSchema } from "@shared/schema";
import type { z } from "zod";

export default function OperatoriPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: operatori, isLoading } = useQuery<Operatore[]>({
    queryKey: ["/api/operatori"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertOperatoreSchema>>({
    resolver: zodResolver(insertOperatoreSchema),
    defaultValues: { nome: "", cognome: "", ruolo: "", email: "", telefono: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertOperatoreSchema>) => {
      return await apiRequest("POST", "/api/operatori", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/operatori"] });
      toast({ title: "Successo", description: "Operatore creato con successo" });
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
      await apiRequest("DELETE", `/api/operatori/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/operatori"] });
      toast({ title: "Successo", description: "Operatore eliminato" });
    },
  });

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={5} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <UserCog className="w-8 h-8 text-primary" />
            Operatori
          </h1>
          <p className="text-muted-foreground mt-1">Gestione personale e collaboratori</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-operatore">
              <Plus className="w-4 h-4" />
              Nuovo Operatore
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Nuovo Operatore</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-nome" />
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
                          <Input {...field} data-testid="input-cognome" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="ruolo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ruolo</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="es. Estetista, Receptionist" data-testid="input-ruolo" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} data-testid="input-email" />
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
                          <Input {...field} data-testid="input-telefono" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-operatore">
                    {createMutation.isPending ? "Creazione..." : "Crea Operatore"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{operatori?.length || 0} Operatori</CardTitle>
        </CardHeader>
        <CardContent>
          {operatori && operatori.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Nome</TableHead>
                    <TableHead className="font-heading">Ruolo</TableHead>
                    <TableHead className="font-heading">Email</TableHead>
                    <TableHead className="font-heading">Telefono</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {operatori.map((op) => (
                    <TableRow key={op.id} className="hover:bg-muted/30" data-testid={`row-operatore-${op.id}`}>
                      <TableCell className="font-medium">{op.nome} {op.cognome}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{op.ruolo || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{op.email || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{op.telefono || "-"}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-${op.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questo operatore?")) {
                                deleteMutation.mutate(op.id);
                              }
                            }}
                            data-testid={`button-delete-${op.id}`}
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
              icon={UserCog}
              title="Nessun Operatore"
              description="Aggiungi i tuoi collaboratori per gestire il personale."
              actionLabel="Aggiungi Operatore"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
