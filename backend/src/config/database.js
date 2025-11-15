import postgres from 'postgres';
import dotenv from 'dotenv';

dotenv.config();

// Configuração da conexão com PostgreSQL usando postgres.js
const sql = postgres({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'evoluir_invest',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 10, // Número máximo de conexões no pool
  idle_timeout: 20,
  connect_timeout: 10,
});

// Teste de conexão
async function testConnection() {
  try {
    const result = await sql`SELECT NOW() as now`;
    console.log('✅ Conexão com PostgreSQL estabelecida:', result[0].now);
  } catch (error) {
    console.error('❌ Erro ao conectar com PostgreSQL:', error.message);
    process.exit(1);
  }
}

export { sql, testConnection };
