// API Routes - Complete REST API for beauty center management
// Following Replit Auth blueprint and implementing all CRUD operations
import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertContattoSchema,
  insertOpportunityLeadSchema,
  insertOpportunityCustomerSchema,
  insertOperatoreSchema,
  insertClienteSchema,
  insertTrattamentoSchema,
  insertAppuntamentoTrattamentoSchema,
  insertProdottoSchema,
  insertPromozioneSchema,
  insertTagSchema,
  insertAppuntamentoSchema,
  insertAcquistoSchema,
  insertSpesaSchema,
  insertReportGiornalieroSchema,
  insertReportMensileSchema,
  insertOrdineProdottiSchema,
} from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

// API Key middleware for public endpoints
const verifyApiKey: RequestHandler = async (req, res, next) => {
  const apiKey = req.headers["x-api-key"] as string;

  if (!apiKey) {
    return res.status(401).json({ message: "API key required" });
  }

  try {
    const keyRecord = await storage.getApiKeyByKey(apiKey);

    if (!keyRecord || !keyRecord.attiva) {
      return res.status(401).json({ message: "Invalid or inactive API key" });
    }

    // Update last used timestamp
    await storage.updateApiKeyLastUsed(keyRecord.id);

    next();
  } catch (error) {
    console.error("API key verification error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup auth middleware
  await setupAuth(app);

  // ============================================
  // Auth Routes (following Replit Auth blueprint)
  // ============================================

  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ============================================
  // Dashboard Routes
  // ============================================

  app.get("/api/dashboard/metrics", isAuthenticated, async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json({
        ...metrics,
        variazioneClienti: 12, // TODO: Calculate from historical data
        variazioneAppuntamenti: 8,
        variazioneOpportunity: 15,
        variazioneFatturato: 22,
      });
    } catch (error) {
      console.error("Error fetching dashboard metrics:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  // Database monitoring endpoint - shows storage usage
  app.get("/api/admin/db-stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDatabaseStats();
      res.json({
        ...stats,
        maxSize: '10 GiB',
        warningThreshold: '7 GiB',
        message: stats.sizeMB > 7000 
          ? 'Warning: Approaching database size limit. Consider cleaning old data.'
          : 'Database size is healthy.',
      });
    } catch (error) {
      console.error("Error fetching database stats:", error);
      res.status(500).json({ message: "Failed to fetch database stats" });
    }
  });

  // ============================================
  // Opportunity Lead Routes
  // ============================================

  app.get("/api/opportunity-lead", isAuthenticated, async (req, res) => {
    try {
      const opportunities = await storage.getOpportunityLeads();
      res.json(opportunities);
    } catch (error) {
      console.error("Error fetching opportunity leads:", error);
      res.status(500).json({ message: "Failed to fetch opportunity leads" });
    }
  });

  app.post("/api/opportunity-lead", isAuthenticated, async (req, res) => {
    try {
      // Extended schema for creating opportunity with contact data
      const schema = insertOpportunityLeadSchema.extend({
        nomeContatto: z.string().optional(),
        cognomeContatto: z.string().optional(),
        emailContatto: z.string().optional(),
        telefonoContatto: z.string().optional(),
        campagnaContatto: z.string().optional(),
      });

      const validatedData = schema.parse(req.body);

      // Extract contact data if provided
      const contattoData = validatedData.nomeContatto
        ? {
            nome: validatedData.nomeContatto,
            cognome: validatedData.cognomeContatto || "",
            email: validatedData.emailContatto,
            telefono: validatedData.telefonoContatto,
            campagna: validatedData.campagnaContatto,
          }
        : undefined;

      const opportunity = await storage.createOpportunityLead({
        ...validatedData,
        contattoData,
      });

      res.status(201).json(opportunity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating opportunity lead:", error);
      res.status(500).json({ message: "Failed to create opportunity lead" });
    }
  });

  app.put("/api/opportunity-lead/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertOpportunityLeadSchema.partial().parse(req.body);
      const opportunity = await storage.updateOpportunityLead(id, validatedData);
      res.json(opportunity);
    } catch (error) {
      console.error("Error updating opportunity lead:", error);
      res.status(500).json({ message: "Failed to update opportunity lead" });
    }
  });

  app.delete("/api/opportunity-lead/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteOpportunityLead(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting opportunity lead:", error);
      res.status(500).json({ message: "Failed to delete opportunity lead" });
    }
  });

  // ============================================
  // Operatori Routes
  // ============================================

  app.get("/api/operatori", isAuthenticated, async (req, res) => {
    try {
      const operatori = await storage.getOperatori();
      res.json(operatori);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch operatori" });
    }
  });

  // ============================================
  // Opportunity Customer Routes
  // ============================================

  app.get("/api/opportunity-customer", isAuthenticated, async (req, res) => {
    try {
      const opportunities = await storage.getOpportunityCustomers();
      res.json(opportunities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch opportunity customers" });
    }
  });

  app.post("/api/opportunity-customer", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertOpportunityCustomerSchema.parse(req.body);
      const opportunity = await storage.createOpportunityCustomer(validatedData);
      res.status(201).json(opportunity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create opportunity customer" });
    }
  });

  app.put("/api/opportunity-customer/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertOpportunityCustomerSchema.partial().parse(req.body);
      const opportunity = await storage.updateOpportunityCustomer(id, validatedData);
      res.json(opportunity);
    } catch (error) {
      res.status(500).json({ message: "Failed to update opportunity customer" });
    }
  });

  app.delete("/api/opportunity-customer/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteOpportunityCustomer(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete opportunity customer" });
    }
  });

  // ============================================
  // Operatori Routes
  // ============================================

  app.post("/api/operatori", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertOperatoreSchema.parse(req.body);
      const operatore = await storage.createOperatore(validatedData);
      res.status(201).json(operatore);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create operatore" });
    }
  });

  // ============================================
  // Clienti Routes
  // ============================================

  app.get("/api/clienti", isAuthenticated, async (req, res) => {
    try {
      const clienti = await storage.getClienti();
      res.json(clienti);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clienti" });
    }
  });

  app.post("/api/clienti", isAuthenticated, async (req, res) => {
    try {
      const schema = insertClienteSchema.extend({
        nome: z.string().optional(),
        cognome: z.string().optional(),
        email: z.string().optional(),
        telefono: z.string().optional(),
        noteContatto: z.string().optional(),
        campagna: z.string().optional(),
      }).partial({ contattoId: true });
      const validatedData = schema.parse(req.body);
      const cliente = await storage.createCliente(validatedData);
      res.status(201).json(cliente);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating cliente:", error);
      res.status(500).json({ message: "Failed to create cliente" });
    }
  });

  app.put("/api/clienti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const schema = insertClienteSchema.extend({
        nome: z.string().optional(),
        cognome: z.string().optional(),
        email: z.string().optional(),
        telefono: z.string().optional(),
        noteContatto: z.string().optional(),
        campagna: z.string().optional(),
      }).partial();
      const validatedData = schema.parse(req.body);
      const cliente = await storage.updateCliente(id, validatedData);
      res.json(cliente);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating cliente:", error);
      res.status(500).json({ message: "Failed to update cliente" });
    }
  });

  app.delete("/api/clienti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteCliente(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting cliente:", error);
      res.status(500).json({ message: "Failed to delete cliente" });
    }
  });

  app.get("/api/clienti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const cliente = await storage.getCliente(id);
      if (!cliente) {
        return res.status(404).json({ message: "Cliente not found" });
      }
      res.json(cliente);
    } catch (error) {
      console.error("Error fetching cliente:", error);
      res.status(500).json({ message: "Failed to fetch cliente" });
    }
  });

  app.get("/api/clienti/:id/details", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const details = await storage.getClienteDetails(id);
      if (!details) {
        return res.status(404).json({ message: "Cliente not found" });
      }
      res.json(details);
    } catch (error) {
      console.error("Error fetching cliente details:", error);
      res.status(500).json({ message: "Failed to fetch cliente details" });
    }
  });

  // ============================================
  // Appuntamenti Routes
  // ============================================

  app.get("/api/appuntamenti", isAuthenticated, async (req, res) => {
    try {
      const date = req.query.date ? new Date(req.query.date as string) : undefined;
      const appuntamenti = await storage.getAppuntamenti(date);
      res.json(appuntamenti);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appuntamenti" });
    }
  });

  app.post("/api/appuntamenti", isAuthenticated, async (req, res) => {
    try {
      const body = req.body;
      if (body.dataOra && typeof body.dataOra === 'string') {
        body.dataOra = new Date(body.dataOra);
      }
      const validatedData = insertAppuntamentoSchema.parse(body);
      const appuntamento = await storage.createAppuntamento(validatedData);
      res.status(201).json(appuntamento);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create appuntamento" });
    }
  });

  app.put("/api/appuntamenti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertAppuntamentoSchema.partial().parse(req.body);
      const appuntamento = await storage.updateAppuntamento(id, validatedData);
      res.json(appuntamento);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update appuntamento" });
    }
  });

  app.get("/api/appuntamenti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const appuntamento = await storage.getAppuntamento(id);
      if (!appuntamento) {
        return res.status(404).json({ message: "Appuntamento not found" });
      }
      res.json(appuntamento);
    } catch (error) {
      console.error("Error fetching appuntamento:", error);
      res.status(500).json({ message: "Failed to fetch appuntamento" });
    }
  });

  app.delete("/api/appuntamenti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAppuntamento(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete appuntamento" });
    }
  });

  app.patch("/api/appuntamenti/:id/stato", isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const { stato } = req.body;
      
      if (!['aperto', 'chiuso', 'rinviato', 'annullato'].includes(stato)) {
        return res.status(400).json({ message: "Invalid stato value" });
      }
      
      // Permission check: operatrice can only change stato if appointment is 'aperto'
      const currentAppuntamento = await storage.getAppuntamento(id);
      if (!currentAppuntamento) {
        return res.status(404).json({ message: "Appuntamento not found" });
      }
      
      // Get user role from database (not from req.user which contains OIDC claims)
      const userId = req.user.claims.sub;
      const currentUser = await storage.getUser(userId);
      
      if (currentUser?.role === 'operatrice' && currentAppuntamento.stato !== 'aperto') {
        return res.status(403).json({ 
          message: "Le operatrici possono cambiare lo stato solo se l'appuntamento è aperto" 
        });
      }
      
      const appuntamento = await storage.updateAppuntamentoStato(id, stato);
      res.json(appuntamento);
    } catch (error) {
      console.error("Error updating appuntamento stato:", error);
      res.status(500).json({ message: "Failed to update appuntamento stato" });
    }
  });

  app.post("/api/appuntamenti/:id/chiudi", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { operatoreId } = req.body;
      
      if (!operatoreId) {
        return res.status(400).json({ message: "operatoreId is required" });
      }
      
      const appuntamento = await storage.chiudiAppuntamento(id, parseInt(operatoreId));
      res.json(appuntamento);
    } catch (error) {
      console.error("Error closing appuntamento:", error);
      res.status(500).json({ message: "Failed to close appuntamento" });
    }
  });

  app.post("/api/appuntamenti/:id/rinvia", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { nuovaData, nuovaOra } = req.body;
      
      if (!nuovaData || !nuovaOra) {
        return res.status(400).json({ message: "nuovaData and nuovaOra are required" });
      }
      
      // Combine date and time into a Date object (local time, no UTC conversion)
      const nuovaDataOra = new Date(`${nuovaData}T${nuovaOra}:00`);
      
      const appuntamento = await storage.rinviaAppuntamento(id, nuovaDataOra);
      res.json(appuntamento);
    } catch (error) {
      console.error("Error postponing appuntamento:", error);
      res.status(500).json({ message: "Failed to postpone appuntamento" });
    }
  });

  app.get("/api/appuntamenti/:id/details", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const details = await storage.getAppuntamentoDetails(id);
      if (!details) {
        return res.status(404).json({ message: "Appuntamento not found" });
      }
      res.json(details);
    } catch (error) {
      console.error("Error fetching appuntamento details:", error);
      res.status(500).json({ message: "Failed to fetch appuntamento details" });
    }
  });

  // ============================================
  // AppuntamentiTrattamenti (Treatment Instances) Routes
  // ============================================

  app.post("/api/appuntamenti-trattamenti", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAppuntamentoTrattamentoSchema.parse(req.body);
      const istanza = await storage.createAppuntamentoTrattamento(validatedData);
      res.status(201).json(istanza);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating treatment instance:", error);
      res.status(500).json({ message: "Failed to create treatment instance" });
    }
  });

  app.get("/api/appuntamenti/:appuntamentoId/trattamenti", isAuthenticated, async (req, res) => {
    try {
      const appuntamentoId = parseInt(req.params.appuntamentoId);
      const istanze = await storage.getAppuntamentiTrattamenti(appuntamentoId);
      res.json(istanze);
    } catch (error) {
      console.error("Error fetching treatment instances:", error);
      res.status(500).json({ message: "Failed to fetch treatment instances" });
    }
  });

  app.put("/api/appuntamenti-trattamenti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertAppuntamentoTrattamentoSchema.partial().parse(req.body);
      const istanza = await storage.updateAppuntamentoTrattamento(id, validatedData);
      res.json(istanza);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating treatment instance:", error);
      res.status(500).json({ message: "Failed to update treatment instance" });
    }
  });

  app.delete("/api/appuntamenti-trattamenti/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAppuntamentoTrattamento(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting treatment instance:", error);
      res.status(500).json({ message: "Failed to delete treatment instance" });
    }
  });

  // ============================================
  // Trattamenti Routes
  // ============================================

  app.get("/api/trattamenti", isAuthenticated, async (req, res) => {
    try {
      const trattamenti = await storage.getTrattamenti();
      res.json(trattamenti);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trattamenti" });
    }
  });

  app.post("/api/trattamenti", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertTrattamentoSchema.parse(req.body);
      const trattamento = await storage.createTrattamento(validatedData);
      res.status(201).json(trattamento);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create trattamento" });
    }
  });

  // ============================================
  // Prodotti Routes
  // ============================================

  app.get("/api/prodotti", isAuthenticated, async (req, res) => {
    try {
      const prodotti = await storage.getProdotti();
      res.json(prodotti);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prodotti" });
    }
  });

  app.post("/api/prodotti", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertProdottoSchema.parse(req.body);
      const prodotto = await storage.createProdotto(validatedData);
      res.status(201).json(prodotto);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create prodotto" });
    }
  });

  // ============================================
  // Promozioni Routes
  // ============================================

  app.get("/api/promozioni", isAuthenticated, async (req, res) => {
    try {
      const promozioni = await storage.getPromozioni();
      res.json(promozioni);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch promozioni" });
    }
  });

  app.post("/api/promozioni", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertPromozioneSchema.parse(req.body);
      const promozione = await storage.createPromozione(validatedData);
      res.status(201).json(promozione);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create promozione" });
    }
  });

  // ============================================
  // Tag Routes
  // ============================================

  app.get("/api/tag", isAuthenticated, async (req, res) => {
    try {
      const tags = await storage.getTags();
      res.json(tags);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tags" });
    }
  });

  app.post("/api/tag", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertTagSchema.parse(req.body);
      const tag = await storage.createTag(validatedData);
      res.status(201).json(tag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create tag" });
    }
  });

  // ============================================
  // Acquisti Routes
  // ============================================

  app.get("/api/acquisti", isAuthenticated, async (req, res) => {
    try {
      const acquisti = await storage.getAcquisti();
      res.json(acquisti);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch acquisti" });
    }
  });

  app.post("/api/acquisti", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAcquistoSchema.parse(req.body);
      const acquisto = await storage.createAcquisto(validatedData);
      res.status(201).json(acquisto);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create acquisto" });
    }
  });

  // ============================================
  // Report Routes
  // ============================================

  app.get("/api/report-giornaliero", isAuthenticated, async (req, res) => {
    try {
      const reports = await storage.getReportGiornalieri();
      res.json(reports);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch report giornaliero" });
    }
  });

  app.post("/api/report-giornaliero", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertReportGiornalieroSchema.parse(req.body);
      const report = await storage.createReportGiornaliero(validatedData);
      res.status(201).json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create report giornaliero" });
    }
  });

  app.get("/api/report-mensile", isAuthenticated, async (req, res) => {
    try {
      const reports = await storage.getReportMensili();
      res.json(reports);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch report mensile" });
    }
  });

  app.post("/api/report-mensile", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertReportMensileSchema.parse(req.body);
      const report = await storage.createReportMensile(validatedData);
      res.status(201).json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create report mensile" });
    }
  });

  // ============================================
  // Ordini Fornitori Routes
  // ============================================

  app.get("/api/ordini-fornitori", isAuthenticated, async (req, res) => {
    try {
      const ordini = await storage.getOrdiniProdotti();
      res.json(ordini);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ordini fornitori" });
    }
  });

  app.post("/api/ordini-fornitori", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertOrdineProdottiSchema.parse(req.body);
      const ordine = await storage.createOrdineProdotti(validatedData);
      res.status(201).json(ordine);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create ordine fornitori" });
    }
  });

  // ============================================
  // API Keys Routes
  // ============================================

  app.get("/api/api-keys", isAuthenticated, async (req, res) => {
    try {
      const keys = await storage.getApiKeys();
      // Don't expose the actual key values
      const sanitized = keys.map((k) => ({
        ...k,
        chiave: `${k.chiave.substring(0, 8)}...`,
      }));
      res.json(sanitized);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch API keys" });
    }
  });

  app.post("/api/api-keys", isAuthenticated, async (req, res) => {
    try {
      // Generate a secure API key
      const apiKey = `bms_${crypto.randomBytes(32).toString("hex")}`;

      const newKey = await storage.createApiKey({
        nome: req.body.nome || "API Key",
        chiave: apiKey,
        attiva: true,
      });

      res.status(201).json(newKey);
    } catch (error) {
      res.status(500).json({ message: "Failed to create API key" });
    }
  });

  app.delete("/api/api-keys/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteApiKey(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete API key" });
    }
  });

  // ============================================
  // PUBLIC API ROUTES (with API key auth)
  // For external integrations and marketing automation
  // ============================================

  // Create Lead from external source
  app.post("/api/public/leads", verifyApiKey, async (req, res) => {
    try {
      const schema = z.object({
        nome: z.string(),
        cognome: z.string(),
        email: z.string().email().optional(),
        telefono: z.string().optional(),
        campagna: z.string().optional(),
        proposta: z.string().optional(),
        note: z.string().optional(),
      });

      const validatedData = schema.parse(req.body);

      const opportunity = await storage.createOpportunityLead({
        stato: "aperta",
        data: new Date().toISOString().split("T")[0],
        contattoData: {
          nome: validatedData.nome,
          cognome: validatedData.cognome,
          email: validatedData.email,
          telefono: validatedData.telefono,
          campagna: validatedData.campagna,
        },
        proposta: validatedData.proposta,
        noteContatto: validatedData.note,
      });

      res.status(201).json({
        success: true,
        opportunityId: opportunity.id,
        message: "Lead created successfully",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Validation error", errors: error.errors });
      }
      console.error("Error creating lead via public API:", error);
      res.status(500).json({ success: false, message: "Failed to create lead" });
    }
  });

  // Create Contact from external source
  app.post("/api/public/contacts", verifyApiKey, async (req, res) => {
    try {
      const validatedData = insertContattoSchema.parse(req.body);
      const contatto = await storage.createContatto(validatedData);

      res.status(201).json({
        success: true,
        contactId: contatto.id,
        message: "Contact created successfully",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to create contact" });
    }
  });

  // Update Opportunity status from external source
  app.put("/api/public/opportunities/:id", verifyApiKey, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const schema = z.object({
        stato: z.enum(["aperta", "chiusa_win", "chiusa_loss"]).optional(),
        noteEsito: z.string().optional(),
      });

      const validatedData = schema.parse(req.body);
      const opportunity = await storage.updateOpportunityLead(id, validatedData);

      res.json({
        success: true,
        opportunity,
        message: "Opportunity updated successfully",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to update opportunity" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
