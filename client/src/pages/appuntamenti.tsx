import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  User,
  MoreVertical,
  X,
  RefreshCw,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths, 
  isToday,
  parseISO,
  set
} from "date-fns";
import { it } from "date-fns/locale";
import { insertAppuntamentoSchema } from "@shared/schema";
import type { Appuntamento, Cliente, Operatore, Trattamento } from "@shared/schema";
import { z } from "zod";

export default function AppuntamentiPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data: appuntamenti, isLoading } = useQuery<Appuntamento[]>({
    queryKey: ["/api/appuntamenti"],
    enabled: isAuthenticated,
  });

  const { data: currentUser } = useQuery<{ role: string }>({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
  });

  const cambiaStatoMutation = useMutation({
    mutationFn: async ({ id, stato }: { id: number; stato: string }) => {
      const response = await apiRequest("PATCH", `/api/appuntamenti/${id}/stato`, { stato });
      return response.json();
    },
    onSuccess: () => {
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

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const weekDays = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

  const getAppuntamentiForDay = (day: Date) => {
    if (!appuntamenti) return [];
    return appuntamenti.filter(app => {
      const appDate = parseISO(app.dataOra.toString());
      return isSameDay(appDate, day);
    });
  };

  const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const today = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  const dayAppuntamenti = selectedDate ? getAppuntamentiForDay(selectedDate) : [];

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-foreground flex items-center gap-3">
            <CalendarIcon className="w-8 h-8 text-primary" />
            Appuntamenti
          </h1>
          <p className="text-muted-foreground mt-1">
            Calendario e gestione appuntamenti
          </p>
        </div>
        <AppuntamentoDialog>
          <Button className="gap-2" data-testid="button-create-appointment">
            <Plus className="w-4 h-4" />
            Nuovo Appuntamento
          </Button>
        </AppuntamentoDialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading">
                {format(currentMonth, "MMMM yyyy", { locale: it })}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={today}
                  data-testid="button-today"
                >
                  Oggi
                </Button>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={previousMonth}
                  data-testid="button-prev-month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={nextMonth}
                  data-testid="button-next-month"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Caricamento calendario...
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map(day => (
                    <div 
                      key={day} 
                      className="text-xs font-semibold text-muted-foreground text-center py-2"
                    >
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((day, idx) => {
                    const dayApps = getAppuntamentiForDay(day);
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    const isSelected = selectedDate && isSameDay(day, selectedDate);
                    const isTodayDate = isToday(day);

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedDate(day)}
                        className={`
                          relative min-h-[80px] p-2 rounded-md border text-left
                          transition-colors
                          hover-elevate active-elevate-2
                          ${!isCurrentMonth ? "opacity-40" : ""}
                          ${isSelected ? "bg-primary/10 border-primary" : "border-border"}
                          ${isTodayDate ? "border-primary/50 border-2" : ""}
                        `}
                        data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                      >
                        <div className="text-sm font-medium mb-1">
                          {format(day, "d")}
                        </div>
                        {dayApps.length > 0 && (
                          <Badge 
                            variant="secondary" 
                            className="text-xs px-1.5 py-0"
                          >
                            {dayApps.length}
                          </Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">
              {selectedDate 
                ? format(selectedDate, "dd MMMM yyyy", { locale: it })
                : "Seleziona un giorno"
              }
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDate ? (
              dayAppuntamenti.length > 0 ? (
                <div className="space-y-3">
                  {dayAppuntamenti.map(app => (
                    <div 
                      key={app.id}
                      className="p-3 rounded-md border border-border hover-elevate group relative"
                      data-testid={`appointment-${app.id}`}
                    >
                      <div 
                        className="cursor-pointer"
                        onClick={() => navigate(`/appuntamenti/${app.id}`)}
                      >
                        <div className="flex items-center gap-2 text-sm font-medium mb-1">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          {format(parseISO(app.dataOra.toString()), "HH:mm")}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="w-4 h-4" />
                          Cliente ID: {app.clienteId}
                        </div>
                        {app.stato && (
                          <Badge variant="outline" className="mt-2">
                            {app.stato}
                          </Badge>
                        )}
                      </div>
                      
                      {/* Show stato actions only if: gestore/amministratore OR (operatrice AND stato is 'aperto') */}
                      {(currentUser?.role === 'gestore' || 
                        currentUser?.role === 'amministratore' ||
                        (currentUser?.role === 'operatrice' && app.stato === 'aperto')) && (
                        <div className="absolute top-2 right-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8"
                                data-testid={`appointment-${app.id}-actions`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cambiaStatoMutation.mutate({ id: app.id, stato: "chiuso" });
                                }}
                                data-testid={`appointment-${app.id}-close`}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Chiudi
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cambiaStatoMutation.mutate({ id: app.id, stato: "rinviato" });
                                }}
                                data-testid={`appointment-${app.id}-postpone`}
                              >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Rinvia
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cambiaStatoMutation.mutate({ id: app.id, stato: "annullato" });
                                }}
                                className="text-destructive focus:text-destructive"
                                data-testid={`appointment-${app.id}-cancel`}
                              >
                                <X className="mr-2 h-4 w-4" />
                                Annulla
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nessun appuntamento per questo giorno
                </div>
              )
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Seleziona un giorno dal calendario per vedere gli appuntamenti
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const appuntamentoFormSchema = z.object({
  clienteId: z.number().min(1, "Seleziona un cliente"),
  operatoreId: z.number().nullable().optional(),
  cabina: z.number().min(1).max(4).nullable().optional(),
  // Note: treatment instances are managed separately via /api/appuntamenti-trattamenti
  data: z.date(),
  ora: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Formato ora non valido (HH:mm)"),
  presenza: z.boolean().nullable(),
  prepagato: z.number().nullable(),
  promozioneId: z.number().nullable(),
  prezzoPromozione: z.number().nullable(),
  prezzoPieno: z.number().nullable(),
  dataRinvio: z.date().nullable(),
  incassoPrevisto: z.number().nullable(),
  opportunityId: z.number().nullable(),
  keapId: z.number().nullable(),
  stato: z.string().nullable(),
});

type AppuntamentoFormData = z.infer<typeof appuntamentoFormSchema>;

function AppuntamentoDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: clienti } = useQuery<Cliente[]>({
    queryKey: ["/api/clienti"],
  });

  const { data: operatori } = useQuery<Operatore[]>({
    queryKey: ["/api/operatori"],
  });

  const { data: trattamenti } = useQuery<Trattamento[]>({
    queryKey: ["/api/trattamenti"],
  });

  const form = useForm<AppuntamentoFormData>({
    resolver: zodResolver(appuntamentoFormSchema),
    defaultValues: {
      clienteId: 0,
      operatoreId: null,
      cabina: null,
      data: new Date(),
      ora: "09:00",
      presenza: null,
      prepagato: null,
      promozioneId: null,
      prezzoPromozione: null,
      prezzoPieno: null,
      dataRinvio: null,
      incassoPrevisto: null,
      opportunityId: null,
      keapId: null,
      stato: "aperto",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: AppuntamentoFormData) => {
      const { data: dateValue, ora, ...rest } = data;
      const [hours, minutes] = ora.split(":").map(Number);
      const dataOra = set(dateValue, { hours, minutes, seconds: 0, milliseconds: 0 });

      const payload: any = {
        clienteId: rest.clienteId,
        dataOra: dataOra.toISOString(),
      };

      if (rest.operatoreId !== null) payload.operatoreId = rest.operatoreId;
      if (rest.cabina !== null) payload.cabina = rest.cabina;
      if (rest.stato) payload.stato = rest.stato;
      if (rest.presenza !== null) payload.presenza = rest.presenza;
      if (rest.prepagato !== null) payload.prepagato = rest.prepagato;
      if (rest.promozioneId !== null) payload.promozioneId = rest.promozioneId;
      if (rest.prezzoPromozione !== null) payload.prezzoPromozione = rest.prezzoPromozione.toString();
      if (rest.prezzoPieno !== null) payload.prezzoPieno = rest.prezzoPieno.toString();
      if (rest.dataRinvio !== null) payload.dataRinvio = rest.dataRinvio;
      if (rest.incassoPrevisto !== null) payload.incassoPrevisto = rest.incassoPrevisto.toString();
      if (rest.opportunityId !== null) payload.opportunityId = rest.opportunityId;
      if (rest.keapId !== null) payload.keapId = rest.keapId;

      console.log("Creating appuntamento with payload:", payload);

      const response = await apiRequest("POST", "/api/appuntamenti", payload);
      const createdAppuntamento = await response.json();

      // Note: Treatment instances are added separately via POST /api/appuntamenti-trattamenti
      // with fields: appuntamentoId, trattamentoId, zona, step, operatoreId, durata, prezzo, joule, impulsi

      return createdAppuntamento;
    },
    onSuccess: (createdAppuntamento) => {
      queryClient.invalidateQueries({ queryKey: ["/api/appuntamenti"] });
      toast({
        title: "Appuntamento creato",
        description: "Reindirizzamento al dettaglio per aggiungere i trattamenti...",
      });
      form.reset();
      setOpen(false);
      // Redirect to detail page to add treatment instances
      navigate(`/appuntamenti/${createdAppuntamento.id}`);
    },
    onError: (error: Error) => {
      console.error("Error creating appuntamento:", error);
      toast({
        title: "Errore",
        description: error.message || "Impossibile creare l'appuntamento.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AppuntamentoFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nuovo Appuntamento</DialogTitle>
          <DialogDescription>
            Crea un nuovo appuntamento per un cliente
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="clienteId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cliente *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-cliente">
                          <SelectValue placeholder="Seleziona un cliente" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clienti?.map((cliente) => (
                          <SelectItem
                            key={cliente.id}
                            value={cliente.id.toString()}
                          >
                            {cliente.nome} {cliente.cognome} - {cliente.telefono || "N/A"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        <SelectTrigger data-testid="select-operatrice">
                          <SelectValue placeholder="Seleziona operatrice" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {operatori?.map((operatore) => (
                          <SelectItem
                            key={operatore.id}
                            value={operatore.id.toString()}
                          >
                            {operatore.nome} {operatore.cognome}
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
                name="cabina"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cabina</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : null)}
                      value={field.value?.toString() || undefined}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-cabina">
                          <SelectValue placeholder="Seleziona cabina" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">Cabina 1</SelectItem>
                        <SelectItem value="2">Cabina 2</SelectItem>
                        <SelectItem value="3">Cabina 3</SelectItem>
                        <SelectItem value="4">Cabina 4</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Treatment instances section - managed separately after appointment creation */}
              <div className="border rounded-lg p-4 bg-muted/20">
                <p className="text-sm text-muted-foreground">
                  <strong>Nota:</strong> I trattamenti vengono aggiunti come istanze separate dopo la creazione dell'appuntamento.
                  Usa la nuova interfaccia dettaglio appuntamento per aggiungere/modificare trattamenti con versioni, step, zona, durata e prezzo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="data"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className="justify-start text-left font-normal"
                            data-testid="button-date-picker"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? (
                              format(field.value, "PPP", { locale: it })
                            ) : (
                              <span>Seleziona data</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                          locale={it}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ora"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ora</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
                        data-testid="input-time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="stato"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stato</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || undefined}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-stato">
                        <SelectValue placeholder="Seleziona stato" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="aperto">Aperto</SelectItem>
                      <SelectItem value="chiuso">Chiuso</SelectItem>
                      <SelectItem value="rinviato">Rinviato</SelectItem>
                      <SelectItem value="annullato">Annullato</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="presenza"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Presenza</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value === "true")}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-presenza">
                          <SelectValue placeholder="Seleziona presenza" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">Presente</SelectItem>
                        <SelectItem value="false">Assente</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="prezzoPieno"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prezzo Pieno</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                        data-testid="input-prezzo-pieno"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                data-testid="button-cancel"
              >
                Annulla
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-submit"
              >
                {createMutation.isPending ? "Creazione..." : "Crea Appuntamento"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
