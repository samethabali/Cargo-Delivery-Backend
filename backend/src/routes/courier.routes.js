const express = require('express');
const router = express.Router();
const courierController = require('../controllers/courier.controller');
const authorize = require('../middleware/auth.middleware');

// === KURYELERE ÖZEL KORUMALI ROTALAR ===
// (Sadece 'courier' rolüyle ve geçerli token ile erişilebilir)

// Kuryeye atanan kargoları listele
router.get(
  '/my-parcels',
  authorize(['courier']), // <-- Güvenlik Şefi: Sadece kuryeler!
  courierController.getMyAssignedParcels
);

// Kargonun durumunu güncelle (örn: yolda, teslim edildi)
router.patch(
  '/parcels/:parcelId/status',
  authorize(['courier']), // <-- Güvenlik Şefi: Sadece kuryeler!
  courierController.updateParcelStatus
);

// Kuryenin anlık GPS konumunu güncelle
router.post(
  '/location',
  authorize(['courier']), // <-- Güvenlik Şefi: Sadece kuryeler!
  courierController.updateCourierLocation
);

// TODO: Kuryenin profilini getirme, aktif/pasif yapma vb.
// router.get('/me', authorize(['courier']), ...);

module.exports = router;