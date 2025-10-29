import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { ReportMensile } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TableSkeleton } from "@/components/loading-skeleton";
import { BarChart3 } from "lucide-react";

export default function ReportMensilePage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: reports, isLoading } = useQuery<ReportMensile[]>({
    queryKey: ["/api/report-mensile"],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={5} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-primary" />
          Report Mensile
        </h1>
        <p className="text-muted-foreground mt-1">Report mensili e analisi finanziarie</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-muted-foreground">Report Totali</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading font-bold text-3xl">{reports?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-muted-foreground">Mese Corrente</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading font-bold text-3xl text-primary">
              {new Date().toLocaleDateString("it-IT", { month: "long", year: "numeric" })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-muted-foreground">Fatturato Medio</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading font-bold text-3xl">€0.00</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Cronologia Report Mensili</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Visualizzazione report mensili in arrivo...</p>
        </CardContent>
      </Card>
    </div>
  );
}
