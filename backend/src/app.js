require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const socket = require('./socket');
const { connectRedis } = require('./config/redis');
const { pool } = require('./config/database');

const app = express();
const server = http.createServer(app);
const io = socket.init(server);

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 100, // 100 istek
  message: 'Çok fazla istek gönderdiniz, lütfen daha sonra tekrar deneyin.'
});
app.use('/api/', limiter);

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Ana Route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Kargo Dağıtım Sistemi API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api'
    }
  });
});

// Routes
const authRoutes = require('./routes/auth.routes');
const parcelRoutes = require('./routes/parcel.routes');
const courierRoutes = require('./routes/courier.routes');
const routeRoutes = require('./routes/route.routes');
const addressRoutes = require('./routes/address.routes');
const adminRoutes = require('./routes/admin.routes');

app.use('/api/auth', authRoutes);
app.use('/api/parcels', parcelRoutes);
app.use('/api/couriers', courierRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/admin', adminRoutes);

// WebSocket Events
io.on('connection', (socket) => {
  console.log('Yeni bağlantı:', socket.id);

  socket.on('track_parcel', (trackingCode) => {
    socket.join(`parcel_${trackingCode}`);
    console.log(`Kargo takip edilmeye başlandı: ${trackingCode}`);
  });

  socket.on('courier_location', (data) => {
    // Kurye konumunu broadcast et
    io.emit('location_update', data);
  });

  socket.on('disconnect', () => {
    console.log('Bağlantı kesildi:', socket.id);
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint bulunamadı',
    path: req.path 
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ 
    error: err.message || 'Sunucu hatası',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Server Start
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // 1. Önce Redis'e bağlanmayı dene
    await connectRedis();


    await pool.query('SELECT NOW()'); // <-- 2. BU SATIRI EKLE
    console.log('✅ PostgreSQL bağlantı havuzu ısındı (bağlandı)');

    // 2. Redis'e bağlandıktan sonra sunucuyu dinlemeye başla
    server.listen(PORT, () => {
      console.log(`
  ╔════════════════════════════════════════╗
  ║   🚀 Kargo Dağıtım Sistemi API       ║
  ║   📡 Port: ${PORT}                        ║
  ║   🌍 Environment: ${process.env.NODE_ENV || 'development'}      ║
  ║   ⏰ ${new Date().toLocaleString('tr-TR')}   ║
  ╚════════════════════════════════════════╝
  `);
    });

  } catch (error) {
    console.error("Sunucu başlatılırken Redis'e bağlanılamadı:", error);
    process.exit(1); // Hata varsa uygulamayı durdur
  }
};

// Sunucuyu başlat
startServer();

module.exports = { app };

module.exports = { app };