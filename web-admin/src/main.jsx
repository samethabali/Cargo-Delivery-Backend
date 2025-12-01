import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';
import { AuthProvider } from './context/AuthContext';

// Sayfalarımızı ve korumamızı içeri aktaralım
import App from './App';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute'; // <-- 1. YENİ KORUMAYI İÇERİ AL

const router = createBrowserRouter([
  {
    path: '/',
    element: <ProtectedRoute />, // <-- 2. ANA YOLU KORUMAYA AL
    children: [
      {
        path: '/',     // Korumalı alanın içi
        element: <App />, // Ana "Çerçeve"
        children: [
          {
            index: true,
            element: <DashboardPage /> // Korumalı Dashboard'umuz
          }
          // Buraya /parcels, /couriers gibi diğer korumalı sayfalar gelecek
        ]
      }
    ]
  },
  {
    path: '/login',
    element: <LoginPage /> // <-- GİRİŞ SAYFASI (Korumasız)
  }
]);

// Uygulamayı başlat
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);