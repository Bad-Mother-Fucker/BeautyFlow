import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Acquisto } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { ShoppingCart, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAcquistoSchema } from "@shared/schema";
import type { z } from "zod";

export default function AcquistiPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: acquisti, isLoading } = useQuery<Acquisto[]>({
    queryKey: ["/api/acquisti"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertAcquistoSchema>>({
    resolver: zodResolver(insertAcquistoSchema),
    defaultValues: {
      data: new Date().toISOString().split("T")[0],
      totale: "",
      metodoPagamento: "contanti",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertAcquistoSchema>) => {
      return await apiRequest("POST", "/api/acquisti", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/acquisti"] });
      toast({ title: "Successo", description: "Acquisto registrato con successo" });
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
    return <div className="p-8"><TableSkeleton rows={8} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-primary" />
            Acquisti / POS
          </h1>
          <p className="text-muted-foreground mt-1">Registrazione vendite e transazioni</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-acquisto">
              <Plus className="w-4 h-4" />
              Registra Acquisto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Registra Acquisto</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="data"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-data" />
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
                      <FormLabel>Totale (€) *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="0.00" data-testid="input-totale" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="metodoPagamento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Metodo Pagamento</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-metodo-pagamento">
                            <SelectValue placeholder="Seleziona metodo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="contanti">Contanti</SelectItem>
                          <SelectItem value="carta">Carta</SelectItem>
                          <SelectItem value="bancomat">Bancomat</SelectItem>
                          <SelectItem value="bonifico">Bonifico</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-acquisto">
                    {createMutation.isPending ? "Registrazione..." : "Registra Acquisto"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{acquisti?.length || 0} Acquisti</CardTitle>
        </CardHeader>
        <CardContent>
          {acquisti && acquisti.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">ID</TableHead>
                    <TableHead className="font-heading">Data</TableHead>
                    <TableHead className="font-heading">Totale</TableHead>
                    <TableHead className="font-heading">Metodo Pagamento</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {acquisti.map((a) => (
                    <TableRow key={a.id} className="hover:bg-muted/30" data-testid={`row-acquisto-${a.id}`}>
                      <TableCell className="font-mono text-sm text-muted-foreground">#{a.id}</TableCell>
                      <TableCell>{new Date(a.data).toLocaleDateString("it-IT")}</TableCell>
                      <TableCell className="font-semibold">€{parseFloat(a.totale).toFixed(2)}</TableCell>
                      <TableCell className="capitalize">{a.metodoPagamento || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              icon={ShoppingCart}
              title="Nessun Acquisto"
              description="Registra il tuo primo acquisto per iniziare a tracciare le vendite."
              actionLabel="Registra Acquisto"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
