import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Tag } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { Tag as TagIcon, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTagSchema } from "@shared/schema";
import type { z } from "zod";

export default function TagManagementPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: tags, isLoading } = useQuery<Tag[]>({
    queryKey: ["/api/tag"],
    enabled: isAuthenticated,
  });

  const form = useForm<z.infer<typeof insertTagSchema>>({
    resolver: zodResolver(insertTagSchema),
    defaultValues: { nome: "", descrizione: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertTagSchema>) => {
      return await apiRequest("POST", "/api/tag", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tag"] });
      toast({ title: "Successo", description: "Tag creato con successo" });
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
      await apiRequest("DELETE", `/api/tag/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tag"] });
      toast({ title: "Successo", description: "Tag eliminato" });
    },
  });

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={4} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <TagIcon className="w-8 h-8 text-primary" />
            Tag
          </h1>
          <p className="text-muted-foreground mt-1">Gestione etichette e categorie clienti</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-tag">
              <Plus className="w-4 h-4" />
              Nuovo Tag
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Nuovo Tag</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Tag *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="es. VIP, Nuovo Cliente, Premium" data-testid="input-nome-tag" />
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
                        <Input {...field} placeholder="Descrizione opzionale" data-testid="input-descrizione-tag" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-3 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annulla</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-tag">
                    {createMutation.isPending ? "Creazione..." : "Crea Tag"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{tags?.length || 0} Tag</CardTitle>
        </CardHeader>
        <CardContent>
          {tags && tags.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className="flex items-center gap-2 p-3 border rounded-lg hover-elevate active-elevate-2"
                  data-testid={`tag-item-${tag.id}`}
                >
                  <Badge variant="secondary" className="text-sm">
                    {tag.nome}
                  </Badge>
                  {tag.descrizione && (
                    <span className="text-xs text-muted-foreground">
                      {tag.descrizione}
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 ml-2 text-destructive hover:text-destructive"
                    onClick={() => {
                      if (confirm("Sei sicuro di voler eliminare questo tag?")) {
                        deleteMutation.mutate(tag.id);
                      }
                    }}
                    data-testid={`button-delete-tag-${tag.id}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={TagIcon}
              title="Nessun Tag"
              description="Crea etichette per categorizzare i tuoi clienti."
              actionLabel="Crea Tag"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
