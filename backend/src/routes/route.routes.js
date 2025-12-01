const express = require('express');
const router = express.Router();
const authorize = require('../middleware/auth.middleware'); // Yetkilendirme için
const optimizerService = require('../services/optimizer.service'); // YENİ SERVİSİMİZ

// === KORUMALI ROTALAR ===

// Rota Optimizasyonu Yap (Sadece Yönetici)
router.post(
  '/optimize',
  authorize(['manager', 'admin']), // Sadece yöneticiler optimize edebilir
  async (req, res) => {
    try {
      const { parcelIds, courierIds } = req.body; // Arayüzden bu bilgileri alacağız

      if (!parcelIds || !courierIds || parcelIds.length === 0 || courierIds.length === 0) {
        return res.status(400).json({ error: 'parcelIds ve courierIds listeleri gereklidir.' });
      }

      // Optimizasyon servisini çağır
      const result = await optimizerService.optimizeRoutes(parcelIds, courierIds);
      
      res.status(200).json(result); // Servisten dönen sonucu (şimdilik mesaj) gönder

    } catch (error) {
      console.error('Optimize route endpoint hatası:', error);
      res.status(500).json({ error: 'Rota optimizasyonu sırasında bir sunucu hatası oluştu.' });
    }
  }
);


// Diğer rota endpoint'leri (listeleme, detay vb.) şimdilik boş
// router.get('/', authorize(['manager', 'admin']), ...);
// router.get('/:id', authorize(['manager', 'admin', 'courier']), ...); // Kurye kendi rotasını görebilir
// router.patch('/:id/status', authorize(['courier']), ...); // Kurye kendi rotasının durumunu günceller

module.exports = router;