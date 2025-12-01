import axios from 'axios';

// 1. Yeni bir Axios "instance" (örneği) oluşturuyoruz.
const api = axios.create({
  // 2. Backend API'mizin ana URL'sini buraya sabitliyoruz.
  //    Artık istek atarken 'http://localhost:3000/api' yazmamıza gerek kalmayacak,
  //    sadece '/auth/login' yazmamız yetecek.
  baseURL: 'http://localhost:3000/api' 
});

// 3. (İleride lazım olacak)
//    Bu "interceptor" (araya girici), biz API'ye bir istek atmadan HEMEN ÖNCE araya girer.
//    Gelecekte, "token'ı al ve isteğin 'Authorization' başlığına ekle" komutunu
//    buraya yazacağız. Bu sayede her istekte token'ı manuel eklemek zorunda kalmayacağız.
// api.interceptors.request.use( (config) => {
//   const token = localStorage.getItem('token'); // Tarayıcı hafızasından token'ı al
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// } );


// Oluşturduğumuz bu "api" örneğini dışa aktarıyoruz
export default api;