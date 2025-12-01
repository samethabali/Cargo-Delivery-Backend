const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const authorize = require('../middleware/auth.middleware'); // <-- 1. YENİ 'authorize' fonksiyonumuzu içeri al

// === YÖNETİCİ & ADMIN KORUMALI ROTALAR ===
// Bu rotalara sadece 'manager' veya 'admin' rolüne sahip
// kullanıcılar erişebilir.

// '/api/admin/parcels' adresine gelen GET isteği
router.get(
  '/parcels',
  authorize(['manager', 'admin']), // <-- 2. Güvenlik Şefi: Sadece bu roller girebilir!
  adminController.getAllParcels
);

// '/api/admin/parcels/assign' adresine gelen POST isteği
router.post(
  '/parcels/assign',
  authorize(['manager', 'admin']), // <-- 2. Güvenlik Şefi: Sadece bu roller girebilir!
  adminController.assignCourierToParcel
);


// '/api/admin/couriers' adresine gelen GET isteği
router.get(
  '/couriers',
  authorize(['manager', 'admin']), // <-- Güvenlik Şefi: Sadece yöneticiler!
  adminController.getAvailableCouriers
);

module.exports = router;