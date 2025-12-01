# route-optimizer/main.py

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field # Veri modelleri ve doğrulama için
from typing import List, Dict, Tuple # Tip ipuçları için


try:
    from ortools.constraint_solver import routing_enums_pb2
    from ortools.constraint_solver import pywrapcp
    print("✅ Google OR-Tools başarıyla içe aktarıldı!")
except ImportError:
    print("❌ HATA: Google OR-Tools kütüphanesi bulunamadı veya içe aktarılamadı!")
    print("Lütfen 'pip install ortools' komutunu çalıştırdığınızdan emin olun.")
    # Uygulamanın çökmemesi için geçici değerler atayalım
    routing_enums_pb2 = None
    pywrapcp = None


app = FastAPI(
    title="Kargo Rota Optimizasyon Servisi",
    description="Node.js servisinden gelen mesafe matrisini ve kısıtlamaları alarak Google OR-Tools ile VRP çözer.",
    version="0.1.0"
)



class OptimizeRequest(BaseModel):
    distance_matrix: List[List[int]] = Field(..., description="Noktalar arası sürüş süreleri (dakika)")
    num_vehicles: int = Field(..., description="Kullanılacak kurye (araç) sayısı")
    depot_index: int = Field(0, description="Deponun matristeki index'i (genellikle 0)")
    # İleride eklenecekler:
    # vehicle_capacities: List[int] = Field(None, description="Her kuryenin taşıma kapasitesi (örn: kg)")
    # demands: List[int] = Field(None, description="Her teslimat noktasının talebi (örn: paketin ağırlığı)")
    # time_windows: List[Tuple[int, int]] = Field(None, description="Her nokta için teslimat zaman aralıkları")

# --- Sağlık Kontrolü Endpoint'i ---
@app.get("/health", tags=["General"])
async def health_check():
    """Servisin ayakta olup olmadığını kontrol eder."""
    return {"status": "ok", "message": "Optimizer service is running"}


# --- Rota Optimizasyon Endpoint'i ---
@app.post("/solve-vrp", tags=["Optimization"])
async def solve_vehicle_routing_problem(request: OptimizeRequest):
    """
    Verilen mesafe matrisi ve araç sayısına göre VRP'yi çözer
    ve her araç için en uygun rotayı döndürür.
    """
    if not pywrapcp or not routing_enums_pb2:
        raise HTTPException(status_code=500, detail="OR-Tools kütüphanesi yüklenemedi.")

    print(f"Optimizasyon isteği alındı: {request.num_vehicles} araç, {len(request.distance_matrix)} nokta")

    # === OR-Tools Veri Modelini Oluşturma ===
    data = {}
    data["distance_matrix"] = request.distance_matrix
    data["num_vehicles"] = request.num_vehicles
    data["depot"] = request.depot_index

    # === Rota Yöneticisi ve Arama Parametrelerini Oluşturma ===
    # Matristen bir index yöneticisi oluştur
    manager = pywrapcp.RoutingIndexManager(
        len(data["distance_matrix"]), data["num_vehicles"], data["depot"]
    )
    # Rota modelini oluştur
    routing = pywrapcp.RoutingModel(manager)

    # Mesafeleri (süreleri) tanımlayan callback fonksiyonu
    def distance_callback(from_index, to_index):
        """İki nokta arasındaki mesafeyi (süreyi) döndürür."""
        from_node = manager.IndexToNode(from_index)
        to_node = manager.IndexToNode(to_index)
        # Matristen süreyi oku (dakika cinsinden)
        return data["distance_matrix"][from_node][to_node]

    # Callback fonksiyonunu modele kaydet
    transit_callback_index = routing.RegisterTransitCallback(distance_callback)
    # Rotaların maliyetini bu callback'e göre hesapla
    routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)

    # === Çözüm İçin Arama Parametreleri (Basit Ayarlar) ===
    search_parameters = pywrapcp.DefaultRoutingSearchParameters()
    search_parameters.first_solution_strategy = (
        routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    )
    # İleride eklenebilir: search_parameters.local_search_metaheuristic = ...
    # İleride eklenebilir: search_parameters.time_limit.seconds = 30

    # === Problemi Çöz ===
    print("OR-Tools çözümü başlatılıyor...")
    solution = routing.SolveWithParameters(search_parameters)
    print("OR-Tools çözümü tamamlandı.")

    # === Sonucu İşle ve Döndür ===
    if solution:
        routes = []
        total_time = 0
        for vehicle_id in range(data["num_vehicles"]):
            index = routing.Start(vehicle_id)
            route_for_vehicle = []
            route_time = 0
            while not routing.IsEnd(index):
                node_index = manager.IndexToNode(index)
                route_for_vehicle.append(node_index) # Noktanın matristeki index'ini ekle
                previous_index = index
                index = solution.Value(routing.NextVar(index))
                route_time += routing.GetArcCostForVehicle(previous_index, index, vehicle_id)
            
            # Son durağı da ekle (genellikle depo)
            route_for_vehicle.append(manager.IndexToNode(index)) 
            routes.append(route_for_vehicle)
            total_time += route_time
        
        return {
            "status": "success",
            "routes": routes, # Her kurye için nokta index'lerinin listesi
            "total_time_minutes": total_time # Tüm rotaların toplam süresi (dakika)
        }
    else:
        print("OR-Tools çözüm bulamadı!")
        raise HTTPException(status_code=400, detail="Optimizasyon için bir çözüm bulunamadı.")


# --- Sunucuyu Başlatma (Geliştirme İçin) ---
# Bu dosya direkt çalıştırıldığında (python main.py),
# uvicorn sunucusunu başlatır.
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) # Docker içinde 0.0.0.0 önemlidir