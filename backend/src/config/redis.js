const redis = require('redis');

const client = redis.createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

client.on('connect', () => {
  console.log('✅ Redis bağlantısı başarılı');
});

client.on('error', (err) => {
  console.error('❌ Redis bağlantı hatası:', err.message);
});

// Redis'i başlat
const connectRedis = async () => {
  try {
    await client.connect();
  } catch (error) {
    console.error('Redis bağlantı hatası:', error);
  }
};

// Cache Helper Functions
const cache = {
  // Veri kaydet (TTL saniye cinsinden)
  set: async (key, value, ttl = 3600) => {
    try {
      const data = JSON.stringify(value);
      await client.set(key, data, { EX: ttl });
      return true;
    } catch (error) {
      console.error('Redis SET error:', error);
      return false;
    }
  },

  // Veri getir
  get: async (key) => {
    try {
      const data = await client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  },

  // Veri sil
  del: async (key) => {
    try {
      await client.del(key);
      return true;
    } catch (error) {
      console.error('Redis DEL error:', error);
      return false;
    }
  },

  // Pattern ile arama
  keys: async (pattern) => {
    try {
      return await client.keys(pattern);
    } catch (error) {
      console.error('Redis KEYS error:', error);
      return [];
    }
  },

  // TTL kontrol
  ttl: async (key) => {
    try {
      return await client.ttl(key);
    } catch (error) {
      console.error('Redis TTL error:', error);
      return -1;
    }
  }
};

module.exports = {
  client,
  connectRedis,
  cache
};