import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { Application } from '../src/entities/application.entity';
import { Campaign } from '../src/entities/campaign.entity';
import { FormTemplate } from '../src/entities/form-template.entity';
import { Session } from '../src/entities/session.entity';
import { User, UserRole } from '../src/entities/user.entity';

// En Docker las variables de entorno las inyecta docker-compose directamente.
// En local (ts-node) se pueden cargar con un .env antes de ejecutar el script.

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'campaign_user',
  password: process.env.DB_PASSWORD || 'campaign_password',
  database: process.env.DB_NAME || 'campaign_db',
  schema: process.env.DB_SCHEMA || 'public',
  entities: [User, Application, Campaign, FormTemplate, Session],
  synchronize: false,
});

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('📦 Iniciando seed de base de datos...');

    const userRepository = AppDataSource.getRepository(User);

    // Verificar si ya existe un admin
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@campaign.com' },
    });

    if (existingAdmin) {
      console.log('✅ Usuario admin ya existe, saltando seed...');
      await AppDataSource.destroy();
      return;
    }

    // Crear usuario admin
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const now = Date.now().toString();

    await userRepository.save({
      email: 'admin@campaign.com',
      passwordHash: hashedPassword,
      firstName: 'Admin',
      lastName: 'Sistema',
      phone: '+000000000',
      phoneCountryCode: '+1',
      address: 'N/A',
      addressCountry: 'US',
      documentType: 'ID',
      documentNumber: 'ADMIN001',
      birthCountry: 'US',
      role: UserRole.ADMIN,
      termsAcceptedAt: now,
      passwordCreatedAt: now,
      createdAt: now,
    });

    console.log('✅ Usuario admin creado exitosamente!');
    console.log('');
    console.log('📧 Email: admin@campaign.com');
    console.log('🔑 Password: Admin123!');
    console.log('');
    console.log(
      '⚠️  IMPORTANTE: Cambia esta contraseña después del primer login!',
    );

    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  }
}

void seed();
