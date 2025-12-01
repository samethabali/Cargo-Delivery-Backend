const { Server } = require('socket.io');

let io; // Bu değişken, 'io' örneğini tüm uygulama için tutacak

module.exports = {
  // 'io'yu başlatan fonksiyon (app.js tarafından çağrılacak)
  init: (httpServer) => {
    io = new Server(httpServer, {
      cors: {
        origin: '*', // Her yerden erişime izin ver
        methods: ['GET', 'POST']
      },
      allowEIO3: true
    });
    console.log('✅ Socket.io başarıyla başlatıldı');
    return io;
  },
  
  // 'io'yu kullandıran fonksiyon (controller'lar tarafından çağrılacak)
  getIO: () => {
    if (!io) {
      throw new Error('Socket.io başlatılmamış!');
    }
    return io;
  }
};