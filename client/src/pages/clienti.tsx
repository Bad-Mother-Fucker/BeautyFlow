import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ClientiPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Clienti
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestione anagrafica clienti e storico
          </p>
        </div>
        <Button className="gap-2" data-testid="button-create-cliente">
          <Plus className="w-4 h-4" />
          Nuovo Cliente
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Lista Clienti</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Tabella clienti in arrivo...</p>
        </CardContent>
      </Card>
    </div>
  );
}
