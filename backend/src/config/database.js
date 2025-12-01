const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: process.env.DATABASE_PORT || 5432,
  database: process.env.DATABASE_NAME || 'cargo_delivery',
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  max: 20, // Maksimum bağlantı sayısı
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Bağlantı Testi
pool.on('connect', () => {
  console.log('✅ PostgreSQL bağlantısı başarılı');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL bağlantı hatası:', err.message);
});

// Query Helper
const query = async (text, params) => {
  const start = Date.now();
  let client;
  try {
    client = await pool.connect(); // Bağlantı al
    const res = await client.query(text, params); // Sorguyu çalıştır
    const duration = Date.now() - start;
    // Sadece bu özet log kalsın:
    console.log('Executed query', { text: text.substring(0, 100) + (text.length > 100 ? '...' : ''), duration: `${duration}ms`, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', { 
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''), 
        params, 
        errorMessage: error.message 
    }); // Hata logu daha bilgilendirici olsun
    throw error;
  } finally {
    if (client) {
      client.release(); // Bağlantıyı havuza geri bırak
    }
  }
};

// Transaction Helper
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  query,
  transaction
};