import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; // 1. Global Hafızayı içeri al

export default function App() {
  const { user, logout } = useAuth(); // 2. 'user' ve 'logout' fonksiyonunu al
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // 3. Global hafızadaki 'logout' fonksiyonunu çağır
    navigate('/login'); // Kullanıcıyı login sayfasına yönlendir
  };

  return (
    <div id="app-layout">
      
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '1rem', 
        backgroundColor: 'white', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
      }}>
        {/* 4. Giriş yapan kullanıcının adını göster */}
        <h1>Kargo Paneli (Hoş geldin, {user?.full_name})</h1> 
        <button onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>
          Çıkış Yap
        </button>
      </header>
      
      <hr />

      <main style={{ padding: '1rem' }}>
        {/* 'DashboardPage' gibi alt sayfalar buraya gelecek */}
        <Outlet /> 
      </main>

    </div>
  );
}