// Cliente Detail Page - Comprehensive client profile with all related data
// Following design_guidelines.md: Professional layout with tabbed sections
import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/loading-skeleton";
import { ArrowLeft, User, Calendar, ShoppingBag, FileText, Users, Image, Gift } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

export default function ClienteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: details, isLoading, error } = useQuery<any>({
    queryKey: ["/api/clienti", id, "details"],
    queryFn: async () => {
      const response = await fetch(`/api/clienti/${id}/details`, {
        credentials: "include",
      });
      if (response.status === 401) {
        throw new Error("Unauthorized");
      }
      if (!response.ok) {
        throw new Error("Failed to fetch cliente details");
      }
      return response.json();
    },
    enabled: isAuthenticated && !!id,
  });

  // Handle query errors
  useEffect(() => {
    if (error) {
      if (isUnauthorizedError(error as Error)) {
        toast({ 
          title: "Unauthorized", 
          description: "You are logged out. Logging in again...", 
          variant: "destructive" 
        });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ 
          title: "Errore", 
          description: "Impossibile caricare i dettagli del cliente", 
          variant: "destructive" 
        });
      }
    }
  }, [error, toast]);

  if (authLoading || isLoading) {
    return (
      <div className="p-6 md:p-8">
        <TableSkeleton rows={10} />
      </div>
    );
  }

  // Show error state if query failed
  if (error) {
    return (
      <div className="p-6 md:p-8">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-destructive font-medium mb-2">Errore nel caricamento</p>
            <p className="text-muted-foreground mb-4">
              {isUnauthorizedError(error as Error) 
                ? "Sessione scaduta. Reindirizzamento in corso..." 
                : "Impossibile caricare i dettagli del cliente. Riprova più tardi."}
            </p>
            <Button onClick={() => navigate("/clienti")} data-testid="button-back-on-error">
              Torna alla lista
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show not found state if no data (but no error)
  if (!details) {
    return (
      <div className="p-6 md:p-8">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Cliente non trovato</p>
            <Button onClick={() => navigate("/clienti")} className="mt-4" data-testid="button-back-not-found">
              Torna alla lista
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { cliente, appuntamenti, acquisti, referee, trattamenti } = details;

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/clienti")}
          data-testid="button-back-to-clienti"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <User className="w-8 h-8 text-primary" />
            {cliente.nome} {cliente.cognome}
          </h1>
          <p className="text-muted-foreground mt-1">
            Cliente ID: {cliente.id}
          </p>
        </div>
      </div>

      {/* Anagrafica Card */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Anagrafica</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Nome</p>
            <p className="font-medium">{cliente.nome}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Cognome</p>
            <p className="font-medium">{cliente.cognome}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium">{cliente.email || "—"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Telefono</p>
            <p className="font-medium">{cliente.telefono || "—"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Campagna</p>
            <p className="font-medium">{cliente.campagna || "—"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Fototipo</p>
            <div className="font-medium" data-testid="text-fototipo-detail">
              {cliente.fototipo ? (
                <Badge variant="outline">{cliente.fototipo}</Badge>
              ) : "—"}
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Recensione Inviata</p>
            <Badge variant={cliente.recensioneInviata ? "default" : "secondary"}>
              {cliente.recensioneInviata ? "Sì" : "No"}
            </Badge>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Pacco Referral Ricevuto</p>
            <Badge variant={cliente.paccoReferralRicevuto ? "default" : "secondary"}>
              {cliente.paccoReferralRicevuto ? "Sì" : "No"}
            </Badge>
          </div>
          {cliente.noteContatto && (
            <div className="col-span-full">
              <p className="text-sm text-muted-foreground">Note</p>
              <p className="font-medium">{cliente.noteContatto}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabbed Sections */}
      <Tabs defaultValue="appuntamenti" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 gap-2">
          <TabsTrigger value="appuntamenti" className="gap-2">
            <Calendar className="w-4 h-4" />
            Appuntamenti
          </TabsTrigger>
          <TabsTrigger value="acquisti" className="gap-2">
            <ShoppingBag className="w-4 h-4" />
            Acquisti
          </TabsTrigger>
          <TabsTrigger value="trattamenti" className="gap-2">
            <FileText className="w-4 h-4" />
            Trattamenti
          </TabsTrigger>
          <TabsTrigger value="referee" className="gap-2">
            <Users className="w-4 h-4" />
            Referee
          </TabsTrigger>
          <TabsTrigger value="giftcard" className="gap-2">
            <Gift className="w-4 h-4" />
            Gift Card
          </TabsTrigger>
          <TabsTrigger value="galleria" className="gap-2">
            <Image className="w-4 h-4" />
            Galleria
          </TabsTrigger>
        </TabsList>

        {/* Appuntamenti Tab */}
        <TabsContent value="appuntamenti">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">
                Appuntamenti ({appuntamenti?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appuntamenti && appuntamenti.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Trattamenti</TableHead>
                      <TableHead>Stato</TableHead>
                      <TableHead>Presenza</TableHead>
                      <TableHead>Prezzo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appuntamenti.map((app: any) => (
                      <TableRow key={app.id} data-testid={`row-appuntamento-${app.id}`}>
                        <TableCell>
                          {app.dataOra ? format(new Date(app.dataOra), "dd MMM yyyy HH:mm", { locale: it }) : "—"}
                        </TableCell>
                        <TableCell>
                          {app.trattamenti && app.trattamenti.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {app.trattamenti.map((t: any) => (
                                <Badge key={t.id} variant="outline">{t.nome}</Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={app.stato === 'completato' ? 'default' : 'secondary'}>
                            {app.stato}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={app.presenza ? 'default' : 'secondary'}>
                            {app.presenza ? 'Presente' : 'Assente'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          €{app.prezzoPieno || app.prezzoPromozione || '0'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nessun appuntamento registrato
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Acquisti Tab */}
        <TabsContent value="acquisti">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">
                Acquisti e Prodotti ({acquisti?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {acquisti && acquisti.length > 0 ? (
                <div className="space-y-4">
                  {acquisti.map((acq: any) => (
                    <Card key={acq.id} className="border">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">
                              {acq.data ? format(new Date(acq.data), "dd MMMM yyyy", { locale: it }) : "—"}
                            </p>
                            <p className="text-sm text-muted-foreground">Acquisto #{acq.id}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">€{acq.totale}</p>
                            {acq.pagatoConGiftCard && (
                              <Badge variant="secondary" className="mt-1">Gift Card</Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {acq.items && acq.items.length > 0 && (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Prodotto/Trattamento</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Quantità</TableHead>
                                <TableHead>Prezzo Unit.</TableHead>
                                <TableHead>Totale</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {acq.items.map((item: any, idx: number) => (
                                <TableRow key={idx}>
                                  <TableCell>
                                    {item.prodotto?.nome || item.trattamento?.nome || "—"}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline">
                                      {item.prodotto ? "Prodotto" : "Trattamento"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>{item.quantita}</TableCell>
                                  <TableCell>€{item.prezzoUnitario}</TableCell>
                                  <TableCell className="font-medium">€{item.totale}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                        {acq.note && (
                          <p className="text-sm text-muted-foreground mt-2">
                            <strong>Note:</strong> {acq.note}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nessun acquisto registrato
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trattamenti Tab */}
        <TabsContent value="trattamenti">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">
                Trattamenti Effettuati ({trattamenti?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trattamenti && trattamenti.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Trattamento</TableHead>
                      <TableHead>Prezzo</TableHead>
                      <TableHead>Quantità Totale</TableHead>
                      <TableHead>Ultima Data</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trattamenti.map((tratt: any) => (
                      <TableRow key={tratt.id} data-testid={`row-trattamento-${tratt.id}`}>
                        <TableCell className="font-medium">{tratt.nome}</TableCell>
                        <TableCell>€{tratt.prezzo}</TableCell>
                        <TableCell>
                          <Badge>{tratt.quantitaTotale}</Badge>
                        </TableCell>
                        <TableCell>
                          {tratt.ultimaData ? format(new Date(tratt.ultimaData), "dd MMM yyyy", { locale: it }) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nessun trattamento effettuato
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Referee Tab */}
        <TabsContent value="referee">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">
                Lista Referee ({referee?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {referee && referee.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Cognome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefono</TableHead>
                      <TableHead>Pacco Ricevuto</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {referee.map((ref: any) => (
                      <TableRow key={ref.id} data-testid={`row-referee-${ref.id}`}>
                        <TableCell className="font-medium">{ref.nome}</TableCell>
                        <TableCell>{ref.cognome}</TableCell>
                        <TableCell>{ref.email || "—"}</TableCell>
                        <TableCell>{ref.telefono || "—"}</TableCell>
                        <TableCell>
                          <Badge variant={ref.paccoReferralRicevuto ? 'default' : 'secondary'}>
                            {ref.paccoReferralRicevuto ? 'Sì' : 'No'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nessun referee registrato
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Gift Card Tab (Mock) */}
        <TabsContent value="giftcard">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Gift Card Utilizzate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Gift className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground font-medium">
                  Funzionalità Gift Card in arrivo
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Sarà possibile visualizzare tutte le gift card utilizzate dal cliente
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Galleria Tab (Mock) */}
        <TabsContent value="galleria">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Galleria Foto</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Image className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground font-medium">
                  Galleria foto in arrivo
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Sarà possibile caricare e visualizzare foto del cliente
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
