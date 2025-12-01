const { query } = require('../config/database');

// Tüm Kargoları Listele (Yönetici İçin)
exports.getAllParcels = async (req, res) => {
  try {
    // Bu fonksiyon artık "sender_id" sormuyor, TÜM kargoları getiriyor.
    const result = await query(
      'SELECT * FROM parcels ORDER BY created_at DESC'
    );

    res.status(200).json({
      parcels: result.rows
    });

  } catch (error) {
    console.error('Tüm kargoları listeleme hatası:', error);
    res.status(500).json({ error: 'Kargolar listelenirken bir hata oluştu' });
  }
};

// Aktif/Müsait Kuryeleri Listele (Yönetici İçin)
exports.getAvailableCouriers = async (req, res) => {
  try {
    // Sadece 'available' veya 'offline' durumundaki kuryeleri getirir,
    // ve kullanıcı bilgilerini (isim, telefon) JOIN ile bağlar.
    const result = await query(
      `SELECT c.id as courier_id, u.full_name, u.phone, c.status
       FROM couriers c
       JOIN users u ON c.user_id = u.id
       WHERE c.status IN ('available', 'offline') AND u.role = 'courier'`
    );

    res.status(200).json({
      couriers: result.rows
    });

  } catch (error) {
    console.error('Kuryeleri listeleme hatası:', error);
    res.status(500).json({ error: 'Kuryeler listelenirken bir hata oluştu' });
  }
};

// Kuryeye Kargo Ata (Yönetici İçin)
exports.assignCourierToParcel = async (req, res) => {
  try {
    const { parcelId, courierId, estimatedDeliveryDate } = req.body;

    if (!parcelId || !courierId) {
      return res.status(400).json({ error: 'parcelId ve courierId gereklidir' });
    }

    // 1. Kargonun durumunu 'assigned' (atandı) olarak güncelle
    // 2. Kuryeyi kargoya ata (YENİ EKLENDİ)
    // 3. Tahmini teslimat tarihini ekle
    const result = await query(
      `UPDATE parcels 
       SET 
         status = 'assigned', 
         courier_id = $1,             -- <-- YENİ EKLENEN SATIR
         estimated_delivery = $2 
       WHERE id = $3
       RETURNING *;`,
      [courierId, estimatedDeliveryDate, parcelId] // <-- PARAMETRELER GÜNCELLENDİ
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Kargo bulunamadı' });
    }

    // TODO: Kuryeye bildirim gönder (WebSocket veya Push Notification)
    // io.to(`courier_${courierId}`).emit('new_parcel', result.rows[0]);

    res.status(200).json({
      message: 'Kargo başarıyla kuryeye atandı',
      parcel: result.rows[0]
    });

  } catch (error) {
    console.error('Kargo atama hatası:', error);
    res.status(500).json({ error: 'Kargo atanırken bir hata oluştu' });
  }
};