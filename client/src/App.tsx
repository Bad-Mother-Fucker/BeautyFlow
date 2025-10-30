// Main App component with routing and authentication
// Following Replit Auth blueprint and design_guidelines.md
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import OpportunityLeadPage from "@/pages/opportunity-lead";
import OpportunityCustomerPage from "@/pages/opportunity-customer";
import ClientiPage from "@/pages/clienti";
import ClienteDetailPage from "@/pages/cliente-detail";
import AppuntamentiPage from "@/pages/appuntamenti";
import AppuntamentoDetailPage from "@/pages/appuntamento-detail";
import ProdottiPage from "@/pages/prodotti";
import TrattamentiPage from "@/pages/trattamenti";
import PromozioniPage from "@/pages/promozioni";
import AcquistiPage from "@/pages/acquisti";
import OperatoriPage from "@/pages/operatori";
import TagManagementPage from "@/pages/tag-management";
import ApiKeysPage from "@/pages/api-keys";
import OrdiniFornitoriPage from "@/pages/ordini-fornitori";
import ReportGiornalieroPage from "@/pages/report-giornaliero";
import ReportMensilePage from "@/pages/report-mensile";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/statistiche" component={Dashboard} />
          <Route path="/opportunity-lead" component={OpportunityLeadPage} />
          <Route path="/opportunity-customer" component={OpportunityCustomerPage} />
          <Route path="/clienti" component={ClientiPage} />
          <Route path="/clienti/:id" component={ClienteDetailPage} />
          <Route path="/appuntamenti" component={AppuntamentiPage} />
          <Route path="/appuntamenti/:id" component={AppuntamentoDetailPage} />
          <Route path="/trattamenti" component={TrattamentiPage} />
          <Route path="/prodotti" component={ProdottiPage} />
          <Route path="/promozioni" component={PromozioniPage} />
          <Route path="/acquisti" component={AcquistiPage} />
          <Route path="/ordini-fornitori" component={OrdiniFornitoriPage} />
          <Route path="/report-giornaliero" component={ReportGiornalieroPage} />
          <Route path="/report-mensile" component={ReportMensilePage} />
          <Route path="/operatori" component={OperatoriPage} />
          <Route path="/tag" component={TagManagementPage} />
          <Route path="/api-keys" component={ApiKeysPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

// AppContent: component that uses authentication hooks (must be inside QueryClientProvider)
function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  // Sidebar width configuration following design_guidelines.md
  const sidebarStyle = {
    "--sidebar-width": "20rem", // 280px
    "--sidebar-width-icon": "4rem", // 64px
  };

  return (
    <>
      {!isLoading && isAuthenticated ? (
        <SidebarProvider style={sidebarStyle as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1">
              <header className="flex items-center justify-between p-4 border-b border-border bg-background">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <a
                    href="/api/logout"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-logout"
                  >
                    Esci
                  </a>
                </div>
              </header>
              <main className="flex-1 overflow-auto bg-background">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
      ) : (
        <Router />
      )}
      <Toaster />
    </>
  );
}

// Main App component - provides global context
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
