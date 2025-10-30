import { db } from '../db';
import * as schema from '../../shared/schema';
import { sql } from 'drizzle-orm';

async function cleanupDatabase(options: { all?: boolean; daysOld?: number } = {}) {
  console.log('🧹 Starting database cleanup...\n');

  try {
    // Get current counts before cleanup
    const counts = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(schema.operatori),
      db.select({ count: sql<number>`count(*)` }).from(schema.contatti),
      db.select({ count: sql<number>`count(*)` }).from(schema.clienti),
      db.select({ count: sql<number>`count(*)` }).from(schema.trattamenti),
      db.select({ count: sql<number>`count(*)` }).from(schema.appuntamenti),
      db.select({ count: sql<number>`count(*)` }).from(schema.acquisti),
      db.select({ count: sql<number>`count(*)` }).from(schema.prodotti),
      db.select({ count: sql<number>`count(*)` }).from(schema.promozioni),
      db.select({ count: sql<number>`count(*)` }).from(schema.opportunityLead),
      db.select({ count: sql<number>`count(*)` }).from(schema.opportunityCustomer),
    ]);

    console.log('📊 Current record counts:');
    console.log(`   Operatori: ${counts[0][0].count}`);
    console.log(`   Contatti: ${counts[1][0].count}`);
    console.log(`   Clienti: ${counts[2][0].count}`);
    console.log(`   Trattamenti: ${counts[3][0].count}`);
    console.log(`   Appuntamenti: ${counts[4][0].count}`);
    console.log(`   Acquisti: ${counts[5][0].count}`);
    console.log(`   Prodotti: ${counts[6][0].count}`);
    console.log(`   Promozioni: ${counts[7][0].count}`);
    console.log(`   Opportunity Lead: ${counts[8][0].count}`);
    console.log(`   Opportunity Customer: ${counts[9][0].count}\n`);

    if (options.all) {
      console.log('⚠️  Deleting ALL data (keeping schema)...\n');
      
      // Delete in correct order to respect foreign key constraints
      await db.delete(schema.acquistiPromozioni);
      await db.delete(schema.purchaseItems);
      await db.delete(schema.acquisti);
      await db.delete(schema.appuntamentiTrattamenti);
      await db.delete(schema.appuntamenti);
      await db.delete(schema.opportunityCustomer);
      await db.delete(schema.opportunityLead);
      await db.delete(schema.clientiTag);
      await db.delete(schema.clientiPromozioni);
      await db.delete(schema.clienti);
      await db.delete(schema.contatti);
      await db.delete(schema.trattamentiProdotti);
      await db.delete(schema.trattamenti);
      await db.delete(schema.promozioni);
      await db.delete(schema.ordiniProdottiItem);
      await db.delete(schema.ordiniProdotti);
      await db.delete(schema.prodotti);
      await db.delete(schema.spese);
      await db.delete(schema.reportMensile);
      await db.delete(schema.reportGiornaliero);
      await db.delete(schema.tag);
      await db.delete(schema.apiKeys);
      // Keep users and sessions for auth
      
      console.log('✅ All data deleted successfully!\n');
      
      // Run VACUUM to reclaim space
      console.log('🗑️  Running VACUUM to reclaim disk space...');
      await db.execute(sql`VACUUM FULL`);
      console.log('✅ Database optimized!\n');
    } else if (options.daysOld) {
      console.log(`⚠️  Deleting data older than ${options.daysOld} days...\n`);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - options.daysOld);
      
      // This would require date filtering logic for each table
      console.log('⚠️  Age-based cleanup not fully implemented yet.');
      console.log('   Use --all flag to delete all data.\n');
    } else {
      console.log('ℹ️  No action taken. Use:');
      console.log('   npm run cleanup:db -- --all          (delete all data)');
      console.log('   npm run cleanup:db -- --days=30      (delete data >30 days old)\n');
    }

    console.log('🎉 Cleanup completed!');
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    throw error;
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const options: { all?: boolean; daysOld?: number } = {};

args.forEach(arg => {
  if (arg === '--all') {
    options.all = true;
  } else if (arg.startsWith('--days=')) {
    options.daysOld = parseInt(arg.split('=')[1]);
  }
});

cleanupDatabase(options)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
