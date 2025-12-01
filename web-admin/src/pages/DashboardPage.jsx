import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast, Toaster } from 'react-hot-toast'; // Toaster'ı import etmeyi unutmayalım

const styles = {
  // ... (eski stiller aynı kalacak) ...
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '1rem' },
  th: { backgroundColor: '#f4f4f4', padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left'},
  td: { padding: '0.75rem', border: '1px solid #ddd' },
  select: { marginLeft: '0.5rem', padding: '0.25rem' }, // Kurye seçimi için stil
  button: { padding: '0.3rem 0.6rem', cursor: 'pointer', marginLeft: '0.5rem' } // Atama butonu stili
};

export default function DashboardPage() {
  const [parcels, setParcels] = useState([]);
  const [couriers, setCouriers] = useState([]); // <-- YENİ: Kurye listesi için state
  const [selectedCourier, setSelectedCourier] = useState({}); // <-- YENİ: Hangi kargoya hangi kurye seçildi?
  const [loading, setLoading] = useState(true);

  // Veri çekme fonksiyonu
  const fetchData = async () => {
    try {
      setLoading(true);
      // Eş zamanlı olarak hem kargoları hem kuryeleri çek
      const [parcelsRes, couriersRes] = await Promise.all([
        api.get('/admin/parcels'),
        api.get('/admin/couriers') // <-- YENİ: Kuryeleri çek
      ]);
      setParcels(parcelsRes.data.parcels);
      setCouriers(couriersRes.data.couriers); // <-- YENİ: Kuryeleri state'e kaydet
    } catch (error) {
      console.error("Veri çekerken hata:", error);
      toast.error('Verileri çekerken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  // Sayfa yüklendiğinde veriyi çek
  useEffect(() => {
    fetchData();
  }, []);

  // Kargo Atama Fonksiyonu <-- YENİ
  const handleAssign = async (parcelId) => {
    const courierId = selectedCourier[parcelId]; // Seçilen kuryenin ID'sini al
    if (!courierId) {
      toast.error('Lütfen bir kurye seçin!');
      return;
    }

    try {
      // Backend'e atama isteğini gönder
      const response = await api.post('/admin/parcels/assign', {
        parcelId: parseInt(parcelId),
        courierId: parseInt(courierId),
        // Şimdilik tahmini tarihi sabit verelim
        estimatedDeliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() 
      });

      toast.success(`Kargo #${parcelId} başarıyla Kurye #${courierId}'ye atandı!`);
      
      // Listeyi güncellemek için verileri tekrar çek
      // Alternatif: Sadece güncellenen kargoyu state'te değiştirebiliriz
      fetchData(); 

    } catch (error) {
      console.error("Kargo atama hatası:", error);
      toast.error('Kargo atanırken bir hata oluştu.');
    }
  };

  // Hangi kargo için hangi kuryenin seçildiğini state'te tutan fonksiyon <-- YENİ
  const handleCourierSelect = (parcelId, courierId) => {
    setSelectedCourier(prev => ({
      ...prev,
      [parcelId]: courierId
    }));
  };

  if (loading) {
    return <div>Veriler yükleniyor...</div>;
  }

  return (
    <div>
      <Toaster position="top-right" /> {/* Bildirimleri göstermek için */}
      <h2>Tüm Kargolar ({parcels.length} adet)</h2>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Takip Kodu</th>
            <th style={styles.th}>Durum</th>
            <th style={styles.th}>Gönderici ID</th>
            <th style={styles.th}>Kurye ID</th>
            <th style={styles.th}>Notlar</th>
            <th style={styles.th}>İşlem</th> {/* <-- YENİ SÜTUN */}
          </tr>
        </thead>
        <tbody>
          {parcels.map((parcel) => (
            <tr key={parcel.id}>
              <td style={styles.td}>{parcel.tracking_code}</td>
              <td style={styles.td}>{parcel.status}</td>
              <td style={styles.td}>{parcel.sender_id}</td>
              <td style={styles.td}>{parcel.courier_id || 'Atanmadı'}</td>
              <td style={styles.td}>{parcel.notes}</td>
              {/* === YENİ İŞLEM BÖLÜMÜ === */}
              <td style={styles.td}>
                {/* Eğer kargo atanmamışsa veya iptal edilmemişse atama seçeneğini göster */}
                {!parcel.courier_id && parcel.status !== 'cancelled' && parcel.status !== 'delivered' && (
                  <div>
                    <select
                      style={styles.select}
                      value={selectedCourier[parcel.id] || ''}
                      onChange={(e) => handleCourierSelect(parcel.id, e.target.value)}
                    >
                      <option value="">Kurye Seçin</option>
                      {/* Mevcut kuryeleri listele */}
                      {couriers.map(courier => (
                        <option key={courier.courier_id} value={courier.courier_id}>
                          {courier.full_name} (ID: {courier.courier_id})
                        </option>
                      ))}
                    </select>
                    <button
                      style={styles.button}
                      onClick={() => handleAssign(parcel.id)}
                    >
                      Ata
                    </button>
                  </div>
                )}
                {/* Eğer kargo zaten atanmışsa veya teslim edilmişse */}
                {parcel.courier_id && <span>Kurye: {parcel.courier_id}</span>}
                {(parcel.status === 'delivered' || parcel.status === 'cancelled') && <span>-</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}