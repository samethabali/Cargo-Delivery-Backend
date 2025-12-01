const { query } = require('../config/database');
const { getIO } = require('../socket'); // Gerçek zamanlı güncellemeler için Socket.io'yu al

// Kuryeye Atanan Kargoları Getir
exports.getMyAssignedParcels = async (req, res) => {
  try {
    // 1. Token'dan gelen 'user_id' (örn: 2)
    const userId = req.user.userId;

    // 2. 'user_id'yi kullanarak 'couriers' tablosundan 'courier_id'yi (örn: 1) bul
    const courierResult = await query(
      'SELECT id FROM couriers WHERE user_id = $1',
      [userId]
    );

    if (courierResult.rows.length === 0) {
      return res.status(404).json({ error: 'Bu kullanıcıya ait bir kurye profili bulunamadı' });
    }
    const courierId = courierResult.rows[0].id;

    // 3. Bu 'courierId'ye atanmış ve henüz 'teslim edilmemiş' kargoları getir
    const parcelsResult = await query(
      `SELECT * FROM parcels 
       WHERE courier_id = $1 AND status NOT IN ('delivered', 'cancelled')
       ORDER BY estimated_delivery ASC`,
      [courierId]
    );

    res.status(200).json({
      parcels: parcelsResult.rows
    });

  } catch (error) {
    console.error('Kurye kargolarını listeleme hatası:', error);
    res.status(500).json({ error: 'Kargolar listelenirken bir hata oluştu' });
  }
};

// Kargo Durumunu Güncelle (Kurye Tarafından)
exports.updateParcelStatus = async (req, res) => {
  try {
    const { parcelId } = req.params;
    const { status, notes } = req.body; // Örn: status: 'in_transit', 'delivered', 'failed'
    const userId = req.user.userId;

    // Kuryenin 'courier_id'sini al
    const courierResult = await query('SELECT id FROM couriers WHERE user_id = $1', [userId]);
    if (courierResult.rows.length === 0) {
      return res.status(403).json({ error: 'Yetkisiz işlem: Kurye profili yok' });
    }
    const courierId = courierResult.rows[0].id;

    // GÜVENLİK KONTROLÜ: Kurye, sadece kendisine atanmış bir kargoyu güncelleyebilir
    const updateQuery = `
      UPDATE parcels 
      SET status = $1, notes = $2 
      WHERE id = $3 AND courier_id = $4
      RETURNING *;
    `;
    const result = await query(updateQuery, [status, notes, parcelId, courierId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Kargo bulunamadı veya bu kargoyu güncelleme yetkiniz yok' });
    }
    
    // Müşteriye gerçek zamanlı bildirim gönder
    const updatedParcel = result.rows[0];
    const io = getIO();
    io.emit('status_update', {
      tracking_code: updatedParcel.tracking_code,
      status: updatedParcel.status,
      notes: updatedParcel.notes
    });

    res.status(200).json({
      message: 'Kargo durumu başarıyla güncellendi',
      parcel: updatedParcel
    });

  } catch (error) {
    console.error('Kargo durumu güncelleme hatası:', error);
    res.status(500).json({ error: 'Kargo durumu güncellenirken bir hata oluştu' });
  }
};

// Kurye Konumunu Güncelle
exports.updateCourierLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const userId = req.user.userId;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Enlem ve Boylam gereklidir' });
    }

    const courierResult = await query('SELECT id FROM couriers WHERE user_id = $1', [userId]);
    if (courierResult.rows.length === 0) {
      return res.status(403).json({ error: 'Kurye profili yok' });
    }
    const courierId = courierResult.rows[0].id;

    const locationPoint = `POINT(${longitude} ${latitude})`;

    // 1. Kuryenin anlık konumunu 'couriers' tablosunda güncelle
    await query(
      'UPDATE couriers SET current_location = ST_GeomFromText($1, 4326) WHERE id = $2',
      [locationPoint, courierId]
    );

    // 2. Konum geçmişine log at
    await query(
      'INSERT INTO location_history (courier_id, location) VALUES ($1, ST_GeomFromText($2, 4326))',
      [courierId, locationPoint]
    );

    // 3. Herkese (haritayı izleyenlere) anlık konumu yayınla
    const io = getIO();
    io.emit('location_update', {
      courierId: courierId,
      location: { latitude, longitude },
      timestamp: new Date()
    });

    res.status(200).json({ message: 'Konum başarıyla güncellendi' });

  } catch (error) {
    console.error('Kurye konumu güncelleme hatası:', error);
    res.status(500).json({ error: 'Konum güncellenirken bir hata oluştu' });
  }
};