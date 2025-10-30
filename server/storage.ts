// DatabaseStorage - Complete CRUD operations for all entities
// Following javascript_database blueprint and ER specifications
import {
  users,
  operatori,
  contatti,
  clienti,
  trattamenti,
  prodotti,
  promozioni,
  tag,
  opportunityLead,
  opportunityCustomer,
  appuntamenti,
  acquisti,
  purchaseItems,
  spese,
  reportGiornaliero,
  reportMensile,
  ordiniProdotti,
  ordiniProdottiItem,
  apiKeys,
  clientiPromozioni,
  clientiTag,
  appuntamentiTrattamenti,
  trattamentiProdotti,
  acquistiPromozioni,
  type User,
  type UpsertUser,
  type Operatore,
  type InsertOperatore,
  type Contatto,
  type InsertContatto,
  type Cliente,
  type InsertCliente,
  type Trattamento,
  type InsertTrattamento,
  type Prodotto,
  type InsertProdotto,
  type Promozione,
  type InsertPromozione,
  type Tag,
  type InsertTag,
  type OpportunityLead,
  type InsertOpportunityLead,
  type OpportunityCustomer,
  type InsertOpportunityCustomer,
  type Appuntamento,
  type InsertAppuntamento,
  type Acquisto,
  type InsertAcquisto,
  type PurchaseItem,
  type InsertPurchaseItem,
  type Spesa,
  type InsertSpesa,
  type ReportGiornaliero,
  type InsertReportGiornaliero,
  type ReportMensile,
  type InsertReportMensile,
  type OrdineProdotti,
  type InsertOrdineProdotti,
  type OrdineItem,
  type InsertOrdineItem,
  type ApiKey,
  type InsertApiKey,
  type OpportunityLeadWithDetails,
  type AppuntamentoTrattamento,
  type InsertAppuntamentoTrattamento,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (MANDATORY for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Operatori
  createOperatore(data: InsertOperatore): Promise<Operatore>;
  getOperatori(): Promise<Operatore[]>;
  getOperatore(id: number): Promise<Operatore | undefined>;
  updateOperatore(id: number, data: Partial<InsertOperatore>): Promise<Operatore>;
  deleteOperatore(id: number): Promise<void>;

  // Contatti
  createContatto(data: InsertContatto): Promise<Contatto>;
  getContatti(): Promise<Contatto[]>;
  getContatto(id: number): Promise<Contatto | undefined>;
  updateContatto(id: number, data: Partial<InsertContatto>): Promise<Contatto>;
  deleteContatto(id: number): Promise<void>;

  // Clienti
  createCliente(data: InsertCliente & { nome?: string; cognome?: string; email?: string; telefono?: string; noteContatto?: string; campagna?: string }): Promise<Cliente>;
  getClienti(): Promise<Cliente[]>;
  getCliente(id: number): Promise<Cliente | undefined>;
  getClienteDetails(id: number): Promise<any>;
  updateCliente(id: number, data: Partial<InsertCliente & { nome?: string; cognome?: string; email?: string; telefono?: string; noteContatto?: string; campagna?: string }>): Promise<Cliente>;
  deleteCliente(id: number): Promise<void>;

  // Opportunity Lead
  createOpportunityLead(data: InsertOpportunityLead & { contattoData?: InsertContatto }): Promise<OpportunityLead>;
  getOpportunityLeads(): Promise<OpportunityLeadWithDetails[]>;
  getOpportunityLead(id: number): Promise<OpportunityLeadWithDetails | undefined>;
  updateOpportunityLead(id: number, data: Partial<InsertOpportunityLead>): Promise<OpportunityLead>;
  deleteOpportunityLead(id: number): Promise<void>;

  // Opportunity Customer
  createOpportunityCustomer(data: InsertOpportunityCustomer): Promise<OpportunityCustomer>;
  getOpportunityCustomers(): Promise<OpportunityCustomer[]>;
  getOpportunityCustomer(id: number): Promise<OpportunityCustomer | undefined>;
  updateOpportunityCustomer(id: number, data: Partial<InsertOpportunityCustomer>): Promise<OpportunityCustomer>;
  deleteOpportunityCustomer(id: number): Promise<void>;

  // Appuntamenti
  createAppuntamento(data: InsertAppuntamento): Promise<Appuntamento>;
  getAppuntamenti(date?: Date): Promise<Appuntamento[]>;
  getAppuntamento(id: number): Promise<Appuntamento | undefined>;
  getAppuntamentoDetails(id: number): Promise<any | undefined>;
  updateAppuntamento(id: number, data: Partial<InsertAppuntamento>): Promise<Appuntamento>;
  deleteAppuntamento(id: number): Promise<void>;
  chiudiAppuntamento(id: number, operatoreId: number): Promise<Appuntamento>;
  rinviaAppuntamento(id: number, nuovaDataOra: Date): Promise<Appuntamento>;

  // Trattamenti (Catalog - managed by gestore)
  createTrattamento(data: InsertTrattamento): Promise<Trattamento>;
  getTrattamenti(): Promise<Trattamento[]>;
  getTrattamento(id: number): Promise<Trattamento | undefined>;
  updateTrattamento(id: number, data: Partial<InsertTrattamento>): Promise<Trattamento>;
  deleteTrattamento(id: number): Promise<void>;

  // AppuntamentiTrattamenti (Treatment Instances - created by operatrice)
  createAppuntamentoTrattamento(data: InsertAppuntamentoTrattamento): Promise<AppuntamentoTrattamento>;
  getAppuntamentiTrattamenti(appuntamentoId: number): Promise<AppuntamentoTrattamento[]>;
  getAppuntamentoTrattamento(id: number): Promise<AppuntamentoTrattamento | undefined>;
  updateAppuntamentoTrattamento(id: number, data: Partial<InsertAppuntamentoTrattamento>): Promise<AppuntamentoTrattamento>;
  deleteAppuntamentoTrattamento(id: number): Promise<void>;

  // Prodotti
  createProdotto(data: InsertProdotto): Promise<Prodotto>;
  getProdotti(): Promise<Prodotto[]>;
  getProdotto(id: number): Promise<Prodotto | undefined>;
  updateProdotto(id: number, data: Partial<InsertProdotto>): Promise<Prodotto>;
  deleteProdotto(id: number): Promise<void>;

  // Promozioni
  createPromozione(data: InsertPromozione): Promise<Promozione>;
  getPromozioni(): Promise<Promozione[]>;
  getPromozione(id: number): Promise<Promozione | undefined>;
  updatePromozione(id: number, data: Partial<InsertPromozione>): Promise<Promozione>;

  // Tag
  createTag(data: InsertTag): Promise<Tag>;
  getTags(): Promise<Tag[]>;
  getTag(id: number): Promise<Tag | undefined>;
  updateTag(id: number, data: Partial<InsertTag>): Promise<Tag>;
  deleteTag(id: number): Promise<void>;

  // Acquisti
  createAcquisto(data: InsertAcquisto): Promise<Acquisto>;
  getAcquisti(): Promise<Acquisto[]>;
  getAcquisto(id: number): Promise<Acquisto | undefined>;

  // Spese
  createSpesa(data: InsertSpesa): Promise<Spesa>;
  getSpese(date?: Date): Promise<Spesa[]>;

  // Report Giornaliero
  createReportGiornaliero(data: InsertReportGiornaliero): Promise<ReportGiornaliero>;
  getReportGiornaliero(data: Date): Promise<ReportGiornaliero | undefined>;
  getReportGiornalieri(startDate?: Date, endDate?: Date): Promise<ReportGiornaliero[]>;

  // Report Mensile
  createReportMensile(data: InsertReportMensile): Promise<ReportMensile>;
  getReportMensili(): Promise<ReportMensile[]>;
  getReportMensile(id: number): Promise<ReportMensile | undefined>;

  // Ordini Prodotti
  createOrdineProdotti(data: InsertOrdineProdotti): Promise<OrdineProdotti>;
  getOrdiniProdotti(): Promise<OrdineProdotti[]>;
  getOrdineProdotti(id: number): Promise<OrdineProdotti | undefined>;
  updateOrdineProdotti(id: number, data: Partial<InsertOrdineProdotti>): Promise<OrdineProdotti>;

  // API Keys
  createApiKey(data: InsertApiKey): Promise<ApiKey>;
  getApiKeys(): Promise<ApiKey[]>;
  getApiKeyByKey(key: string): Promise<ApiKey | undefined>;
  updateApiKeyLastUsed(id: number): Promise<void>;
  deleteApiKey(id: number): Promise<void>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalClienti: number;
    appuntamentiOggi: number;
    opportunityAperte: number;
    fatturato30Giorni: number;
  }>;
  getDatabaseStats(): Promise<{
    sizeMB: number;
    totalRecords: number;
    tableBreakdown: { table: string; records: number }[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // ============================================
  // User operations (MANDATORY for Replit Auth)
  // ============================================

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Handle conflicts on both id and email for robustness
    // First, check if user with this email already exists
    const [existingByEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, userData.email));

    if (existingByEmail && existingByEmail.id !== userData.id) {
      // Email exists but with different id - update existing user with new id
      const [updated] = await db
        .update(users)
        .set({
          id: userData.id,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.email, userData.email))
        .returning();
      return updated;
    }

    // Normal upsert by id
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // ============================================
  // Operatori
  // ============================================

  async createOperatore(data: InsertOperatore): Promise<Operatore> {
    const [operatore] = await db.insert(operatori).values(data).returning();
    return operatore;
  }

  async getOperatori(): Promise<Operatore[]> {
    return await db.select().from(operatori).orderBy(desc(operatori.id));
  }

  async getOperatore(id: number): Promise<Operatore | undefined> {
    const [operatore] = await db.select().from(operatori).where(eq(operatori.id, id));
    return operatore;
  }

  async updateOperatore(id: number, data: Partial<InsertOperatore>): Promise<Operatore> {
    const [operatore] = await db
      .update(operatori)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(operatori.id, id))
      .returning();
    return operatore;
  }

  async deleteOperatore(id: number): Promise<void> {
    await db.delete(operatori).where(eq(operatori.id, id));
  }

  // ============================================
  // Contatti
  // ============================================

  async createContatto(data: InsertContatto): Promise<Contatto> {
    const [contatto] = await db.insert(contatti).values(data).returning();
    return contatto;
  }

  async getContatti(): Promise<Contatto[]> {
    return await db.select().from(contatti).orderBy(desc(contatti.id));
  }

  async getContatto(id: number): Promise<Contatto | undefined> {
    const [contatto] = await db.select().from(contatti).where(eq(contatti.id, id));
    return contatto;
  }

  async updateContatto(id: number, data: Partial<InsertContatto>): Promise<Contatto> {
    const [contatto] = await db
      .update(contatti)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(contatti.id, id))
      .returning();
    return contatto;
  }

  async deleteContatto(id: number): Promise<void> {
    await db.delete(contatti).where(eq(contatti.id, id));
  }

  // ============================================
  // Clienti
  // ============================================

  async createCliente(data: InsertCliente & { nome?: string; cognome?: string; email?: string; telefono?: string; noteContatto?: string; campagna?: string }): Promise<Cliente> {
    // Extract contatto data if provided
    const contattoData: InsertContatto | undefined = data.nome ? {
      nome: data.nome,
      cognome: data.cognome || "",
      email: data.email,
      telefono: data.telefono,
      note: data.noteContatto,
      campagna: data.campagna,
    } : undefined;

    // Create or get contatto ID
    let contattoId = data.contattoId;
    if (contattoData) {
      const contatto = await this.createContatto(contattoData);
      contattoId = contatto.id;
    }

    // Create cliente
    const [cliente] = await db.insert(clienti).values({
      contattoId: contattoId!,
      keapId: data.keapId,
      fototipo: data.fototipo,
      recensioneInviata: data.recensioneInviata,
      paccoReferralRicevuto: data.paccoReferralRicevuto,
      referralId: data.referralId,
    }).returning();
    
    // Return cliente with contatto data
    const fullCliente = await this.getCliente(cliente.id);
    return fullCliente!;
  }

  async getClienti(): Promise<Cliente[]> {
    const results = await db
      .select({
        cliente: clienti,
        contatto: contatti,
      })
      .from(clienti)
      .leftJoin(contatti, eq(clienti.contattoId, contatti.id))
      .orderBy(desc(clienti.id));

    return results.map((r) => ({
      ...r.cliente,
      nome: r.contatto?.nome,
      cognome: r.contatto?.cognome,
      email: r.contatto?.email,
      telefono: r.contatto?.telefono,
      noteContatto: r.contatto?.note,
      campagna: r.contatto?.campagna,
    })) as any[];
  }

  async getCliente(id: number): Promise<Cliente | undefined> {
    const [result] = await db
      .select({
        cliente: clienti,
        contatto: contatti,
      })
      .from(clienti)
      .leftJoin(contatti, eq(clienti.contattoId, contatti.id))
      .where(eq(clienti.id, id));

    if (!result) return undefined;

    return {
      ...result.cliente,
      nome: result.contatto?.nome,
      cognome: result.contatto?.cognome,
      email: result.contatto?.email,
      telefono: result.contatto?.telefono,
      noteContatto: result.contatto?.note,
      campagna: result.contatto?.campagna,
    } as any;
  }

  async updateCliente(id: number, data: Partial<InsertCliente & { nome?: string; cognome?: string; email?: string; telefono?: string; noteContatto?: string; campagna?: string }>): Promise<Cliente> {
    // Get existing cliente to find contatto ID
    const existing = await db.select().from(clienti).where(eq(clienti.id, id));
    if (!existing[0]) throw new Error("Cliente not found");

    // Update contatto if contact data is provided
    if (data.nome || data.cognome || data.email || data.telefono || data.noteContatto || data.campagna) {
      const contattoData: Partial<InsertContatto> = {};
      if (data.nome !== undefined) contattoData.nome = data.nome;
      if (data.cognome !== undefined) contattoData.cognome = data.cognome;
      if (data.email !== undefined) contattoData.email = data.email;
      if (data.telefono !== undefined) contattoData.telefono = data.telefono;
      if (data.noteContatto !== undefined) contattoData.note = data.noteContatto;
      if (data.campagna !== undefined) contattoData.campagna = data.campagna;

      await this.updateContatto(existing[0].contattoId, contattoData);
    }

    // Update cliente
    const clienteData: Partial<InsertCliente> = {};
    if (data.keapId !== undefined) clienteData.keapId = data.keapId;
    if (data.fototipo !== undefined) clienteData.fototipo = data.fototipo;
    if (data.recensioneInviata !== undefined) clienteData.recensioneInviata = data.recensioneInviata;
    if (data.paccoReferralRicevuto !== undefined) clienteData.paccoReferralRicevuto = data.paccoReferralRicevuto;
    if (data.referralId !== undefined) clienteData.referralId = data.referralId;

    if (Object.keys(clienteData).length > 0) {
      await db
        .update(clienti)
        .set({ ...clienteData, updatedAt: new Date() })
        .where(eq(clienti.id, id));
    }

    // Return updated cliente with contatto data
    const updated = await this.getCliente(id);
    return updated!;
  }

  async deleteCliente(id: number): Promise<void> {
    await db.delete(clienti).where(eq(clienti.id, id));
  }

  async getClienteDetails(id: number): Promise<any> {
    // Get cliente with contatto
    const cliente = await this.getCliente(id);
    if (!cliente) return null;

    // Get appuntamenti with trattamenti
    const appuntamentiData = await db
      .select({
        appuntamento: appuntamenti,
        trattamento: trattamenti,
      })
      .from(appuntamenti)
      .leftJoin(appuntamentiTrattamenti, eq(appuntamenti.id, appuntamentiTrattamenti.appuntamentoId))
      .leftJoin(trattamenti, eq(appuntamentiTrattamenti.trattamentoId, trattamenti.id))
      .where(eq(appuntamenti.clienteId, id))
      .orderBy(desc(appuntamenti.dataOra));

    // Group appuntamenti with their trattamenti
    const appuntamentiMap = new Map();
    appuntamentiData.forEach((row) => {
      if (!appuntamentiMap.has(row.appuntamento.id)) {
        appuntamentiMap.set(row.appuntamento.id, {
          ...row.appuntamento,
          trattamenti: [],
        });
      }
      if (row.trattamento) {
        appuntamentiMap.get(row.appuntamento.id).trattamenti.push(row.trattamento);
      }
    });
    const appuntamentiList = Array.from(appuntamentiMap.values());

    // Get acquisti with items (prodotti and trattamenti)
    const acquistiData = await db
      .select({
        acquisto: acquisti,
        item: purchaseItems,
        prodotto: prodotti,
        trattamento: trattamenti,
      })
      .from(acquisti)
      .leftJoin(purchaseItems, eq(acquisti.id, purchaseItems.acquistoId))
      .leftJoin(prodotti, eq(purchaseItems.prodottoId, prodotti.id))
      .leftJoin(trattamenti, eq(purchaseItems.trattamentoId, trattamenti.id))
      .where(eq(acquisti.clienteId, id))
      .orderBy(desc(acquisti.data));

    // Group acquisti with their items
    const acquistiMap = new Map();
    acquistiData.forEach((row) => {
      if (!acquistiMap.has(row.acquisto.id)) {
        acquistiMap.set(row.acquisto.id, {
          ...row.acquisto,
          items: [],
        });
      }
      if (row.item) {
        acquistiMap.get(row.acquisto.id).items.push({
          ...row.item,
          prodotto: row.prodotto,
          trattamento: row.trattamento,
        });
      }
    });
    const acquistiList = Array.from(acquistiMap.values());

    // Get referee (clients who have this cliente as referral)
    const refereeList = await db
      .select({
        cliente: clienti,
        contatto: contatti,
      })
      .from(clienti)
      .leftJoin(contatti, eq(clienti.contattoId, contatti.id))
      .where(eq(clienti.referralId, id));

    const referees = refereeList.map((r) => ({
      ...r.cliente,
      nome: r.contatto?.nome,
      cognome: r.contatto?.cognome,
      email: r.contatto?.email,
      telefono: r.contatto?.telefono,
    }));

    // Extract unique trattamenti from acquisti
    const trattamentiEffettuati = new Map();
    acquistiData.forEach((row) => {
      if (row.trattamento && row.item) {
        if (!trattamentiEffettuati.has(row.trattamento.id)) {
          trattamentiEffettuati.set(row.trattamento.id, {
            ...row.trattamento,
            quantitaTotale: 0,
            ultimaData: row.acquisto.data,
          });
        }
        const existing = trattamentiEffettuati.get(row.trattamento.id);
        existing.quantitaTotale += row.item.quantita || 0;
        // Update latest date if newer
        if (new Date(row.acquisto.data) > new Date(existing.ultimaData)) {
          existing.ultimaData = row.acquisto.data;
        }
      }
    });
    const trattamentiList = Array.from(trattamentiEffettuati.values());

    return {
      cliente,
      appuntamenti: appuntamentiList,
      acquisti: acquistiList,
      referee: referees,
      trattamenti: trattamentiList,
    };
  }

  // ============================================
  // Opportunity Lead
  // ============================================

  async createOpportunityLead(
    data: InsertOpportunityLead & { contattoData?: InsertContatto }
  ): Promise<OpportunityLead> {
    // If contatto data is provided, create contatto first
    let contattoId = data.contattoId;
    if (data.contattoData) {
      const contatto = await this.createContatto(data.contattoData);
      contattoId = contatto.id;
    }

    const [opportunity] = await db
      .insert(opportunityLead)
      .values({
        ...data,
        contattoId: contattoId!,
      })
      .returning();
    return opportunity;
  }

  async getOpportunityLeads(): Promise<OpportunityLeadWithDetails[]> {
    const results = await db
      .select({
        opportunity: opportunityLead,
        contatto: contatti,
        operatore: operatori,
      })
      .from(opportunityLead)
      .leftJoin(contatti, eq(opportunityLead.contattoId, contatti.id))
      .leftJoin(operatori, eq(opportunityLead.operatoreId, operatori.id))
      .orderBy(desc(opportunityLead.id));

    return results.map((r) => ({
      ...r.opportunity,
      contatto: r.contatto || undefined,
      operatore: r.operatore || undefined,
    }));
  }

  async getOpportunityLead(id: number): Promise<OpportunityLeadWithDetails | undefined> {
    const [result] = await db
      .select({
        opportunity: opportunityLead,
        contatto: contatti,
        operatore: operatori,
      })
      .from(opportunityLead)
      .leftJoin(contatti, eq(opportunityLead.contattoId, contatti.id))
      .leftJoin(operatori, eq(opportunityLead.operatoreId, operatori.id))
      .where(eq(opportunityLead.id, id));

    if (!result) return undefined;

    return {
      ...result.opportunity,
      contatto: result.contatto || undefined,
      operatore: result.operatore || undefined,
    };
  }

  async updateOpportunityLead(
    id: number,
    data: Partial<InsertOpportunityLead>
  ): Promise<OpportunityLead> {
    const [opportunity] = await db
      .update(opportunityLead)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(opportunityLead.id, id))
      .returning();
    return opportunity;
  }

  async deleteOpportunityLead(id: number): Promise<void> {
    await db.delete(opportunityLead).where(eq(opportunityLead.id, id));
  }

  // ============================================
  // Opportunity Customer
  // ============================================

  async createOpportunityCustomer(data: InsertOpportunityCustomer): Promise<OpportunityCustomer> {
    const [opportunity] = await db.insert(opportunityCustomer).values(data).returning();
    return opportunity;
  }

  async getOpportunityCustomers(): Promise<OpportunityCustomer[]> {
    return await db.select().from(opportunityCustomer).orderBy(desc(opportunityCustomer.id));
  }

  async getOpportunityCustomer(id: number): Promise<OpportunityCustomer | undefined> {
    const [opportunity] = await db
      .select()
      .from(opportunityCustomer)
      .where(eq(opportunityCustomer.id, id));
    return opportunity;
  }

  async updateOpportunityCustomer(
    id: number,
    data: Partial<InsertOpportunityCustomer>
  ): Promise<OpportunityCustomer> {
    const [opportunity] = await db
      .update(opportunityCustomer)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(opportunityCustomer.id, id))
      .returning();
    return opportunity;
  }

  async deleteOpportunityCustomer(id: number): Promise<void> {
    await db.delete(opportunityCustomer).where(eq(opportunityCustomer.id, id));
  }

  // ============================================
  // Appuntamenti
  // ============================================

  async createAppuntamento(data: InsertAppuntamento): Promise<Appuntamento> {
    const [appuntamento] = await db.insert(appuntamenti).values(data).returning();
    return appuntamento;
  }

  async getAppuntamenti(date?: Date): Promise<Appuntamento[]> {
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      return await db
        .select()
        .from(appuntamenti)
        .where(
          and(
            gte(appuntamenti.dataOra, startOfDay),
            lte(appuntamenti.dataOra, endOfDay)
          )
        )
        .orderBy(appuntamenti.dataOra);
    }

    return await db.select().from(appuntamenti).orderBy(desc(appuntamenti.dataOra));
  }

  async getAppuntamento(id: number): Promise<Appuntamento | undefined> {
    const [appuntamento] = await db.select().from(appuntamenti).where(eq(appuntamenti.id, id));
    return appuntamento;
  }

  async getAppuntamentoDetails(id: number): Promise<any | undefined> {
    // Get appuntamento with cliente and contatto
    const [appuntamento] = await db
      .select()
      .from(appuntamenti)
      .leftJoin(clienti, eq(appuntamenti.clienteId, clienti.id))
      .leftJoin(contatti, eq(clienti.contattoId, contatti.id))
      .where(eq(appuntamenti.id, id));

    if (!appuntamento) return undefined;

    // Get trattamenti with operatori for this appuntamento
    const trattamentiData = await db
      .select()
      .from(appuntamentiTrattamenti)
      .leftJoin(trattamenti, eq(appuntamentiTrattamenti.trattamentoId, trattamenti.id))
      .leftJoin(operatori, eq(trattamenti.operatoreId, operatori.id))
      .where(eq(appuntamentiTrattamenti.appuntamentoId, id));

    return {
      appuntamento: appuntamento.appuntamenti,
      cliente: appuntamento.clienti,
      contatto: appuntamento.contatti,
      trattamenti: trattamentiData.map(t => ({
        ...t.trattamenti,
        operatore: t.operatori,
      })),
    };
  }

  async updateAppuntamento(id: number, data: Partial<InsertAppuntamento>): Promise<Appuntamento> {
    const [appuntamento] = await db
      .update(appuntamenti)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(appuntamenti.id, id))
      .returning();
    return appuntamento;
  }

  async updateAppuntamentoStato(
    id: number, 
    stato: 'aperto' | 'chiuso' | 'rinviato' | 'annullato'
  ): Promise<Appuntamento> {
    // Determine presenza based on stato
    const presenza = stato === 'chiuso' ? true : stato === 'rinviato' || stato === 'annullato' ? false : undefined;
    
    const updateData: Partial<InsertAppuntamento> = { stato };
    if (presenza !== undefined) {
      updateData.presenza = presenza;
    }

    const [appuntamento] = await db
      .update(appuntamenti)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(appuntamenti.id, id))
      .returning();
    return appuntamento;
  }

  async deleteAppuntamento(id: number): Promise<void> {
    await db.delete(appuntamenti).where(eq(appuntamenti.id, id));
  }

  async chiudiAppuntamento(id: number, operatoreId: number): Promise<Appuntamento> {
    // Update appointment stato to 'chiuso' and set presenza to true
    const [appuntamento] = await db
      .update(appuntamenti)
      .set({ stato: 'chiuso', presenza: true, updatedAt: new Date() })
      .where(eq(appuntamenti.id, id))
      .returning();

    // Update all treatment instances for this appointment to assign the operator
    await db
      .update(appuntamentiTrattamenti)
      .set({ operatoreId, updatedAt: new Date() })
      .where(eq(appuntamentiTrattamenti.appuntamentoId, id));

    return appuntamento;
  }

  async rinviaAppuntamento(id: number, nuovaDataOra: Date): Promise<Appuntamento> {
    // Get original appointment
    const originalAppuntamento = await this.getAppuntamento(id);
    if (!originalAppuntamento) {
      throw new Error("Appuntamento not found");
    }

    // Get all treatment instances for this appointment
    const originalIstanze = await this.getAppuntamentiTrattamenti(id);

    // Create new appointment with ALL original data except date/time and stato
    const [nuovoAppuntamento] = await db.insert(appuntamenti).values({
      clienteId: originalAppuntamento.clienteId,
      operatoreId: originalAppuntamento.operatoreId,
      cabina: originalAppuntamento.cabina,
      dataOra: nuovaDataOra,
      stato: 'aperto',
      presenza: null,
      note: originalAppuntamento.note,
      prepagato: originalAppuntamento.prepagato,
      promozioneId: originalAppuntamento.promozioneId,
      prezzoPromozione: originalAppuntamento.prezzoPromozione,
      prezzoPieno: originalAppuntamento.prezzoPieno,
      dataRinvio: null,
      incassoPrevisto: originalAppuntamento.incassoPrevisto,
      opportunityId: originalAppuntamento.opportunityId,
      keapId: originalAppuntamento.keapId,
    }).returning();

    // Duplicate all treatment instances for the new appointment
    for (const istanza of originalIstanze) {
      await db.insert(appuntamentiTrattamenti).values({
        appuntamentoId: nuovoAppuntamento.id,
        trattamentoId: istanza.trattamentoId,
        zona: istanza.zona,
        step: istanza.step,
        operatoreId: istanza.operatoreId,
        durata: istanza.durata,
        prezzo: istanza.prezzo,
        joule: istanza.joule,
        impulsi: istanza.impulsi,
        note: istanza.note,
      });
    }

    // Update original appointment stato to 'rinviato' and presenza to false
    const [updatedOriginal] = await db
      .update(appuntamenti)
      .set({ stato: 'rinviato', presenza: false, updatedAt: new Date() })
      .where(eq(appuntamenti.id, id))
      .returning();

    return updatedOriginal;
  }

  // ============================================
  // Trattamenti (Catalog)
  // ============================================

  async createTrattamento(data: InsertTrattamento): Promise<Trattamento> {
    const [trattamento] = await db.insert(trattamenti).values(data).returning();
    return trattamento;
  }

  async getTrattamenti(): Promise<Trattamento[]> {
    return await db.select().from(trattamenti).orderBy(desc(trattamenti.id));
  }

  async getTrattamento(id: number): Promise<Trattamento | undefined> {
    const [trattamento] = await db.select().from(trattamenti).where(eq(trattamenti.id, id));
    return trattamento;
  }

  async updateTrattamento(id: number, data: Partial<InsertTrattamento>): Promise<Trattamento> {
    const [trattamento] = await db
      .update(trattamenti)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(trattamenti.id, id))
      .returning();
    return trattamento;
  }

  async deleteTrattamento(id: number): Promise<void> {
    await db.delete(trattamenti).where(eq(trattamenti.id, id));
  }

  // ============================================
  // AppuntamentiTrattamenti (Treatment Instances)
  // ============================================

  async createAppuntamentoTrattamento(data: InsertAppuntamentoTrattamento): Promise<AppuntamentoTrattamento> {
    const [istanza] = await db.insert(appuntamentiTrattamenti).values(data).returning();
    return istanza;
  }

  async getAppuntamentiTrattamenti(appuntamentoId: number): Promise<AppuntamentoTrattamento[]> {
    return await db
      .select()
      .from(appuntamentiTrattamenti)
      .where(eq(appuntamentiTrattamenti.appuntamentoId, appuntamentoId))
      .orderBy(desc(appuntamentiTrattamenti.id));
  }

  async getAppuntamentoTrattamento(id: number): Promise<AppuntamentoTrattamento | undefined> {
    const [istanza] = await db
      .select()
      .from(appuntamentiTrattamenti)
      .where(eq(appuntamentiTrattamenti.id, id));
    return istanza;
  }

  async updateAppuntamentoTrattamento(id: number, data: Partial<InsertAppuntamentoTrattamento>): Promise<AppuntamentoTrattamento> {
    const [istanza] = await db
      .update(appuntamentiTrattamenti)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(appuntamentiTrattamenti.id, id))
      .returning();
    return istanza;
  }

  async deleteAppuntamentoTrattamento(id: number): Promise<void> {
    await db.delete(appuntamentiTrattamenti).where(eq(appuntamentiTrattamenti.id, id));
  }

  // ============================================
  // Prodotti
  // ============================================

  async createProdotto(data: InsertProdotto): Promise<Prodotto> {
    const [prodotto] = await db.insert(prodotti).values(data).returning();
    return prodotto;
  }

  async getProdotti(): Promise<Prodotto[]> {
    return await db.select().from(prodotti).orderBy(desc(prodotti.id));
  }

  async getProdotto(id: number): Promise<Prodotto | undefined> {
    const [prodotto] = await db.select().from(prodotti).where(eq(prodotti.id, id));
    return prodotto;
  }

  async updateProdotto(id: number, data: Partial<InsertProdotto>): Promise<Prodotto> {
    const [prodotto] = await db
      .update(prodotti)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(prodotti.id, id))
      .returning();
    return prodotto;
  }

  async deleteProdotto(id: number): Promise<void> {
    await db.delete(prodotti).where(eq(prodotti.id, id));
  }

  // ============================================
  // Promozioni
  // ============================================

  async createPromozione(data: InsertPromozione): Promise<Promozione> {
    const [promozione] = await db.insert(promozioni).values(data).returning();
    return promozione;
  }

  async getPromozioni(): Promise<Promozione[]> {
    return await db.select().from(promozioni).orderBy(desc(promozioni.id));
  }

  async getPromozione(id: number): Promise<Promozione | undefined> {
    const [promozione] = await db.select().from(promozioni).where(eq(promozioni.id, id));
    return promozione;
  }

  async updatePromozione(id: number, data: Partial<InsertPromozione>): Promise<Promozione> {
    const [promozione] = await db
      .update(promozioni)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(promozioni.id, id))
      .returning();
    return promozione;
  }

  // ============================================
  // Tag
  // ============================================

  async createTag(data: InsertTag): Promise<Tag> {
    const [tagRecord] = await db.insert(tag).values(data).returning();
    return tagRecord;
  }

  async getTags(): Promise<Tag[]> {
    return await db.select().from(tag).orderBy(desc(tag.id));
  }

  async getTag(id: number): Promise<Tag | undefined> {
    const [tagRecord] = await db.select().from(tag).where(eq(tag.id, id));
    return tagRecord;
  }

  async updateTag(id: number, data: Partial<InsertTag>): Promise<Tag> {
    const [tagRecord] = await db
      .update(tag)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tag.id, id))
      .returning();
    return tagRecord;
  }

  async deleteTag(id: number): Promise<void> {
    await db.delete(tag).where(eq(tag.id, id));
  }

  // ============================================
  // Acquisti
  // ============================================

  async createAcquisto(data: InsertAcquisto): Promise<Acquisto> {
    const [acquisto] = await db.insert(acquisti).values(data).returning();
    return acquisto;
  }

  async getAcquisti(): Promise<Acquisto[]> {
    return await db.select().from(acquisti).orderBy(desc(acquisti.id));
  }

  async getAcquisto(id: number): Promise<Acquisto | undefined> {
    const [acquisto] = await db.select().from(acquisti).where(eq(acquisti.id, id));
    return acquisto;
  }

  // ============================================
  // Spese
  // ============================================

  async createSpesa(data: InsertSpesa): Promise<Spesa> {
    const [spesa] = await db.insert(spese).values(data).returning();
    return spesa;
  }

  async getSpese(date?: Date): Promise<Spesa[]> {
    if (date) {
      return await db.select().from(spese).where(eq(spese.data, date)).orderBy(desc(spese.id));
    }
    return await db.select().from(spese).orderBy(desc(spese.id));
  }

  // ============================================
  // Report Giornaliero
  // ============================================

  async createReportGiornaliero(data: InsertReportGiornaliero): Promise<ReportGiornaliero> {
    const [report] = await db.insert(reportGiornaliero).values(data).returning();
    return report;
  }

  async getReportGiornaliero(data: Date): Promise<ReportGiornaliero | undefined> {
    const [report] = await db
      .select()
      .from(reportGiornaliero)
      .where(eq(reportGiornaliero.data, data));
    return report;
  }

  async getReportGiornalieri(startDate?: Date, endDate?: Date): Promise<ReportGiornaliero[]> {
    if (startDate && endDate) {
      return await db
        .select()
        .from(reportGiornaliero)
        .where(
          and(
            gte(reportGiornaliero.data, startDate),
            lte(reportGiornaliero.data, endDate)
          )
        )
        .orderBy(desc(reportGiornaliero.data));
    }
    return await db.select().from(reportGiornaliero).orderBy(desc(reportGiornaliero.data));
  }

  // ============================================
  // Report Mensile
  // ============================================

  async createReportMensile(data: InsertReportMensile): Promise<ReportMensile> {
    const [report] = await db.insert(reportMensile).values(data).returning();
    return report;
  }

  async getReportMensili(): Promise<ReportMensile[]> {
    return await db.select().from(reportMensile).orderBy(desc(reportMensile.id));
  }

  async getReportMensile(id: number): Promise<ReportMensile | undefined> {
    const [report] = await db.select().from(reportMensile).where(eq(reportMensile.id, id));
    return report;
  }

  // ============================================
  // Ordini Prodotti
  // ============================================

  async createOrdineProdotti(data: InsertOrdineProdotti): Promise<OrdineProdotti> {
    const [ordine] = await db.insert(ordiniProdotti).values(data).returning();
    return ordine;
  }

  async getOrdiniProdotti(): Promise<OrdineProdotti[]> {
    return await db.select().from(ordiniProdotti).orderBy(desc(ordiniProdotti.id));
  }

  async getOrdineProdotti(id: number): Promise<OrdineProdotti | undefined> {
    const [ordine] = await db.select().from(ordiniProdotti).where(eq(ordiniProdotti.id, id));
    return ordine;
  }

  async updateOrdineProdotti(
    id: number,
    data: Partial<InsertOrdineProdotti>
  ): Promise<OrdineProdotti> {
    const [ordine] = await db
      .update(ordiniProdotti)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(ordiniProdotti.id, id))
      .returning();
    return ordine;
  }

  // ============================================
  // API Keys
  // ============================================

  async createApiKey(data: InsertApiKey): Promise<ApiKey> {
    const [apiKey] = await db.insert(apiKeys).values(data).returning();
    return apiKey;
  }

  async getApiKeys(): Promise<ApiKey[]> {
    return await db.select().from(apiKeys).orderBy(desc(apiKeys.id));
  }

  async getApiKeyByKey(key: string): Promise<ApiKey | undefined> {
    const [apiKey] = await db.select().from(apiKeys).where(eq(apiKeys.chiave, key));
    return apiKey;
  }

  async updateApiKeyLastUsed(id: number): Promise<void> {
    await db
      .update(apiKeys)
      .set({ ultimoUso: new Date() })
      .where(eq(apiKeys.id, id));
  }

  async deleteApiKey(id: number): Promise<void> {
    await db.delete(apiKeys).where(eq(apiKeys.id, id));
  }

  // ============================================
  // Dashboard Metrics
  // ============================================

  async getDashboardMetrics(): Promise<{
    totalClienti: number;
    appuntamentiOggi: number;
    opportunityAperte: number;
    fatturato30Giorni: number;
  }> {
    // Total clients
    const [clientiCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(clienti);

    // Appointments today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [appuntamentiCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(appuntamenti)
      .where(
        and(
          gte(appuntamenti.dataOra, today),
          lte(appuntamenti.dataOra, tomorrow)
        )
      );

    // Open opportunities
    const [opportunityCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(opportunityLead)
      .where(eq(opportunityLead.stato, "aperta"));

    // Revenue last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [fatturatoResult] = await db
      .select({ total: sql<string>`COALESCE(SUM(totale), 0)::text` })
      .from(acquisti)
      .where(gte(acquisti.data, thirtyDaysAgo));

    return {
      totalClienti: clientiCount?.count || 0,
      appuntamentiOggi: appuntamentiCount?.count || 0,
      opportunityAperte: opportunityCount?.count || 0,
      fatturato30Giorni: parseFloat(fatturatoResult?.total || "0"),
    };
  }

  async getDatabaseStats(): Promise<{
    sizeMB: number;
    totalRecords: number;
    tableBreakdown: { table: string; records: number }[];
  }> {
    // Get database size in MB
    const [sizeResult] = await db.execute<{ size_mb: number }>(
      sql`SELECT pg_database_size(current_database()) / 1024.0 / 1024.0 as size_mb`
    );
    const sizeMB = parseFloat(sizeResult.rows[0].size_mb.toString());

    // Get record counts for each table
    const counts = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(users).then(r => ({ table: 'users', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(sessions).then(r => ({ table: 'sessions', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(operatori).then(r => ({ table: 'operatori', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(contatti).then(r => ({ table: 'contatti', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(clienti).then(r => ({ table: 'clienti', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(trattamenti).then(r => ({ table: 'trattamenti', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(prodotti).then(r => ({ table: 'prodotti', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(promozioni).then(r => ({ table: 'promozioni', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(appuntamenti).then(r => ({ table: 'appuntamenti', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(acquisti).then(r => ({ table: 'acquisti', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(opportunityLead).then(r => ({ table: 'opportunityLead', records: r[0].count })),
      db.select({ count: sql<number>`count(*)::int` }).from(opportunityCustomer).then(r => ({ table: 'opportunityCustomer', records: r[0].count })),
    ]);

    const totalRecords = counts.reduce((sum, item) => sum + item.records, 0);

    return {
      sizeMB: Math.round(sizeMB * 100) / 100, // Round to 2 decimal places
      totalRecords,
      tableBreakdown: counts.filter(c => c.records > 0), // Only show tables with data
    };
  }
}


export const storage = new DatabaseStorage();
