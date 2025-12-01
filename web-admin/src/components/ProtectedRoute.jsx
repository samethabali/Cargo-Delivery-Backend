import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Bu bileşen, bir "kapı görevlisi" gibi davranır.
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth(); // Global hafızadan "giriş yapıldı mı?" bilgisini al

  if (loading) {
    return <div>Yükleniyor...</div>; // Token kontrol edilirken bekle
  }

  if (!isAuthenticated) {
    // Eğer giriş YAPILMAMIŞSA,
    // kullanıcıyı '/login' sayfasına yönlendir.
    return <Navigate to="/login" replace />;
  }

  // Giriş YAPILMIŞSA,
  // "çocuk" bileşenin (DashboardPage gibi) görüntülenmesine izin ver.
  return <Outlet />;
}