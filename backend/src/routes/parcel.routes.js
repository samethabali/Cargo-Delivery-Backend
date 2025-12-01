const express = require('express');
const router = express.Router();
const parcelController = require('../controllers/parcel.controller');
const authorize = require('../middleware/auth.middleware');

// === KORUMALI ROTALAR ===
// (Token Gerekli)

// Yeni kargo oluştur
router.post(
  '/',
  authorize(), // Sadece giriş yapanlar kargo oluşturabilir
  parcelController.validateParcel,
  parcelController.createParcel
);

// Gönderdiğim kargoları listele
router.get(
  '/',
  authorize(), // Sadece giriş yapanlar kendi kargolarını görebilir
  parcelController.getMyParcels
);


// === AÇIK ROTALAR ===
// (Token GEREKMEZ)

// Kargo Takip
router.get(
  '/track/:trackingCode',
  parcelController.trackParcel
);


// TODO: Diğer rotalar (güncelleme, silme vb.)
// router.patch('/:id/status', authMiddleware, ...);
// router.get('/:id', authMiddleware, ...);

module.exports = router;