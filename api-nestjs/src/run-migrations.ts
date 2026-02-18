import { DataSource } from 'typeorm';
import { dataSourceOptions } from './data-source';

async function runMigrations() {
  const ds = new DataSource({
    ...dataSourceOptions,
    // nest build compila src/ → dist/src/, las rutas deben reflejarlo
    entities: ['dist/src/entities/**/*.entity.js'],
    migrations: ['dist/src/migrations/**/*.js'],
  });

  try {
    await ds.initialize();
    console.log('✅ Conexión a base de datos establecida');

    const executed = await ds.runMigrations({ transaction: 'all' });

    if (executed.length === 0) {
      console.log('ℹ️  No hay migraciones pendientes');
    } else {
      console.log(`✅ ${executed.length} migración(es) ejecutada(s):`);
      executed.forEach((m) => console.log(`   - ${m.name}`));
    }

    await ds.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error ejecutando migraciones:', error);
    process.exit(1);
  }
}

void runMigrations();
