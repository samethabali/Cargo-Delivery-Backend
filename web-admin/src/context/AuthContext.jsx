import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api'; // Az önce oluşturduğumuz API servisi

// 1. "Global Hafıza"nın (Context) kendisini oluşturuyoruz
const AuthContext = createContext(null);

// 2. Bu hafızayı kullanmak için basit bir "kanca" (hook) oluşturuyoruz
//    Artık bir bileşende 'useContext(AuthContext)' yazmak yerine 'useAuth()' yazacağız.
export function useAuth() {
  return useContext(AuthContext);
}

// 3. Bu, tüm uygulamamızı saracak olan "Sağlayıcı" (Provider) bileşenidir.
//    Tüm hafıza yönetimi, giriş/çıkış işlemleri burada yaşayacak.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Giriş yapan kullanıcının bilgileri (null = giriş yapılmamış)
  const [token, setToken] = useState(localStorage.getItem('token')); // Sayfa yenilense bile token'ı hatırla
  const [loading, setLoading] = useState(true); // Uygulama ilk açıldığında 'token geçerli mi?' diye kontrol ederken...

  // Sayfa ilk yüklendiğinde (veya token değiştiğinde) çalışır
  useEffect(() => {
    if (token) {
      // Hafızada token varsa, bu token'ı 'api' servisimizin varsayılan
      // Authorization başlığı olarak ayarla.
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Token var ama geçerli mi? '/me' endpoint'ini çağırarak öğrenelim
      api.get('/auth/me')
        .then(response => {
          // Token geçerliyse, kullanıcı bilgisini hafızaya yükle
          setUser(response.data.user);
        })
        .catch(() => {
          // Token geçersizse (süresi dolmuş vb.), hafızayı temizle
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        })
        .finally(() => {
          setLoading(false); // Kontrol bitti, yüklenmeyi durdur
        });
    } else {
      setLoading(false); // Token yoksa, direkt yüklenmeyi durdur
    }
  }, [token]);

  // === GİRİŞ YAPMA FONKSİYONU ===
  const login = async (email, password) => {
    // try...catch bloğu, API'den 401 (şifre yanlış) hatası gelirse yakalamak içindir
    try {
      // 1. Backend'e giriş isteği at
      const response = await api.post('/auth/login', { email, password });
      
      // 2. Başarılıysa, gelen token ve kullanıcı bilgisini al
      const { token: newToken, user: loggedInUser } = response.data;
      
      // 3. Token'ı tarayıcının kalıcı hafızasına (localStorage) kaydet
      localStorage.setItem('token', newToken);

      // 4. React'in anlık hafızasını (state) güncelle
      setToken(newToken);
      setUser(loggedInUser);
      
      return true; // Başarılı
    } catch (error) {
      console.error("Giriş hatası:", error);
      return false; // Başarısız
    }
  };

  // === ÇIKIŞ YAPMA FONKSİYONU ===
  const logout = () => {
    // 1. Token'ı kalıcı hafızadan sil
    localStorage.removeItem('token');
    
    // 2. React'in anlık hafızasını (state) temizle
    setToken(null);
    setUser(null);
    
    // 3. API servisinin varsayılan başlığından token'ı kaldır
    delete api.defaults.headers.common['Authorization'];
  };

  // 4. Bu Global Hafıza'nın değerlerini (state ve fonksiyonlar)
  //    tüm "çocuk" bileşenlere (yani tüm uygulamaya) sağlıyoruz.
  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token // !!token -> token varsa 'true', yoksa (null) 'false' döner
  };

  // Yükleme (loading) bitene kadar (token'ı kontrol ederken) bir "Yükleniyor..."
  // ekranı göster, bittiyse asıl uygulamayı (children) göster.
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}