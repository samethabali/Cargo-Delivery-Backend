// web-admin/src/pages/LoginPage.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // 1. Global Hafızamızı (useAuth) içeri al
import { Toaster, toast } from 'react-hot-toast'; // Güzel bildirimler için

// Basit CSS stilleri (dosyayı kirletmemek için doğrudan burada)
const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#f0f2f5'
  },
  formWrapper: {
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    width: '100%',
    maxWidth: '400px'
  },
  title: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    color: '#333'
  },
  inputGroup: {
    marginBottom: '1rem'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#555'
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem'
  },
  button: {
    width: '100%',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    backgroundColor: '#007bff',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer'
  }
};

// === GİRİŞ SAYFASI BİLEŞENİ ===
export default function LoginPage() {
  // 2. React'in anlık hafızası (state) formdaki inputları saklamak için
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 3. Global Hafızamızdan 'login' fonksiyonunu çek
  const { login } = useAuth();
  
  // 4. Giriş başarılı olunca yönlendirme yapmak için 'navigate' kancası
  const navigate = useNavigate();

  // 5. Form gönderildiğinde (butona basıldığında) çalışacak fonksiyon
  const handleSubmit = async (e) => {
    e.preventDefault(); // Sayfanın yeniden yüklenmesini engelle

    // 6. Global Hafızadaki 'login' fonksiyonunu çağır
    const success = await login(email, password);

    if (success) {
      // Başarılıysa:
      toast.success('Giriş başarılı! Yönlendiriliyorsunuz...');
      navigate('/'); // Ana sayfaya (Dashboard'a) yönlendir
    } else {
      // Başarısızsa:
      toast.error('Email veya şifre hatalı!');
    }
  };

  return (
    <div style={styles.container}>
      {/* Hata/Başarı mesajlarını göstermek için */}
      <Toaster position="top-right" /> 

      <div style={styles.formWrapper}>
        <h2 style={styles.title}>Kargo Sistemi Giriş</h2>
        
        {/* 7. Formumuz */}
        <form onSubmit={handleSubmit}>
          
          <div style={styles.inputGroup}>
            <label style={styles.label} htmlFor="email">Email</label>
            <input
              style={styles.input}
              type="email"
              id="email"
              value={email} // Değeri state'ten al
              onChange={(e) => setEmail(e.target.value)} // Yazdıkça state'i güncelle
              required
            />
          </div>
          
          <div style={styles.inputGroup}>
            <label style={styles.label} htmlFor="password">Şifre</label>
            <input
              style={styles.input}
              type="password"
              id="password"
              value={password} // Değeri state'ten al
              onChange={(e) => setPassword(e.target.value)} // Yazdıkça state'i güncelle
              required
            />
          </div>
          
          <button style={styles.button} type="submit">
            Giriş Yap
          </button>
          
        </form>
      </div>
    </div>
  );
}