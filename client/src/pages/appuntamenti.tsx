import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AppuntamentiPage() {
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
            <Calendar className="w-8 h-8 text-primary" />
            Appuntamenti
          </h1>
          <p className="text-muted-foreground mt-1">
            Calendario e gestione appuntamenti
          </p>
        </div>
        <Button className="gap-2" data-testid="button-create-appointment">
          <Plus className="w-4 h-4" />
          Nuovo Appuntamento
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Calendario</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Calendario appuntamenti in arrivo...</p>
        </CardContent>
      </Card>
    </div>
  );
}
