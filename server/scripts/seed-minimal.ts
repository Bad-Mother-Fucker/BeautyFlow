import { storage } from '../storage';

async function seedMinimalData() {
  console.log('🌱 Starting minimal seed...');
  
  try {
    // Insert 1 test operator
    console.log('Creating operator...');
    const operatore = await storage.createOperatore({
      nome: 'Anna',
      cognome: 'Bianchi',
      ruolo: 'operatrice',
    });
    console.log('✅ Operator created:', operatore.id);

    // Insert 1 test contact (required for client)
    console.log('Creating contact...');
    const contatto = await storage.createContatto({
      nome: 'Maria',
      cognome: 'Rossi',
      email: 'maria.rossi@email.it',
      telefono: '+39 340 9876543',
      note: 'Contatto test',
    });
    console.log('✅ Contact created:', contatto.id);

    // Insert 1 test client
    console.log('Creating client...');
    const cliente = await storage.createCliente({
      contattoId: contatto.id,
      fototipo: 3,
    });
    console.log('✅ Client created:', cliente.id);

    // Insert 1 test treatment session
    console.log('Creating treatment session...');
    const trattamento = await storage.createTrattamento({
      categoria: 'Proskin',
      tipo: 'Laser',
      step: 1,
      operatoreId: operatore.id,
      joule: 100,
      impulsi: 500,
      prezzo: '150.00',
      stato: 'ok',
    });
    console.log('✅ Treatment session created:', trattamento.id);

    console.log('🎉 Minimal seed completed!');
    console.log(`   - 1 Operator: ${operatore.nome} ${operatore.cognome}`);
    console.log(`   - 1 Contact: ${contatto.nome} ${contatto.cognome}`);
    console.log(`   - 1 Client linked to contact (fototipo: ${cliente.fototipo})`);
    console.log(`   - 1 Treatment session (${trattamento.categoria} - ${trattamento.tipo})`);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

seedMinimalData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
