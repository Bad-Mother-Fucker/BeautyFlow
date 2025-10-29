import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { ReportGiornaliero } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TableSkeleton } from "@/components/loading-skeleton";
import { FileText } from "lucide-react";

export default function ReportGiornalieroPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: reports, isLoading } = useQuery<ReportGiornaliero[]>({
    queryKey: ["/api/report-giornaliero"],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return <div className="p-8"><TableSkeleton rows={5} /></div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary" />
          Report Giornaliero
        </h1>
        <p className="text-muted-foreground mt-1">Report operativi giornalieri e chiusure cassa</p>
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
            <CardTitle className="font-heading text-sm text-muted-foreground">Report Oggi</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading font-bold text-3xl text-primary">0</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-muted-foreground">Media Incasso</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading font-bold text-3xl">€0.00</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Cronologia Report</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Visualizzazione report in arrivo...</p>
        </CardContent>
      </Card>
    </div>
  );
}
