// Beauty Center Management System - Complete Database Schema
// Following Replit Auth blueprint and ER document specifications

import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================
// SESSION & USER TABLES (Required for Replit Auth)
// ============================================

// Session storage table - MANDATORY for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - MANDATORY for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 50 }).default("operatrice"), // operatrice, gestore, amministratore
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// ============================================
// ENUMS
// ============================================

export const statoOpportunityEnum = pgEnum('stato_opportunity', ['aperta', 'chiusa_win', 'chiusa_loss']);
export const statoAppuntamentoEnum = pgEnum('stato_appuntamento', ['in_attesa', 'chiuso', 'rinviato', 'annullato']);
export const tipoPromozioneEnum = pgEnum('tipo_promozione', ['sconto_percentuale', 'pacchetto', 'valore_fisso']);
export const tipoProdottoEnum = pgEnum('tipo_prodotto', ['retail', 'cabina', 'altro']);
export const statoOrdineEnum = pgEnum('stato_ordine', ['in_corso', 'ricevuto', 'annullato']);
export const categoriaTagEnum = pgEnum('categoria_tag', ['cliente', 'prodotto', 'trattamento']);

// ============================================
// CORE ENTITIES
// ============================================

// Operatori (Staff members)
export const operatori = pgTable("operatori", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 100 }).notNull(),
  cognome: varchar("cognome", { length: 100 }).notNull(),
  ruolo: varchar("ruolo", { length: 50 }).notNull(), // operatrice, gestore, amministratore
  userId: varchar("user_id").references(() => users.id), // Link to auth user
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contatti (Contacts - base for leads)
export const contatti = pgTable("contatti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 100 }).notNull(),
  cognome: varchar("cognome", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }),
  telefono: varchar("telefono", { length: 50 }),
  note: text("note"),
  campagna: varchar("campagna", { length: 255 }), // Marketing campaign source
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Clienti (Customers - extends Contatti)
export const clienti = pgTable("clienti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  contattoId: integer("contatto_id").references(() => contatti.id).notNull(),
  keapId: integer("keap_id"), // External CRM ID
  fototipo: integer("fototipo"), // Phototype (1-6)
  recensioneInviata: boolean("recensione_inviata").default(false),
  paccoReferralRicevuto: boolean("pacco_referral_ricevuto").default(false),
  referralId: integer("referral_id").references(() => clienti.id), // Self-reference for referral program
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Trattamenti (Treatment Catalog - services offered by the center)
export const trattamenti = pgTable("trattamenti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 255 }).notNull(), // e.g., "Proskin", "Epilazione Laser"
  descrizione: text("descrizione"),
  tipo: varchar("tipo", { length: 100 }).notNull(), // e.g., "pulizia_viso", "epilazione", "laser"
  versioni: jsonb("versioni").notNull(), // {Basic: 25.00, Pro: 40.00} or {Braccia: 48.00, Petto: 39.00}
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Prodotti (Products)
export const prodotti = pgTable("prodotti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 255 }).notNull(),
  prezzo: decimal("prezzo", { precision: 10, scale: 2 }).notNull(),
  codiceInterno: varchar("codice_interno", { length: 100 }),
  tipo: tipoProdottoEnum("tipo").notNull(),
  giacenza: integer("giacenza").default(0), // Stock quantity
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Promozioni (Promotions)
export const promozioni = pgTable("promozioni", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 255 }).notNull(),
  descrizione: text("descrizione"),
  tipo: tipoPromozioneEnum("tipo").notNull(),
  scontoPercentuale: decimal("sconto_percentuale", { precision: 5, scale: 2 }),
  valoreFisso: decimal("valore_fisso", { precision: 10, scale: 2 }),
  dataInizio: date("data_inizio"),
  dataFine: date("data_fine"),
  attiva: boolean("attiva").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tag (for segmentation)
export const tag = pgTable("tag", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 100 }).notNull(),
  descrizione: text("descrizione"),
  colore: varchar("colore", { length: 50 }),
  categoria: categoriaTagEnum("categoria").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Opportunity Lead (Lead acquisition opportunities)
export const opportunityLead = pgTable("opportunity_lead", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  stato: statoOpportunityEnum("stato").notNull().default('aperta'),
  contattoId: integer("contatto_id").references(() => contatti.id).notNull(),
  operatoreId: integer("operatore_id").references(() => operatori.id),
  data: date("data").notNull(),
  noteContatto: text("note_contatto"),
  proposta: text("proposta"), // e.g., free trial, open day
  noteEsito: text("note_esito"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Opportunity Customer (Sales opportunities for existing customers)
export const opportunityCustomer = pgTable("opportunity_customer", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  stato: statoOpportunityEnum("stato").notNull().default('aperta'),
  clienteId: integer("cliente_id").references(() => clienti.id).notNull(),
  operatoreId: integer("operatore_id").references(() => operatori.id),
  appuntamentoId: integer("appuntamento_id"), // Will reference appuntamenti
  feedbackCliente: text("feedback_cliente"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Appuntamenti (Appointments)
export const appuntamenti = pgTable("appuntamenti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  clienteId: integer("cliente_id").references(() => clienti.id).notNull(),
  operatoreId: integer("operatore_id").references(() => operatori.id),
  cabina: integer("cabina"), // Cabin number (1-4)
  dataOra: timestamp("data_ora").notNull(),
  presenza: boolean("presenza").default(false),
  prepagato: boolean("prepagato").default(false),
  promozioneId: integer("promozione_id").references(() => promozioni.id),
  prezzoPromozione: decimal("prezzo_promozione", { precision: 10, scale: 2 }),
  prezzoPieno: decimal("prezzo_pieno", { precision: 10, scale: 2 }),
  dataRinvio: timestamp("data_rinvio"),
  incassoPrevisto: decimal("incasso_previsto", { precision: 10, scale: 2 }),
  opportunityId: integer("opportunity_id"), // Can reference opportunity_customer
  keapId: integer("keap_id"),
  stato: statoAppuntamentoEnum("stato").notNull().default('in_attesa'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Acquisti (Purchases)
export const acquisti = pgTable("acquisti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  clienteId: integer("cliente_id").references(() => clienti.id).notNull(),
  data: date("data").notNull(),
  importoContanti: decimal("importo_contanti", { precision: 10, scale: 2 }).default('0'),
  importoPOS: decimal("importo_pos", { precision: 10, scale: 2 }).default('0'),
  totale: decimal("totale", { precision: 10, scale: 2 }).notNull(),
  pagatoConGiftCard: boolean("pagato_con_gift_card").default(false),
  note: text("note"),
  opportunityId: integer("opportunity_id").references(() => opportunityCustomer.id),
  operatoreId: integer("operatore_id").references(() => operatori.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Purchase Items (line items for purchases)
export const purchaseItems = pgTable("purchase_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  acquistoId: integer("acquisto_id").references(() => acquisti.id).notNull(),
  prodottoId: integer("prodotto_id").references(() => prodotti.id),
  trattamentoId: integer("trattamento_id").references(() => trattamenti.id),
  quantita: integer("quantita").notNull(),
  prezzoUnitario: decimal("prezzo_unitario", { precision: 10, scale: 2 }).notNull(),
  totale: decimal("totale", { precision: 10, scale: 2 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Spese (Expenses)
export const spese = pgTable("spese", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  data: date("data").notNull(),
  tipoSpesa: varchar("tipo_spesa", { length: 255 }).notNull(),
  importoContanti: decimal("importo_contanti", { precision: 10, scale: 2 }).default('0'),
  importoPOS: decimal("importo_pos", { precision: 10, scale: 2 }).default('0'),
  totale: decimal("totale", { precision: 10, scale: 2 }).notNull(),
  note: text("note"),
  operatoreId: integer("operatore_id").references(() => operatori.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Report Giornaliero (Daily Report)
export const reportGiornaliero = pgTable("report_giornaliero", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  data: date("data").notNull().unique(),
  fondoCassa: decimal("fondo_cassa", { precision: 10, scale: 2 }),
  totaleScontrinato: decimal("totale_scontrinato", { precision: 10, scale: 2 }),
  totaleZoneTrattate: integer("totale_zone_trattate").default(0),
  incassoContanti: decimal("incasso_contanti", { precision: 10, scale: 2 }).default('0'),
  incassoPOS: decimal("incasso_pos", { precision: 10, scale: 2 }).default('0'),
  speseContanti: decimal("spese_contanti", { precision: 10, scale: 2 }).default('0'),
  spesePOS: decimal("spese_pos", { precision: 10, scale: 2 }).default('0'),
  presenze: integer("presenze").default(0),
  rinvii: integer("rinvii").default(0),
  annullamenti: integer("annullamenti").default(0),
  incassoPrevisto: decimal("incasso_previsto", { precision: 10, scale: 2 }).default('0'),
  incassoEffettivo: decimal("incasso_effettivo", { precision: 10, scale: 2 }).default('0'),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Report Mensile (Monthly Report)
export const reportMensile = pgTable("report_mensile", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  mese: varchar("mese", { length: 50 }).notNull(), // e.g., "Gennaio 2024"
  dataInizio: date("data_inizio").notNull(),
  obiettivoMensile: decimal("obiettivo_mensile", { precision: 10, scale: 2 }).notNull(),
  totaleRaggiunto: decimal("totale_raggiunto", { precision: 10, scale: 2 }).default('0'),
  premio: decimal("premio", { precision: 10, scale: 2 }),
  previsioneFatturato: decimal("previsione_fatturato", { precision: 10, scale: 2 }),
  presenzeTotali: integer("presenze_totali").default(0),
  referralRiscattati: integer("referral_riscattati").default(0),
  pacchiReferralConsegnati: integer("pacchi_referral_consegnati").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Ordini Prodotti (Product Orders from suppliers)
export const ordiniProdotti = pgTable("ordini_prodotti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  dataOrdine: date("data_ordine").notNull(),
  fornitore: varchar("fornitore", { length: 255 }).notNull(),
  statoOrdine: statoOrdineEnum("stato_ordine").notNull().default('in_corso'),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Ordini Prodotti Items (line items for orders)
export const ordiniProdottiItem = pgTable("ordini_prodotti_item", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  ordineId: integer("ordine_id").references(() => ordiniProdotti.id).notNull(),
  prodottoId: integer("prodotto_id").references(() => prodotti.id).notNull(),
  quantitaOrdinata: integer("quantita_ordinata").notNull(),
  prezzoUnitario: decimal("prezzo_unitario", { precision: 10, scale: 2 }).notNull(),
  totale: decimal("totale", { precision: 10, scale: 2 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

// API Keys (for external integrations - SaaS feature)
export const apiKeys = pgTable("api_keys", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar("nome", { length: 255 }).notNull(),
  chiave: varchar("chiave", { length: 255 }).notNull().unique(), // Hashed API key
  attiva: boolean("attiva").default(true),
  ultimoUso: timestamp("ultimo_uso"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// JUNCTION TABLES (Many-to-Many relationships)
// ============================================

// Clienti-Promozioni N:M
export const clientiPromozioni = pgTable("clienti_promozioni", {
  clienteId: integer("cliente_id").references(() => clienti.id).notNull(),
  promozioneId: integer("promozione_id").references(() => promozioni.id).notNull(),
  dataIscrizione: timestamp("data_iscrizione").defaultNow(),
}, (table) => ({
  pk: {
    name: "clienti_promozioni_pk",
    columns: [table.clienteId, table.promozioneId],
  },
}));

// Clienti-Tag N:M
export const clientiTag = pgTable("clienti_tag", {
  clienteId: integer("cliente_id").references(() => clienti.id).notNull(),
  tagId: integer("tag_id").references(() => tag.id).notNull(),
  dataAssegnazione: timestamp("data_assegnazione").defaultNow(),
}, (table) => ({
  pk: {
    name: "clienti_tag_pk",
    columns: [table.clienteId, table.tagId],
  },
}));

// Appuntamenti-Trattamenti (Treatment Instances - actual treatments performed)
export const appuntamentiTrattamenti = pgTable("appuntamenti_trattamenti", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  appuntamentoId: integer("appuntamento_id").references(() => appuntamenti.id).notNull(),
  trattamentoId: integer("trattamento_id").references(() => trattamenti.id).notNull(),
  
  // Instance-specific fields (filled by operatrice during appointment creation)
  zona: varchar("zona", { length: 255 }).notNull(), // Selected version/zone from trattamento.versioni
  step: integer("step").notNull(), // Treatment step/session number for this client
  operatoreId: integer("operatore_id").references(() => operatori.id).notNull(), // Operator performing treatment
  durata: integer("durata").notNull(), // Duration in minutes for this instance
  prezzo: decimal("prezzo", { precision: 10, scale: 2 }).notNull(), // Price (standard or manually entered)
  
  // Post-appointment fields (filled after appointment closure)
  joule: integer("joule"), // Energy level (required only for laser/IPL)
  impulsi: integer("impulsi"), // Number of pulses (required only for laser/IPL)
  
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Trattamenti-Prodotti N:M (products needed for services)
export const trattamentiProdotti = pgTable("trattamenti_prodotti", {
  trattamentoId: integer("trattamento_id").references(() => trattamenti.id).notNull(),
  prodottoId: integer("prodotto_id").references(() => prodotti.id).notNull(),
  quantitaNecessaria: integer("quantita_necessaria").default(1),
}, (table) => ({
  pk: {
    name: "trattamenti_prodotti_pk",
    columns: [table.trattamentoId, table.prodottoId],
  },
}));

// Acquisti-Promozioni N:M
export const acquistiPromozioni = pgTable("acquisti_promozioni", {
  acquistoId: integer("acquisto_id").references(() => acquisti.id).notNull(),
  promozioneId: integer("promozione_id").references(() => promozioni.id).notNull(),
}, (table) => ({
  pk: {
    name: "acquisti_promozioni_pk",
    columns: [table.acquistoId, table.promozioneId],
  },
}));

// Opportunity Customer - Proposed Items (multi-select fields from ER)
export const opportunityCustomerProposte = pgTable("opportunity_customer_proposte", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  opportunityId: integer("opportunity_id").references(() => opportunityCustomer.id).notNull(),
  tipoPropostatrattamento: varchar("tipo_proposta", { length: 50 }), // trattamento, promo_trattamento, prodotto, promo_prodotto
  itemId: integer("item_id"), // Can reference trattamenti, prodotti, or promozioni
  nome: varchar("nome", { length: 255 }),
});

// ============================================
// DRIZZLE RELATIONS (for ORM queries)
// ============================================

export const operatoriRelations = relations(operatori, ({ one, many }) => ({
  user: one(users, {
    fields: [operatori.userId],
    references: [users.id],
  }),
  opportunityLeads: many(opportunityLead),
  opportunityCustomers: many(opportunityCustomer),
  acquisti: many(acquisti),
  spese: many(spese),
}));

export const contattiRelations = relations(contatti, ({ many }) => ({
  clienti: many(clienti),
  opportunityLeads: many(opportunityLead),
}));

export const clientiRelations = relations(clienti, ({ one, many }) => ({
  contatto: one(contatti, {
    fields: [clienti.contattoId],
    references: [contatti.id],
  }),
  referral: one(clienti, {
    fields: [clienti.referralId],
    references: [clienti.id],
  }),
  referrees: many(clienti),
  appuntamenti: many(appuntamenti),
  acquisti: many(acquisti),
  opportunityCustomers: many(opportunityCustomer),
  promozioni: many(clientiPromozioni),
  tags: many(clientiTag),
}));

export const trattamentiRelations = relations(trattamenti, ({ many }) => ({
  istanze: many(appuntamentiTrattamenti),
  prodottiNecessari: many(trattamentiProdotti),
  purchaseItems: many(purchaseItems),
}));

export const appuntamentiTrattamentiRelations = relations(appuntamentiTrattamenti, ({ one }) => ({
  appuntamento: one(appuntamenti, {
    fields: [appuntamentiTrattamenti.appuntamentoId],
    references: [appuntamenti.id],
  }),
  trattamento: one(trattamenti, {
    fields: [appuntamentiTrattamenti.trattamentoId],
    references: [trattamenti.id],
  }),
  operatore: one(operatori, {
    fields: [appuntamentiTrattamenti.operatoreId],
    references: [operatori.id],
  }),
}));

export const prodottiRelations = relations(prodotti, ({ many }) => ({
  trattamenti: many(trattamentiProdotti),
  purchaseItems: many(purchaseItems),
  ordiniItems: many(ordiniProdottiItem),
}));

export const promozioniRelations = relations(promozioni, ({ many }) => ({
  clienti: many(clientiPromozioni),
  appuntamenti: many(appuntamenti),
  acquisti: many(acquistiPromozioni),
}));

export const tagRelations = relations(tag, ({ many }) => ({
  clienti: many(clientiTag),
}));

export const opportunityLeadRelations = relations(opportunityLead, ({ one }) => ({
  contatto: one(contatti, {
    fields: [opportunityLead.contattoId],
    references: [contatti.id],
  }),
  operatore: one(operatori, {
    fields: [opportunityLead.operatoreId],
    references: [operatori.id],
  }),
}));

export const opportunityCustomerRelations = relations(opportunityCustomer, ({ one, many }) => ({
  cliente: one(clienti, {
    fields: [opportunityCustomer.clienteId],
    references: [clienti.id],
  }),
  operatore: one(operatori, {
    fields: [opportunityCustomer.operatoreId],
    references: [operatori.id],
  }),
  appuntamento: one(appuntamenti, {
    fields: [opportunityCustomer.appuntamentoId],
    references: [appuntamenti.id],
  }),
  acquisti: many(acquisti),
  proposte: many(opportunityCustomerProposte),
}));

export const appuntamentiRelations = relations(appuntamenti, ({ one, many }) => ({
  cliente: one(clienti, {
    fields: [appuntamenti.clienteId],
    references: [clienti.id],
  }),
  operatore: one(operatori, {
    fields: [appuntamenti.operatoreId],
    references: [operatori.id],
  }),
  promozione: one(promozioni, {
    fields: [appuntamenti.promozioneId],
    references: [promozioni.id],
  }),
  istanzeTrattamenti: many(appuntamentiTrattamenti),
}));

export const acquistiRelations = relations(acquisti, ({ one, many }) => ({
  cliente: one(clienti, {
    fields: [acquisti.clienteId],
    references: [clienti.id],
  }),
  operatore: one(operatori, {
    fields: [acquisti.operatoreId],
    references: [operatori.id],
  }),
  opportunity: one(opportunityCustomer, {
    fields: [acquisti.opportunityId],
    references: [opportunityCustomer.id],
  }),
  items: many(purchaseItems),
  promozioni: many(acquistiPromozioni),
}));

export const purchaseItemsRelations = relations(purchaseItems, ({ one }) => ({
  acquisto: one(acquisti, {
    fields: [purchaseItems.acquistoId],
    references: [acquisti.id],
  }),
  prodotto: one(prodotti, {
    fields: [purchaseItems.prodottoId],
    references: [prodotti.id],
  }),
  trattamento: one(trattamenti, {
    fields: [purchaseItems.trattamentoId],
    references: [trattamenti.id],
  }),
}));

export const speseRelations = relations(spese, ({ one }) => ({
  operatore: one(operatori, {
    fields: [spese.operatoreId],
    references: [operatori.id],
  }),
}));

export const ordiniProdottiRelations = relations(ordiniProdotti, ({ many }) => ({
  items: many(ordiniProdottiItem),
}));

export const ordiniProdottiItemRelations = relations(ordiniProdottiItem, ({ one }) => ({
  ordine: one(ordiniProdotti, {
    fields: [ordiniProdottiItem.ordineId],
    references: [ordiniProdotti.id],
  }),
  prodotto: one(prodotti, {
    fields: [ordiniProdottiItem.prodottoId],
    references: [prodotti.id],
  }),
}));

// ============================================
// ZOD SCHEMAS FOR VALIDATION
// ============================================

export const insertOperatoreSchema = createInsertSchema(operatori, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertContattoSchema = createInsertSchema(contatti, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertClienteSchema = createInsertSchema(clienti, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTrattamentoSchema = z.object({
  nome: z.string().min(1, "Nome richiesto"),
  descrizione: z.string().nullable().optional(),
  tipo: z.string().min(1, "Tipo richiesto"),
  versioni: z.record(z.string(), z.number()),
});
export const insertProdottoSchema = createInsertSchema(prodotti, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPromozioneSchema = createInsertSchema(promozioni, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTagSchema = createInsertSchema(tag, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOpportunityLeadSchema = createInsertSchema(opportunityLead, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOpportunityCustomerSchema = createInsertSchema(opportunityCustomer, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAppuntamentoSchema = createInsertSchema(appuntamenti, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAppuntamentoTrattamentoSchema = z.object({
  appuntamentoId: z.number(),
  trattamentoId: z.number(),
  zona: z.string().min(1, "Seleziona una versione/zona"),
  step: z.number().min(1, "Inserisci lo step"),
  operatoreId: z.number().min(1, "Seleziona un'operatrice"),
  durata: z.number().min(1, "Inserisci la durata"),
  prezzo: z.string().min(1, "Inserisci il prezzo"),
  joule: z.number().nullable().optional(),
  impulsi: z.number().nullable().optional(),
});
export const insertAcquistoSchema = createInsertSchema(acquisti, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPurchaseItemSchema = createInsertSchema(purchaseItems, {}).omit({ id: true, createdAt: true });
export const insertSpesaSchema = createInsertSchema(spese, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertReportGiornalieroSchema = createInsertSchema(reportGiornaliero, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertReportMensileSchema = createInsertSchema(reportMensile, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrdineProdottiSchema = createInsertSchema(ordiniProdotti, {}).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrdineItemSchema = createInsertSchema(ordiniProdottiItem, {}).omit({ id: true, createdAt: true });
export const insertApiKeySchema = createInsertSchema(apiKeys, {}).omit({ id: true, createdAt: true, updatedAt: true });

// TypeScript types
export type Operatore = typeof operatori.$inferSelect;
export type InsertOperatore = z.infer<typeof insertOperatoreSchema>;
export type Contatto = typeof contatti.$inferSelect;
export type InsertContatto = z.infer<typeof insertContattoSchema>;
export type Cliente = typeof clienti.$inferSelect;
export type InsertCliente = z.infer<typeof insertClienteSchema>;
export type Trattamento = typeof trattamenti.$inferSelect;
export type InsertTrattamento = z.infer<typeof insertTrattamentoSchema>;
export type AppuntamentoTrattamento = typeof appuntamentiTrattamenti.$inferSelect;
export type InsertAppuntamentoTrattamento = z.infer<typeof insertAppuntamentoTrattamentoSchema>;
export type Prodotto = typeof prodotti.$inferSelect;
export type InsertProdotto = z.infer<typeof insertProdottoSchema>;
export type Promozione = typeof promozioni.$inferSelect;
export type InsertPromozione = z.infer<typeof insertPromozioneSchema>;
export type Tag = typeof tag.$inferSelect;
export type InsertTag = z.infer<typeof insertTagSchema>;
export type OpportunityLead = typeof opportunityLead.$inferSelect;
export type InsertOpportunityLead = z.infer<typeof insertOpportunityLeadSchema>;
export type OpportunityCustomer = typeof opportunityCustomer.$inferSelect;
export type InsertOpportunityCustomer = z.infer<typeof insertOpportunityCustomerSchema>;
export type Appuntamento = typeof appuntamenti.$inferSelect;
export type InsertAppuntamento = z.infer<typeof insertAppuntamentoSchema>;
export type Acquisto = typeof acquisti.$inferSelect;
export type InsertAcquisto = z.infer<typeof insertAcquistoSchema>;
export type PurchaseItem = typeof purchaseItems.$inferSelect;
export type InsertPurchaseItem = z.infer<typeof insertPurchaseItemSchema>;
export type Spesa = typeof spese.$inferSelect;
export type InsertSpesa = z.infer<typeof insertSpesaSchema>;
export type ReportGiornaliero = typeof reportGiornaliero.$inferSelect;
export type InsertReportGiornaliero = z.infer<typeof insertReportGiornalieroSchema>;
export type ReportMensile = typeof reportMensile.$inferSelect;
export type InsertReportMensile = z.infer<typeof insertReportMensileSchema>;
export type OrdineProdotti = typeof ordiniProdotti.$inferSelect;
export type InsertOrdineProdotti = z.infer<typeof insertOrdineProdottiSchema>;
export type OrdineItem = typeof ordiniProdottiItem.$inferSelect;
export type InsertOrdineItem = z.infer<typeof insertOrdineItemSchema>;
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;

// Extended types with relations for frontend use
export type ClienteWithDetails = Cliente & {
  contatto?: Contatto;
  appuntamenti?: Appuntamento[];
  acquisti?: Acquisto[];
  tags?: Tag[];
  promozioni?: Promozione[];
};

export type OpportunityLeadWithDetails = OpportunityLead & {
  contatto?: Contatto;
  operatore?: Operatore;
};

export type AppuntamentoWithDetails = Appuntamento & {
  cliente?: Cliente & { contatto?: Contatto };
  operatore?: Operatore;
  istanzeTrattamenti?: (AppuntamentoTrattamento & { 
    trattamento?: Trattamento;
    operatore?: Operatore;
  })[];
  promozione?: Promozione;
};

export type AcquistoWithDetails = Acquisto & {
  cliente?: Cliente & { contatto?: Contatto };
  items?: (PurchaseItem & { prodotto?: Prodotto; trattamento?: Trattamento })[];
  operatore?: Operatore;
  promozioni?: Promozione[];
};
