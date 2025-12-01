// backend/src/services/optimizer.service.js

const axios = require('axios'); // HTTP istekleri için
const { query } = require('../config/database'); // Adresleri çekmek için

// OSRM sunucusunun adresi (.env dosyasından alıyoruz)
const OSRM_URL = process.env.OSRM_URL || 'http://router.project-osrm.org'; 

/**
 * İki coğrafi nokta arasındaki sürüş süresini ve mesafesini OSRM'den alır.
 * @param {object} startCoords Başlangıç koordinatları { latitude, longitude }
 * @param {object} endCoords Bitiş koordinatları { latitude, longitude }
 * @returns {Promise<object|null>} { duration: saniye, distance: metre } veya hata olursa null
 */
async function getRouteInfo(startCoords, endCoords) {
  try {
    const coordsString = `${startCoords.longitude},${startCoords.latitude};${endCoords.longitude},${endCoords.latitude}`;
    const url = `${OSRM_URL}/route/v1/driving/${coordsString}?overview=false`;
    
    // console.log(`OSRM isteği: ${url}`); // Hata ayıklama için
    
    const response = await axios.get(url);
    
    if (response.data.routes && response.data.routes.length > 0) {
      const route = response.data.routes[0];
      return {
        duration: route.duration, // saniye cinsinden
        distance: route.distance  // metre cinsinden
      };
    }
    return null; // Rota bulunamadıysa
  } catch (error) {
    console.error(`OSRM hatası (${startCoords.latitude},${startCoords.longitude} -> ${endCoords.latitude},${endCoords.longitude}):`, error.response?.data || error.message);
    return null;
  }
}

/**
 * Verilen adres ID'lerinin koordinatlarını ve birbirleri arasındaki
 * sürüş sürelerini içeren bir mesafe matrisi oluşturur.
 * @param {number[]} addressIds Adres ID'lerinin listesi (ilk eleman depo olmalı)
 * @returns {Promise<object>} { coordinates: [{ id, lat, lon }], matrix: [[süre, süre], [süre, süre]] }
 */
async function createDistanceMatrix(addressIds) {
    if (!addressIds || addressIds.length < 2) {
        throw new Error('Mesafe matrisi için en az 2 adres IDsi gereklidir.');
    }

    // 1. Adreslerin koordinatlarını veritabanından çek
    const placeholders = addressIds.map((_, i) => `$${i + 1}`).join(','); // $1,$2,$3...
    const coordSql = `
        SELECT id, ST_Y(location::geometry) as latitude, ST_X(location::geometry) as longitude
        FROM addresses 
        WHERE id IN (${placeholders})
        ORDER BY array_position(ARRAY[${addressIds.join(',')}]::int[], id); -- ID sırasını koru
    `;
    
    const coordResult = await query(coordSql, addressIds);
    const coordinates = coordResult.rows.map(row => ({
        id: row.id,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude)
    }));

    if (coordinates.length === 0) { // Sadece HİÇ adres bulunamazsa hata ver
    throw new Error('Verilen IDler için veritabanında HİÇ adres bulunamadı.');
}
    
    const numLocations = coordinates.length;
    const matrix = Array(numLocations).fill(null).map(() => Array(numLocations).fill(0));

    // 2. Her nokta çifti için OSRM'den sürüş süresini al (paralel istekler)
    const promises = [];
    for (let i = 0; i < numLocations; i++) {
        for (let j = 0; j < numLocations; j++) {
            if (i === j) continue; // Kendine olan mesafe 0

            promises.push(
                getRouteInfo(coordinates[i], coordinates[j]).then(result => {
                    if (result) {
                        // OSRM saniye döndürür, matrise dakika olarak ekleyelim (isteğe bağlı)
                        matrix[i][j] = Math.round(result.duration / 60); 
                    } else {
                        // Hata durumunda çok yüksek bir değer ata (veya hatayı yönet)
                        matrix[i][j] = 99999; 
                        console.warn(`OSRM rota bulamadı: ${coordinates[i].id} -> ${coordinates[j].id}`);
                    }
                })
            );
        }
    }

    // Tüm OSRM isteklerinin bitmesini bekle
    await Promise.all(promises);

    console.log('Mesafe Matrisi Başarıyla Oluşturuldu!'); // Log
    
    return {
        coordinates, // Hangi index'in hangi adrese karşılık geldiğini bilmek için
        matrix       // VRP çözücüsüne gönderilecek matris
    };
}


// Optimizasyonu başlatan ana fonksiyon (şimdilik boş)
async function optimizeRoutes(parcelIds, courierIds) {
console.log('optimizeRoutes çağrıldı:', { parcelIds, courierIds });

  // === 1. Adım: Veri Hazırlama (GERÇEK VERİLERLE) ===
  
  // 1a. Teslimat Adresi ID'lerini Kargolardan Al
  if (!parcelIds || parcelIds.length === 0) {
    throw new Error('Optimize edilecek kargo IDsi bulunamadı.');
  }
  const parcelPlaceholders = parcelIds.map((_, i) => `$${i + 1}`).join(','); // $1,$2,...
  const parcelSql = `
    SELECT id as parcel_id, delivery_address_id 
    FROM parcels 
    WHERE id IN (${parcelPlaceholders});
  `;
  const parcelResult = await query(parcelSql, parcelIds);

  if (parcelResult.rows.length !== parcelIds.length) {
    console.warn('Bazı kargo IDleri bulunamadı veya adresleri eksik.');
    // Eksik kargoları filtreleyebilir veya hata verebiliriz. Şimdilik devam edelim.
    if (parcelResult.rows.length === 0) {
      throw new Error('Verilen kargo IDleri için teslimat adresi bulunamadı.');
    }
  }

  // Sadece teslimat adresi olan ve benzersiz adres ID'lerini alalım
  const deliveryAddressIds = [...new Set(parcelResult.rows.map(p => p.delivery_address_id).filter(id => id != null))];
  
  // 1b. Depo Adresini Belirle (Şimdilik ID=1'i Depo varsayıyoruz)
  const depotAddressId = 1; 

  // 1c. Tam Adres Listesini Oluştur: [DEPO, Adres1, Adres2, ...]
  //    Deponun listede *ilk* sırada olması VRP çözücüleri için standarttır.
  const allAddressIds = [depotAddressId, ...deliveryAddressIds];
  
  // Adres listesinde en az 2 nokta olmalı (Depo + en az 1 teslimat)
  if (allAddressIds.length < 2) {
      throw new Error('Optimizasyon için en az bir teslimat adresi gereklidir.');
  }

  console.log('Optimizasyon için kullanılacak Adres IDleri:', allAddressIds);
  // === 2. Adım: Mesafe Matrisini Oluştur ===
  try {
    const { coordinates, matrix } = await createDistanceMatrix(allAddressIds); 
    const foundIds = new Set(coordinates.map(c => c.id));
    const allIdsFound = allAddressIds.every(id => foundIds.has(id));
    if (!allIdsFound) {
         console.warn("Veritabanından TÜM adres koordinatları çekilemedi!", { requested: allAddressIds, found: [...foundIds] });
    }
     if (coordinates.length < 2) { // En az depo ve bir adres lazım matris için
        throw new Error('Mesafe matrisi oluşturmak için yeterli sayıda (en az 2) geçerli adres bulunamadı.');
     }

    console.log('Koordinatlar:', coordinates);
    console.log('Matris (dakika):', matrix);

    // === 3. Adım: VRP Çözücüsünü Çağır (Python Servisi) ===
    try {
      console.log('Python optimizasyon servisine istek gönderiliyor...');
      const requestBody = {
        distance_matrix: matrix,
        num_vehicles: courierIds.length,
        depot_index: 0 // Deponun matriste her zaman ilk sırada olduğunu varsaydık
      };
      const optimizerResponse = await axios.post('http://localhost:8000/solve-vrp', requestBody);
      console.log('Python servisinden yanıt alındı:', optimizerResponse.data);
      
      // === 4. Adım: Sonuçları Kaydet (ŞİMDİLİK SADECE DÖNDÜR) ===
      
      // Python'dan dönen rotadaki index'leri gerçek adres ID'lerine çevirelim (daha anlaşılır)
      const resultWithIds = optimizerResponse.data.routes.map(routeIndices => 
         routeIndices.map(index => coordinates[index]?.id) // index'e karşılık gelen adresi bul
      );

      return { 
        ...optimizerResponse.data, 
        routes_with_address_ids: resultWithIds // ID'leri içeren yeni alanı ekle
      }; 

    } catch (optimizerError) {
       // ... (hata yönetimi aynı kalacak) ...
       throw new Error(`Optimizasyon servisiyle iletişim kurulamadı: ${optimizerError.response?.data?.detail || optimizerError.message}`);
    }

  } catch (matrixError) { // createDistanceMatrix'ten gelen hataları yakala
    console.error('Mesafe Matrisi oluşturulurken hata:', matrixError);
    throw matrixError; // Hatayı yukarıya fırlat
  }
}

module.exports = {
  optimizeRoutes,
};