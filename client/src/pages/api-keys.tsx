import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ApiKey } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { TableSkeleton } from "@/components/loading-skeleton";
import { Key, Plus, Trash2, Copy } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";

export default function ApiKeysPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState<ApiKey | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: apiKeys, isLoading } = useQuery<ApiKey[]>({
    queryKey: ["/api/api-keys"],
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: async (nome: string) => {
      return await apiRequest("POST", "/api/api-keys", { nome });
    },
    onSuccess: (data: ApiKey) => {
      queryClient.invalidateQueries({ queryKey: ["/api/api-keys"] });
      setNewKeyData(data);
      toast({ title: "Successo", description: "API Key creata con successo" });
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
      await apiRequest("DELETE", `/api/api-keys/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/api-keys"] });
      toast({ title: "Successo", description: "API Key eliminata" });
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copiato", description: "API Key copiata negli appunti" });
  };

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={4} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <Key className="w-8 h-8 text-primary" />
            API Keys
          </h1>
          <p className="text-muted-foreground mt-1">Gestione chiavi API per integrazione esterna</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-api-key">
              <Plus className="w-4 h-4" />
              Nuova API Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Nuova API Key</DialogTitle>
              <DialogDescription>Genera una nuova chiave API per l'integrazione esterna</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                id="keyName"
                placeholder="Nome API Key (es. Marketing Automation)"
                data-testid="input-api-key-name"
              />
              <Button
                onClick={() => {
                  const nome = (document.getElementById("keyName") as HTMLInputElement).value || "API Key";
                  createMutation.mutate(nome);
                }}
                disabled={createMutation.isPending}
                className="w-full"
                data-testid="button-generate-key"
              >
                {createMutation.isPending ? "Generazione..." : "Genera API Key"}
              </Button>

              {newKeyData && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <p className="text-sm font-semibold mb-2">API Key generata con successo!</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 p-2 bg-background rounded text-xs font-mono break-all">
                      {newKeyData.chiave}
                    </code>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => copyToClipboard(newKeyData.chiave)}
                      data-testid="button-copy-key"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    ⚠️ Salva questa chiave ora. Non potrai più visualizzarla in futuro.
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">{apiKeys?.length || 0} API Keys</CardTitle>
        </CardHeader>
        <CardContent>
          {apiKeys && apiKeys.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-heading">Nome</TableHead>
                    <TableHead className="font-heading">Chiave</TableHead>
                    <TableHead className="font-heading">Ultimo Uso</TableHead>
                    <TableHead className="font-heading">Stato</TableHead>
                    <TableHead className="font-heading text-right">Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiKeys.map((key) => (
                    <TableRow key={key.id} className="hover:bg-muted/30" data-testid={`row-api-key-${key.id}`}>
                      <TableCell className="font-medium">{key.nome}</TableCell>
                      <TableCell>
                        <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                          {key.chiave}
                        </code>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {key.ultimoUso ? new Date(key.ultimoUso).toLocaleDateString("it-IT") : "Mai usata"}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          key.attiva ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        }`}>
                          {key.attiva ? "Attiva" : "Inattiva"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questa API key?")) {
                                deleteMutation.mutate(key.id);
                              }
                            }}
                            data-testid={`button-delete-${key.id}`}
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
              icon={Key}
              title="Nessuna API Key"
              description="Crea la tua prima API key per abilitare integrazioni esterne."
              actionLabel="Crea API Key"
              onAction={() => setIsCreateDialogOpen(true)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
