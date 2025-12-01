const { query } = require('../config/database');
const { validationResult, body } = require('express-validator');

// Adres doğrulama kuralları (Bu, rota dosyasında kullanılacak)
exports.validateAddress = [
  body('title').notEmpty().withMessage('Başlık gerekli'),
  body('full_address').notEmpty().withMessage('Tam adres gerekli'),
  body('city').notEmpty().withMessage('Şehir gerekli'),
  body('location').notEmpty().withMessage('Konum bilgisi (enlem/boylam) gerekli')
  // Gerçek projede 'location' Google Maps API'den veya bir haritadan gelecek
  // Şimdilik manuel gireceğiz, örn: "POINT(41.015137 28.979530)"
];

// Yeni Adres Ekle
exports.createAddress = async (req, res) => {
  try {
    // 1. Gelen Veriyi Doğrula
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // 2. Adres Bilgilerini Al
    const { title, full_address, city, district, postal_code, location } = req.body;

    // 3. Adresi KİMİN eklediğini bul
    // Hatırlatma: auth.middleware.js, kullanıcı bilgisini req.user içine koymuştu.
    // Bu sayede, adresi doğru kullanıcıyla ilişkilendirebiliyoruz!
    const userId = req.user.userId;

    // 4. Veritabanına Kaydet
    // PostGIS için 'ST_GeomFromText' fonksiyonunu kullanıyoruz
    const sql = `
      INSERT INTO addresses (user_id, title, full_address, city, district, postal_code, location)
      VALUES ($1, $2, $3, $4, $5, $6, ST_GeomFromText($7, 4326))
      RETURNING *;
    `;
    
    // PostGIS formatı: POINT(boylam enlem)
    const locationPoint = `POINT(${location.longitude} ${location.latitude})`;

    const result = await query(sql, [
      userId,
      title,
      full_address,
      city,
      district,
      postal_code,
      locationPoint
    ]);

    res.status(201).json({
      message: 'Adres başarıyla eklendi',
      address: result.rows[0]
    });

  } catch (error) {
    console.error('Adres ekleme hatası:', error);
    res.status(500).json({ error: 'Adres eklenirken bir hata oluştu' });
  }
};

// Kullanıcının Adreslerini Listele
exports.getMyAddresses = async (req, res) => {
  try {
    const userId = req.user.userId; // Middleware'den gelen bilgi

    const result = await query(
      'SELECT id, title, full_address, city, district, ST_AsText(location) as location FROM addresses WHERE user_id = $1',
      [userId]
    );

    res.status(200).json({
      addresses: result.rows
    });

  } catch (error) {
    console.error('Adres listeleme hatası:', error);
    res.status(500).json({ error: 'Adresler listelenirken bir hata oluştu' });
  }
};