import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { 
  Appuntamento, 
  AppuntamentoTrattamento, 
  Trattamento, 
  Operatore,
  InsertAppuntamentoTrattamento 
} from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Plus, 
  Edit2, 
  Trash2, 
  Calendar, 
  User, 
  Clock,
  Euro,
  Zap,
  X,
  RefreshCw,
  CheckCircle,
  FolderOpen
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAppuntamentoTrattamentoSchema } from "@shared/schema";
import { format, parseISO } from "date-fns";
import { it } from "date-fns/locale";

export default function AppuntamentoDetailPage() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingInstance, setEditingInstance] = useState<AppuntamentoTrattamento | null>(null);
  const [isChiudiDialogOpen, setIsChiudiDialogOpen] = useState(false);
  const [isRinviaDialogOpen, setIsRinviaDialogOpen] = useState(false);
  const [selectedOperatoreId, setSelectedOperatoreId] = useState<number | null>(null);
  const [rinvioData, setRinvioData] = useState("");
  const [rinvioOra, setRinvioOra] = useState("");

  const { data: appuntamento, isLoading: appLoading } = useQuery<Appuntamento>({
    queryKey: [`/api/appuntamenti/${id}`],
    enabled: isAuthenticated && !!id,
  });

  const { data: istanze, isLoading: istanzeLoading } = useQuery<AppuntamentoTrattamento[]>({
    queryKey: [`/api/appuntamenti/${id}/trattamenti`],
    enabled: isAuthenticated && !!id,
  });

  const { data: trattamenti } = useQuery<Trattamento[]>({
    queryKey: ["/api/trattamenti"],
    enabled: isAuthenticated,
  });

  const { data: operatori } = useQuery<Operatore[]>({
    queryKey: ["/api/operatori"],
    enabled: isAuthenticated,
  });

  const { data: cliente } = useQuery<{
    nome: string;
    cognome: string;
    telefono: string | null;
    email: string | null;
  }>({
    queryKey: [`/api/clienti/${appuntamento?.clienteId}/details`],
    enabled: isAuthenticated && !!appuntamento?.clienteId,
  });

  const { data: currentUser } = useQuery<{ role: string }>({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
  });

  const cambiaStatoMutation = useMutation({
    mutationFn: async (stato: string) => {
      const response = await apiRequest("PATCH", `/api/appuntamenti/${id}/stato`, { stato });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/appuntamenti"] });
      toast({
        title: "Stato aggiornato",
        description: "Lo stato dell'appuntamento è stato modificato con successo",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Impossibile modificare lo stato dell'appuntamento",
        variant: "destructive",
      });
    },
  });

  const chiudiAppuntamentoMutation = useMutation({
    mutationFn: async (operatoreId: number) => {
      const response = await apiRequest("POST", `/api/appuntamenti/${id}/chiudi`, { operatoreId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${id}/trattamenti`] });
      queryClient.invalidateQueries({ queryKey: ["/api/appuntamenti"] });
      setIsChiudiDialogOpen(false);
      setSelectedOperatoreId(null);
      toast({
        title: "Appuntamento chiuso",
        description: "L'appuntamento è stato chiuso con successo",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Impossibile chiudere l'appuntamento",
        variant: "destructive",
      });
    },
  });

  const rinviaAppuntamentoMutation = useMutation({
    mutationFn: async ({ data, ora }: { data: string; ora: string }) => {
      const response = await apiRequest("POST", `/api/appuntamenti/${id}/rinvia`, { 
        nuovaData: data,
        nuovaOra: ora 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/appuntamenti"] });
      setIsRinviaDialogOpen(false);
      setRinvioData("");
      setRinvioOra("");
      toast({
        title: "Appuntamento rinviato",
        description: "L'appuntamento è stato rinviato con successo",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Impossibile rinviare l'appuntamento",
        variant: "destructive",
      });
    },
  });

  // Check if appointment is editable
  const isReadOnly = appuntamento && 
    ['rinviato', 'annullato', 'chiuso'].includes(appuntamento.stato) &&
    currentUser?.role !== 'gestore' &&
    currentUser?.role !== 'amministratore';

  const canEdit = !isReadOnly;

  // Check if user can change stato: operatrice can only change stato when appointment is 'aperto'
  // But everyone can reopen a closed appointment
  const canChangeStatoWhenOpen = appuntamento && appuntamento.stato === 'aperto' && (
    currentUser?.role === 'gestore' || 
    currentUser?.role === 'amministratore' ||
    currentUser?.role === 'operatrice'
  );

  const canReopenAppuntamento = appuntamento && 
    ['chiuso', 'rinviato', 'annullato'].includes(appuntamento.stato) && (
      currentUser?.role === 'gestore' || 
      currentUser?.role === 'amministratore'
    );

  // Calculate totals
  const durataTotale = istanze?.reduce((sum, ist) => sum + (ist.durata || 0), 0) || 0;
  const incassoTotale = istanze?.reduce((sum, ist) => sum + parseFloat(ist.prezzo || "0"), 0) || 0;

  if (appLoading || istanzeLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!appuntamento) {
    return (
      <div className="p-8">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">Appuntamento non trovato</p>
            <Button className="mt-4" onClick={() => navigate("/appuntamenti")}>
              Torna agli appuntamenti
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dataOra = parseISO(appuntamento.dataOra.toString());

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/appuntamenti")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
              <Calendar className="w-8 h-8 text-primary" />
              Dettaglio Appuntamento
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <p className="text-muted-foreground">
                {format(dataOra, "PPP 'alle' HH:mm", { locale: it })}
              </p>
              <Badge variant={appuntamento.stato === "chiuso" ? "default" : "secondary"} className="text-sm">
                {appuntamento.stato || "aperto"}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            {canChangeStatoWhenOpen && (
              <>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setIsChiudiDialogOpen(true)}
                  data-testid="button-close-appointment"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Chiudi
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRinviaDialogOpen(true)}
                  data-testid="button-postpone-appointment"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Rinvia
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => cambiaStatoMutation.mutate("annullato")}
                  data-testid="button-cancel-appointment"
                >
                  <X className="mr-2 h-4 w-4" />
                  Annulla
                </Button>
              </>
            )}
            {canReopenAppuntamento && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => cambiaStatoMutation.mutate("aperto")}
                data-testid="button-open-appointment"
              >
                <FolderOpen className="mr-2 h-4 w-4" />
                Apri
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Appointment Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Informazioni Appuntamento</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Cliente</p>
              {cliente ? (
                <div className="space-y-0.5">
                  <p className="font-medium text-lg">{cliente.nome} {cliente.cognome}</p>
                  {cliente.telefono && (
                    <p className="text-sm text-muted-foreground">{cliente.telefono}</p>
                  )}
                </div>
              ) : (
                <p className="font-medium">Cliente ID: {appuntamento.clienteId}</p>
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Operatrice</p>
              {appuntamento.operatoreId ? (
                <p className="font-medium text-lg">
                  {operatori?.find(o => o.id === appuntamento.operatoreId)?.nome || "Non assegnata"} {operatori?.find(o => o.id === appuntamento.operatoreId)?.cognome || ""}
                </p>
              ) : (
                <p className="font-medium">Non assegnata</p>
              )}
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Cabina</p>
              <p className="font-medium">{appuntamento.cabina ? `Cabina ${appuntamento.cabina}` : "Non assegnata"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Presenza</p>
              <p className="font-medium">{appuntamento.presenza === true ? "Presente" : appuntamento.presenza === false ? "Assente" : "Da confermare"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Totals Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Durata Totale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{durataTotale} min</p>
            <p className="text-sm text-muted-foreground mt-1">
              Calcolata da {istanze?.length || 0} {istanze?.length === 1 ? "trattamento" : "trattamenti"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Euro className="w-5 h-5 text-primary" />
              Incasso Totale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">€{incassoTotale.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Somma prezzi istanze
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Treatment Instances Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-heading">Trattamenti</CardTitle>
            {appuntamento.stato === 'aperto' ? (
              <IstanzaDialog 
                appuntamentoId={parseInt(id || "0")}
                trattamenti={trattamenti || []}
                operatori={operatori || []}
                onOpenChange={setIsAddDialogOpen}
              >
                <Button className="gap-2" data-testid="button-add-treatment">
                  <Plus className="w-4 h-4" />
                  Aggiungi Trattamento
                </Button>
              </IstanzaDialog>
            ) : (
              <Badge variant="secondary">Sola lettura</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {istanze && istanze.length > 0 ? (
            <div className="space-y-3">
              {istanze.map((istanza) => {
                const trattamento = trattamenti?.find(t => t.id === istanza.trattamentoId);
                const operatore = operatori?.find(o => o.id === istanza.operatoreId);
                const requiresLaser = trattamento?.tipo.toLowerCase().includes("laser") || 
                                     trattamento?.tipo.toLowerCase().includes("ipl");
                
                return (
                  <Card key={istanza.id} className="hover-elevate" data-testid={`card-istanza-${istanza.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-lg">{trattamento?.nome || "Trattamento sconosciuto"}</h3>
                            <Badge variant="outline">{trattamento?.tipo || "N/A"}</Badge>
                            {istanza.zona && <Badge variant="secondary">{istanza.zona}</Badge>}
                            {istanza.step && <Badge>Step {istanza.step}</Badge>}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div>
                              <p className="text-muted-foreground">Durata</p>
                              <p className="font-medium">{istanza.durata} min</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Prezzo</p>
                              <p className="font-medium">€{parseFloat(istanza.prezzo).toFixed(2)}</p>
                            </div>
                            {operatore && (
                              <div>
                                <p className="text-muted-foreground">Operatrice</p>
                                <p className="font-medium">{operatore.nome} {operatore.cognome}</p>
                              </div>
                            )}
                            {requiresLaser && (istanza.joule !== null || istanza.impulsi !== null) && (
                              <div className="flex items-center gap-2">
                                <Zap className="w-4 h-4 text-amber-500" />
                                <div>
                                  <p className="text-muted-foreground">Parametri Laser</p>
                                  <p className="font-medium text-xs">
                                    {istanza.joule && `${istanza.joule}J`}
                                    {istanza.joule && istanza.impulsi && " / "}
                                    {istanza.impulsi && `${istanza.impulsi} impulsi`}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {canEdit && (
                          <div className="flex gap-1 ml-4">
                            <IstanzaDialog
                              appuntamentoId={parseInt(id || "0")}
                              trattamenti={trattamenti || []}
                              operatori={operatori || []}
                              editingInstance={istanza}
                            >
                              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-${istanza.id}`}>
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </IstanzaDialog>
                            <DeleteIstanzaButton istanzaId={istanza.id} appuntamentoId={parseInt(id || "0")} />
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Nessun trattamento aggiunto</p>
              {appuntamento.stato === 'aperto' && (
                <IstanzaDialog 
                  appuntamentoId={parseInt(id || "0")}
                  trattamenti={trattamenti || []}
                  operatori={operatori || []}
                >
                  <Button variant="outline" data-testid="button-add-first-treatment">
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi Primo Trattamento
                  </Button>
                </IstanzaDialog>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog Chiusura Appuntamento */}
      <Dialog open={isChiudiDialogOpen} onOpenChange={setIsChiudiDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chiudi Appuntamento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Seleziona l'operatrice che ha eseguito i trattamenti. Verrà assegnata automaticamente a tutti i trattamenti di questo appuntamento.
            </p>
            <div className="space-y-2">
              <label className="text-sm font-medium">Operatrice *</label>
              <Select
                value={selectedOperatoreId?.toString() || ""}
                onValueChange={(value) => setSelectedOperatoreId(parseInt(value))}
              >
                <SelectTrigger data-testid="select-operatore-chiusura">
                  <SelectValue placeholder="Seleziona operatrice" />
                </SelectTrigger>
                <SelectContent>
                  {operatori?.map((op) => (
                    <SelectItem key={op.id} value={op.id.toString()}>
                      {op.nome} {op.cognome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setIsChiudiDialogOpen(false)}>
                Annulla
              </Button>
              <Button
                onClick={() => selectedOperatoreId && chiudiAppuntamentoMutation.mutate(selectedOperatoreId)}
                disabled={!selectedOperatoreId || chiudiAppuntamentoMutation.isPending}
                data-testid="button-confirm-close"
              >
                {chiudiAppuntamentoMutation.isPending ? "Chiusura..." : "Conferma Chiusura"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Rinvio Appuntamento */}
      <Dialog open={isRinviaDialogOpen} onOpenChange={setIsRinviaDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Rinvia Appuntamento</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Seleziona la nuova data e ora. Verrà creata una copia esatta dell'appuntamento con tutti i trattamenti, e lo stato di questo appuntamento diventerà "rinviato".
            </p>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Nuova Data *</label>
                <Input
                  type="date"
                  value={rinvioData}
                  onChange={(e) => setRinvioData(e.target.value)}
                  data-testid="input-rinvio-data"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Nuova Ora *</label>
                <Input
                  type="time"
                  value={rinvioOra}
                  onChange={(e) => setRinvioOra(e.target.value)}
                  data-testid="input-rinvio-ora"
                  className="h-10"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <Button type="button" variant="outline" onClick={() => setIsRinviaDialogOpen(false)}>
                Annulla
              </Button>
              <Button
                onClick={() => rinvioData && rinvioOra && rinviaAppuntamentoMutation.mutate({ data: rinvioData, ora: rinvioOra })}
                disabled={!rinvioData || !rinvioOra || rinviaAppuntamentoMutation.isPending}
                data-testid="button-confirm-rinvia"
              >
                {rinviaAppuntamentoMutation.isPending ? "Rinvio..." : "Conferma Rinvio"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Dialog Component for Add/Edit Treatment Instance
interface IstanzaDialogProps {
  appuntamentoId: number;
  trattamenti: Trattamento[];
  operatori: Operatore[];
  editingInstance?: AppuntamentoTrattamento;
  children: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
}

function IstanzaDialog({ 
  appuntamentoId, 
  trattamenti, 
  operatori, 
  editingInstance,
  children,
  onOpenChange 
}: IstanzaDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedTrattamento, setSelectedTrattamento] = useState<Trattamento | null>(null);
  const { toast } = useToast();

  const form = useForm<InsertAppuntamentoTrattamento>({
    resolver: zodResolver(insertAppuntamentoTrattamentoSchema),
    defaultValues: editingInstance ? {
      appuntamentoId: editingInstance.appuntamentoId,
      trattamentoId: editingInstance.trattamentoId,
      zona: editingInstance.zona,
      step: editingInstance.step,
      operatoreId: editingInstance.operatoreId,
      durata: editingInstance.durata,
      prezzo: editingInstance.prezzo,
      joule: editingInstance.joule || null,
      impulsi: editingInstance.impulsi || null,
    } : {
      appuntamentoId,
      trattamentoId: 0,
      zona: "",
      step: 1,
      operatoreId: 0,
      durata: 60,
      prezzo: "0",
      joule: null,
      impulsi: null,
    },
  });

  useEffect(() => {
    if (editingInstance) {
      const tratt = trattamenti.find(t => t.id === editingInstance.trattamentoId);
      setSelectedTrattamento(tratt || null);
    }
  }, [editingInstance, trattamenti]);

  const handleTrattamentoChange = (trattamentoId: number) => {
    const tratt = trattamenti.find(t => t.id === trattamentoId);
    setSelectedTrattamento(tratt || null);
    form.setValue("trattamentoId", trattamentoId);
  };

  const createMutation = useMutation({
    mutationFn: async (data: InsertAppuntamentoTrattamento) => {
      return await apiRequest("POST", "/api/appuntamenti-trattamenti", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${appuntamentoId}/trattamenti`] });
      toast({ title: "Successo", description: "Trattamento aggiunto" });
      setOpen(false);
      onOpenChange?.(false);
      form.reset();
      setSelectedTrattamento(null);
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertAppuntamentoTrattamento) => {
      return await apiRequest("PUT", `/api/appuntamenti-trattamenti/${editingInstance?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${appuntamentoId}/trattamenti`] });
      toast({ title: "Successo", description: "Trattamento aggiornato" });
      setOpen(false);
      onOpenChange?.(false);
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: InsertAppuntamentoTrattamento) => {
    if (editingInstance) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const versioniRecord = selectedTrattamento?.versioni as Record<string, number> | undefined;
  const requiresLaser = selectedTrattamento?.tipo.toLowerCase().includes("laser") || 
                       selectedTrattamento?.tipo.toLowerCase().includes("ipl");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading">
            {editingInstance ? "Modifica Trattamento" : "Aggiungi Trattamento"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="trattamentoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trattamento dal Catalogo *</FormLabel>
                  <Select
                    onValueChange={(value) => handleTrattamentoChange(parseInt(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-trattamento-catalog">
                        <SelectValue placeholder="Seleziona trattamento" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {trattamenti.map((t) => (
                        <SelectItem key={t.id} value={t.id.toString()}>
                          {t.nome} ({t.tipo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedTrattamento && versioniRecord && Object.keys(versioniRecord).length > 0 && (
              <FormField
                control={form.control}
                name="zona"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Versione / Zona</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        const prezzo = versioniRecord[value];
                        if (prezzo) {
                          form.setValue("prezzo", prezzo.toString());
                        }
                      }}
                      value={field.value || undefined}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-versione">
                          <SelectValue placeholder="Seleziona versione/zona" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(versioniRecord).map(([label, prezzo]) => (
                          <SelectItem key={label} value={label}>
                            {label} - €{prezzo.toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Seleziona la versione per impostare automaticamente il prezzo</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="step"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Step</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        {...field} 
                        value={field.value || ""} 
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                        placeholder="1, 2, 3..." 
                        data-testid="input-step" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operatoreId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Operatrice</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : null)}
                      value={field.value?.toString() || undefined}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-operatore">
                          <SelectValue placeholder="Seleziona operatrice" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {operatori.map((op) => (
                          <SelectItem key={op.id} value={op.id.toString()}>
                            {op.nome} {op.cognome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="durata"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durata (minuti) *</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        {...field} 
                        value={field.value || ""} 
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                        data-testid="input-durata" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prezzo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prezzo (€) *</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="0.00" 
                        data-testid="input-prezzo" 
                      />
                    </FormControl>
                    <FormDescription>Impostato automaticamente dalla versione</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {requiresLaser && (
              <div className="border rounded-lg p-4 bg-amber-50 dark:bg-amber-950/20 space-y-4">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <Zap className="w-5 h-5" />
                  <p className="font-semibold">Parametri Laser/IPL</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="joule"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Joule</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                            placeholder="100" 
                            data-testid="input-joule" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="impulsi"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Impulsi</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                            placeholder="500" 
                            data-testid="input-impulsi" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annulla</Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending || updateMutation.isPending} 
                data-testid="button-submit-istanza"
              >
                {(createMutation.isPending || updateMutation.isPending) ? "Salvataggio..." : editingInstance ? "Salva Modifiche" : "Aggiungi"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// Delete Button Component
function DeleteIstanzaButton({ istanzaId, appuntamentoId }: { istanzaId: number; appuntamentoId: number }) {
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/appuntamenti-trattamenti/${istanzaId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/appuntamenti/${appuntamentoId}/trattamenti`] });
      toast({ title: "Successo", description: "Trattamento eliminato" });
    },
    onError: (error: Error) => {
      toast({ title: "Errore", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-destructive hover:text-destructive"
      onClick={() => {
        if (confirm("Sei sicuro di voler eliminare questo trattamento?")) {
          deleteMutation.mutate();
        }
      }}
      data-testid={`button-delete-${istanzaId}`}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}
