const jwt = require('jsonwebtoken');

/**
 * Bu, bizim "Özel Güvenlik Şefi" fonksiyonumuz.
 * Hangi rollerin girmesine izin verileceğini (allowedRoles) bir liste olarak alır.
 * Örnek kullanım: authorize(['admin', 'manager'])
 */
const authorize = (allowedRoles = []) => {
  
  // Gelen isteği asıl karşılayan bir "ara katman" (middleware) fonksiyonu döndürür
  return (req, res, next) => {
    try {
      // 1. Önce Token'ı kontrol et (Eski "Kapı Görevlisi" ile aynı)
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        // 401 Unauthorized -> "Kimliksiz giremezsin"
        return res.status(401).json({ error: 'Yetkisiz erişim: Token bulunamadı' });
      }

      // 2. Token'ı Doğrula (Eski "Kapı Görevlisi" ile aynı)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Kullanıcı bilgisini, sonraki adımlarda (controller'larda) kullanabilmek için
      // isteğin (req) içine ekliyoruz.
      req.user = decoded; 

      // 3. YETKİ KONTROLÜ (YENİ VE AKILLI KISIM!)
      
      // Eğer allowedRoles listesi boşsa, ['customer', 'courier', 'manager'] fark etmez,
      // Sadece giriş yapmış olması yeterlidir (eski 'authMiddleware' gibi davranır)
      if (allowedRoles.length === 0) {
        return next(); // Herhangi bir giriş yapmış kullanıcı geçebilir
      }
      
      // Token'ın içinden gelen 'role' (örn: 'courier')
      // Bizim izin verdiğimiz rollerin (örn: ['manager', 'admin']) içinde mi?
      if (!allowedRoles.includes(decoded.role)) {
        
        // 403 Forbidden -> "Kimliklisin ama buraya GİREMEZSİN (Yasak)"
        return res.status(403).json({ error: 'Erişim engellendi: Bu işlemi yapma yetkiniz yok' });
      }

      // 4. Yetkisi var, yola devam
      // Hem kimliği (token) var, hem de yetkisi (role) var.
      next();

    } catch (error) {
      // Token'ın imzası geçersizse veya süresi dolmuşsa
      res.status(401).json({ error: 'Geçersiz token' });
    }
  };
};

// Artık 'authorize' fonksiyonunu dışa aktarıyoruz
module.exports = authorize;