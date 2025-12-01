const express = require('express');
const router = express.Router();
const addressController = require('../controllers/address.controller');
const authorize = require('../middleware/auth.middleware'); // <-- 1. Kapı görevlisini içeri al

// === KORUMALI ROTALAR ===
// Bu rotalara erişebilmek için geçerli bir token GEREKLİDİR.

// '/api/addresses' adresine gelen GET isteği
// Önce authMiddleware'den (kapı görevlisi) geçer,
// eğer token geçerliyse, addressController.getMyAddresses fonksiyonu çalışır.
router.get(
  '/',
  authorize(), // <-- 2. Kapı görevlisini burada kullan!
  addressController.getMyAddresses
);

// '/api/addresses' adresine gelen POST isteği
// Önce authMiddleware'den geçer,
// sonra validateAddress kurallarından geçer,
// en son addressController.createAddress fonksiyonu çalışır.
router.post(
  '/',
  authorize(), // <-- 2. Kapı görevlisini burada da kullan!
  addressController.validateAddress,
  addressController.createAddress
);

module.exports = router;