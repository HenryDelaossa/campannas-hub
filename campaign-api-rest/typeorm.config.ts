import { config } from 'dotenv';
import { DataSource } from 'typeorm';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'campaign_user',
  password: process.env.DB_PASSWORD || 'campaign_password',
  database: process.env.DB_NAME || 'campaign_db',
  schema: process.env.DB_SCHEMA || 'public',
  entities: ['src/entities/**/*.entity.ts'],
  migrations: ['src/migrations/**/*.ts'],
  synchronize: false,
  logging: false,
});
