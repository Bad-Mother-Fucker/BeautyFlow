import { db } from '../db';
import * as schema from '../../shared/schema';
import { sql, lt, and, eq, inArray } from 'drizzle-orm';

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
      console.log('⚠️  NUCLEAR OPTION: Deleting ALL data (keeping users/sessions)...\n');
      
      // Delete in correct order to respect foreign key constraints
      await db.delete(schema.acquistiPromozioni);
      await db.delete(schema.purchaseItems);
      await db.delete(schema.acquisti);
      console.log('  ✓ Purchases cleared');
      
      await db.delete(schema.appuntamentiTrattamenti);
      await db.delete(schema.appuntamenti);
      console.log('  ✓ Appointments cleared');
      
      await db.delete(schema.opportunityCustomer);
      await db.delete(schema.opportunityLead);
      console.log('  ✓ Opportunities cleared');
      
      await db.delete(schema.clientiTag);
      await db.delete(schema.clientiPromozioni);
      await db.delete(schema.clienti);
      await db.delete(schema.contatti);
      console.log('  ✓ Clients and contacts cleared');
      
      await db.delete(schema.trattamentiProdotti);
      await db.delete(schema.trattamenti);
      console.log('  ✓ Treatments cleared');
      
      await db.delete(schema.promozioni);
      console.log('  ✓ Promotions cleared');
      
      await db.delete(schema.ordiniProdottiItem);
      await db.delete(schema.ordiniProdotti);
      await db.delete(schema.prodotti);
      console.log('  ✓ Products and orders cleared');
      
      await db.delete(schema.spese);
      await db.delete(schema.reportMensile);
      await db.delete(schema.reportGiornaliero);
      console.log('  ✓ Reports and expenses cleared');
      
      await db.delete(schema.tag);
      await db.delete(schema.apiKeys);
      console.log('  ✓ Tags and API keys cleared');
      
      console.log('\n✅ All transactional data deleted successfully!');
      console.log('✓ Users and sessions preserved for authentication\n');
      
      // Run ANALYZE instead of VACUUM FULL (doesn't require superuser)
      console.log('🔧 Running ANALYZE to update statistics...');
      await db.execute(sql`ANALYZE`);
      console.log('✅ Database statistics updated');
      console.log('💡 Note: Space reclamation happens automatically via autovacuum\n');
    } else {
      console.log('🔍 Selective cleanup: Removing old test data');
      console.log('Strategy: Keep recent records, remove old stale data\n');
      
      let totalDeleted = 0;
      
      // Clean old appointments (>90 days) and their dependencies
      try {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        
        // First, find old appointments
        const oldAppointments = await db
          .select({ id: schema.appuntamenti.id })
          .from(schema.appuntamenti)
          .where(lt(schema.appuntamenti.dataOra, ninetyDaysAgo));
        
        if (oldAppointments.length > 0) {
          const oldAppIds = oldAppointments.map(a => a.id);
          
          // Delete junction table entries first using Drizzle query builder
          const deletedJunctions = await db
            .delete(schema.appuntamentiTrattamenti)
            .where(inArray(schema.appuntamentiTrattamenti.appuntamentoId, oldAppIds));
          
          // Then delete the appointments
          const deletedApps = await db
            .delete(schema.appuntamenti)
            .where(lt(schema.appuntamenti.dataOra, ninetyDaysAgo))
            .returning({ id: schema.appuntamenti.id });
          
          console.log(`  ✓ Deleted ${deletedApps.length} old appointments and their dependencies (>90 days)`);
          totalDeleted += deletedApps.length;
        } else {
          console.log(`  ✓ No old appointments to delete (>90 days)`);
        }
      } catch (error) {
        console.error(`  ✗ Failed to delete old appointments:`, error);
      }
      
      // Clean old closed opportunity leads (>180 days)
      try {
        const oneEightyDaysAgo = new Date();
        oneEightyDaysAgo.setDate(oneEightyDaysAgo.getDate() - 180);
        
        const oldLeads = await db
          .delete(schema.opportunityLead)
          .where(
            and(
              lt(schema.opportunityLead.createdAt, oneEightyDaysAgo),
              eq(schema.opportunityLead.stato, "chiusa_persa")
            )
          )
          .returning({ id: schema.opportunityLead.id });
        
        console.log(`  ✓ Deleted ${oldLeads.length} old closed leads (>180 days)`);
        totalDeleted += oldLeads.length;
      } catch (error) {
        console.error(`  ✗ Failed to delete old leads:`, error);
      }
      
      // Clean old daily reports (>365 days)
      try {
        const oneYearAgo = new Date();
        oneYearAgo.setDate(oneYearAgo.getDate() - 365);
        
        const oldReports = await db
          .delete(schema.reportGiornaliero)
          .where(lt(schema.reportGiornaliero.data, oneYearAgo.toISOString().split('T')[0]))
          .returning({ id: schema.reportGiornaliero.id });
        
        console.log(`  ✓ Deleted ${oldReports.length} old daily reports (>365 days)`);
        totalDeleted += oldReports.length;
      } catch (error) {
        console.error(`  ✗ Failed to delete old reports:`, error);
      }
      
      // Clean expired sessions
      try {
        const expiredSessions = await db.execute(
          sql`DELETE FROM sessions WHERE expire < NOW()`
        );
        const sessionCount = (expiredSessions as any).rowCount || 0;
        console.log(`  ✓ Deleted ${sessionCount} expired sessions`);
        totalDeleted += sessionCount;
      } catch (error) {
        console.error(`  ✗ Failed to delete expired sessions:`, error);
      }
      
      console.log(`\n✅ Selective cleanup complete: ${totalDeleted} records removed`);
      
      if (totalDeleted === 0) {
        console.log('💡 No old data found. Database is clean!');
      }
      
      // Run ANALYZE to update statistics
      console.log('\n🔧 Running ANALYZE to update statistics...');
      try {
        await db.execute(sql`ANALYZE`);
        console.log('✅ Database statistics updated\n');
      } catch (error) {
        console.error('⚠️  ANALYZE failed:', error);
      }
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
