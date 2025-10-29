// Dashboard - Main home page for authenticated users
// Following design_guidelines.md: KPI cards, charts, metrics
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/loading-skeleton";
import {
  Users,
  Calendar,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface DashboardMetrics {
  totalClienti: number;
  appuntamentiOggi: number;
  opportunityAperte: number;
  fatturato30Giorni: number;
  variazioneClienti: number;
  variazioneAppuntamenti: number;
  variazioneOpportunity: number;
  variazioneFatturato: number;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect if not authenticated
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

  const { data: metrics, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return (
      <div className="p-8">
        <DashboardSkeleton />
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Clienti Totali",
      value: metrics?.totalClienti || 0,
      change: metrics?.variazioneClienti || 0,
      icon: Users,
      color: "text-[#E91E63]",
      bgColor: "bg-[#E91E63]/10",
      link: "/clienti",
    },
    {
      title: "Appuntamenti Oggi",
      value: metrics?.appuntamentiOggi || 0,
      change: metrics?.variazioneAppuntamenti || 0,
      icon: Calendar,
      color: "text-[#8E24AA]",
      bgColor: "bg-[#8E24AA]/10",
      link: "/appuntamenti",
    },
    {
      title: "Opportunity Aperte",
      value: metrics?.opportunityAperte || 0,
      change: metrics?.variazioneOpportunity || 0,
      icon: TrendingUp,
      color: "text-[#00BCD4]",
      bgColor: "bg-[#00BCD4]/10",
      link: "/opportunity-lead",
    },
    {
      title: "Fatturato 30gg",
      value: `€${(metrics?.fatturato30Giorni || 0).toLocaleString("it-IT", { minimumFractionDigits: 2 })}`,
      change: metrics?.variazioneFatturato || 0,
      icon: DollarSign,
      color: "text-[#4CAF50]",
      bgColor: "bg-[#4CAF50]/10",
      link: "/report-mensile",
    },
  ];

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Panoramica delle metriche operative del tuo centro
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi) => (
          <Link key={kpi.title} href={kpi.link}>
            <Card className="hover-elevate active-elevate-2 cursor-pointer transition-all">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-lg ${kpi.bgColor} flex items-center justify-center`}>
                    <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                  </div>
                  {kpi.change !== 0 && (
                    <div className={`flex items-center gap-1 text-sm ${
                      kpi.change > 0 ? "text-[#4CAF50]" : "text-red-500"
                    }`}>
                      {kpi.change > 0 ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4" />
                      )}
                      <span className="font-medium">{Math.abs(kpi.change)}%</span>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {kpi.title}
                  </p>
                  <p className="font-heading font-bold text-2xl text-foreground">
                    {kpi.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Azioni Rapide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/appuntamenti">
              <Button
                variant="outline"
                className="w-full justify-start"
                data-testid="button-new-appointment"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Nuovo Appuntamento
              </Button>
            </Link>
            <Link href="/opportunity-lead">
              <Button
                variant="outline"
                className="w-full justify-start"
                data-testid="button-new-lead"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Nuova Opportunity Lead
              </Button>
            </Link>
            <Link href="/acquisti">
              <Button
                variant="outline"
                className="w-full justify-start"
                data-testid="button-new-purchase"
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Registra Acquisto
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Prossimi Appuntamenti</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Vista rapida appuntamenti in arrivo...
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
