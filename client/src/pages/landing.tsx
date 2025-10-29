// Landing Page - For logged out users
// Following design_guidelines.md: Beautiful landing page with login CTA
import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, TrendingUp, Package } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex items-center justify-between mb-20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg">
              <Sparkles className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="font-heading font-bold text-2xl text-foreground">
              Beauty Center
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login"
            className="rounded-lg"
          >
            Accedi
          </Button>
        </header>

        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Gestionale SaaS per Centri Estetici</span>
          </div>

          <h2 className="font-heading font-bold text-5xl md:text-6xl text-foreground mb-6 leading-tight">
            Il Tuo Centro Estetico,
            <br />
            <span className="bg-gradient-to-r from-[#E91E63] via-[#8E24AA] to-[#00BCD4] bg-clip-text text-transparent">
              Organizzato e Professionale
            </span>
          </h2>

          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Gestisci clienti, appuntamenti, inventario e report in un'unica
            piattaforma elegante. Trasforma il tuo business beauty in un sistema
            efficiente e data-driven.
          </p>

          <Button
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-get-started"
            className="rounded-lg text-lg h-12 px-8"
          >
            Inizia Ora
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-card border border-card-border rounded-xl p-6 hover-elevate">
            <div className="w-12 h-12 rounded-lg bg-[#E91E63]/10 flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-[#E91E63]" />
            </div>
            <h3 className="font-heading font-semibold text-lg text-card-foreground mb-2">
              Calendario Avanzato
            </h3>
            <p className="text-muted-foreground text-sm">
              Gestisci appuntamenti, rinvii e presenze con un calendario
              intuitivo e potente.
            </p>
          </div>

          <div className="bg-card border border-card-border rounded-xl p-6 hover-elevate">
            <div className="w-12 h-12 rounded-lg bg-[#8E24AA]/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-[#8E24AA]" />
            </div>
            <h3 className="font-heading font-semibold text-lg text-card-foreground mb-2">
              Opportunity Lead
            </h3>
            <p className="text-muted-foreground text-sm">
              Traccia e converti lead da campagne marketing con workflow
              ottimizzati.
            </p>
          </div>

          <div className="bg-card border border-card-border rounded-xl p-6 hover-elevate">
            <div className="w-12 h-12 rounded-lg bg-[#00BCD4]/10 flex items-center justify-center mb-4">
              <Package className="w-6 h-6 text-[#00BCD4]" />
            </div>
            <h3 className="font-heading font-semibold text-lg text-card-foreground mb-2">
              Gestione Inventario
            </h3>
            <p className="text-muted-foreground text-sm">
              Monitora scorte prodotti e crea ordini fornitori automaticamente.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>© 2024 Beauty Center Management System. Tutti i diritti riservati.</p>
        </footer>
      </div>
    </div>
  );
}
