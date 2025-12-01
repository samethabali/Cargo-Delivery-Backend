const { query } = require('../config/database');
const { validationResult, body } = require('express-validator');

// Basit bir kargo takip kodu oluşturma fonksiyonu
function generateTrackingCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'CRG'; // "Cargo" ön eki
  for (let i = 0; i < 9; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Kargo doğrulama kuralları
exports.validateParcel = [
  body('pickup_address_id').isNumeric().withMessage('Geçerli bir alım adresi IDsi gerekli'),
  body('delivery_address_id').isNumeric().withMessage('Geçerli bir teslimat adresi IDsi gerekli'),
  body('weight').isNumeric().withMessage('Ağırlık (kg) gereklidir'),
  body('receiver_full_name').notEmpty().withMessage('Alıcı adı gerekli'),
  body('receiver_phone').notEmpty().withMessage('Alıcı telefonu gerekli'),
];

// Temizlenmiş Yeni Kargo Oluştur Fonksiyonu
exports.createParcel = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      pickup_address_id, 
      delivery_address_id, 
      weight, 
      dimensions, 
      notes
    } = req.body;
    
    const sender_id = req.user.userId;
    const tracking_code = generateTrackingCode();

    const sql = `
      INSERT INTO parcels 
        (tracking_code, sender_id, pickup_address_id, delivery_address_id, weight, dimensions, notes, status)
      VALUES 
        ($1, $2, $3, $4, $5, $6, $7, 'created')
      RETURNING *;
    `;
    
    const result = await query(sql, [
      tracking_code, sender_id, pickup_address_id, delivery_address_id, weight, dimensions, notes
    ]); 

    res.status(201).json({
      message: 'Kargo başarıyla oluşturuldu',
      parcel: result.rows[0]
    });

  } catch (error) {
    console.error('[createParcel] Kargo oluşturma hatası:', error.message); // <-- Temiz hata logu
    if (error.code === '23505') { 
      return res.status(400).json({ error: 'Takip kodu oluşturulurken bir hata oluştu, lütfen tekrar deneyin.' });
    }
    res.status(500).json({ error: 'Kargo oluşturulurken bir hata oluştu' });
  }
};

// Gönderdiğim Kargoları Listele
exports.getMyParcels = async (req, res) => {
  try {
    const sender_id = req.user.userId;

    const result = await query(
      'SELECT * FROM parcels WHERE sender_id = $1 ORDER BY created_at DESC',
      [sender_id]
    );

    res.status(200).json({
      parcels: result.rows
    });

  } catch (error) {
    console.error('Kargoları listeleme hatası:', error);
    res.status(500).json({ error: 'Kargolar listelenirken bir hata oluştu' });
  }
};

// Kargo Takip (Herkes erişebilir)
exports.trackParcel = async (req, res) => {
  try {
    const { trackingCode } = req.params;

    const result = await query(
      'SELECT id, tracking_code, status, estimated_delivery, created_at FROM parcels WHERE tracking_code = $1',
      [trackingCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bu takip koduna sahip bir kargo bulunamadı' });
    }

    res.status(200).json({
      parcel: result.rows[0]
    });

  } catch (error) {
    console.error('Kargo takip hatası:', error);
    res.status(500).json({ error: 'Kargo aranırken bir hata oluştu' });
  }
};