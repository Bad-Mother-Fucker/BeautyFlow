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

    // Insert test treatment catalog entries
    console.log('Creating treatment catalog entries...');
    const trattamento1 = await storage.createTrattamento({
      nome: 'Proskin Pulizia Viso',
      descrizione: 'Trattamento di pulizia profonda del viso',
      tipo: 'pulizia_viso',
      versioni: { Basic: 25.00, Pro: 40.00 },
    });
    console.log('✅ Treatment 1 created:', trattamento1.id);

    const trattamento2 = await storage.createTrattamento({
      nome: 'Epilazione Laser',
      descrizione: 'Epilazione laser a diodi',
      tipo: 'epilazione',
      versioni: { Braccia: 48.00, Petto: 39.00, Gambe: 65.00 },
    });
    console.log('✅ Treatment 2 created:', trattamento2.id);

    console.log('🎉 Minimal seed completed!');
    console.log(`   - 1 Operator: ${operatore.nome} ${operatore.cognome}`);
    console.log(`   - 1 Contact: ${contatto.nome} ${contatto.cognome}`);
    console.log(`   - 1 Client linked to contact (fototipo: ${cliente.fototipo})`);
    console.log(`   - 2 Treatment catalog entries (${trattamento1.nome}, ${trattamento2.nome})`);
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
