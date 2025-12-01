# 🚚 Cargo Delivery Backend System

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-black?style=for-the-badge&logo=socket.io&badgeColor=010101)

## 📖 Overview
**Cargo Delivery Backend** is a robust and scalable API service designed to manage logistics operations and real-time cargo tracking. The system is built to handle high-concurrency requests by leveraging in-memory caching and event-driven architecture.

The primary goal of this project was to solve the latency problem in traditional tracking systems by implementing **Redis** for caching and **Socket.io** for bi-directional communication between couriers and customers.

## 🏗️ System Architecture
The system follows a microservice-ready architecture. It handles RESTful requests for transactional data (Orders, Auth) and WebSocket connections for live geospatial updates.

```mermaid
graph TD
    Client[Mobile / Web Client] -->|HTTP REST API| Server[Node.js Express Server]
    Client <-->|WebSocket Events| Socket[Socket.io Service]
    
    subgraph Data Layer
    Server <-->|Read/Write Cache| Redis[(Redis Cache)]
    Socket <-->|Pub/Sub Channel| Redis
    Server <-->|Persist Data| DB[(PostgreSQL Database)]
    end
````

## 🚀 Key Features

  - **📍 Real-Time Tracking:** Live location streaming of couriers using `Socket.io` namespaces.
  - **⚡ High Performance:** Integrated `Redis` caching strategy to reduce database load, improving API response times by approximately **40%**.
  - **🔐 Secure Authentication:** Implemented JWT (JSON Web Token) and Bcrypt for secure user authentication and role-based access control (Admin, Courier, User).
  - **📦 Order Management:** ACID-compliant transaction management using `PostgreSQL` for order creation, status updates, and history.
  - **🗺️ Geospatial Support:** Architecture designed to handle coordinate data for route optimization.

## 🛠️ Tech Stack

  - **Runtime:** Node.js
  - **Framework:** Express.js
  - **Database:** PostgreSQL (Relational Data)
  - **Caching & Pub/Sub:** Redis
  - **Real-time Engine:** Socket.io
  - **Testing:** Postman

## 🔌 API Endpoints (Examples)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticates user & returns JWT |
| `POST` | `/api/v1/orders` | Creates a new delivery order |
| `GET` | `/api/v1/orders/:id` | Fetches order details (Cached via Redis) |
| `PATCH` | `/api/v1/orders/:id/status` | Updates delivery status (Triggers WS event) |

## 📡 Socket Events

| Event Name | Direction | Payload | Description |
| :--- | :--- | :--- | :--- |
| `join_room` | Client -\> Server | `{ orderId }` | User joins a tracking room |
| `location_update` | Courier -\> Server | `{ lat, lng }` | Courier sends live coordinates |
| `track_cargo` | Server -\> Client | `{ lat, lng }` | Server pushes coordinates to user |

## ⚙️ Installation & Setup

1.  **Clone the repository:**

    ```bash
    git clone [https://github.com/samethabali/Cargo-Delivery-Backend.git](https://github.com/samethabali/Cargo-Delivery-Backend.git)
    cd Cargo-Delivery-Backend
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configuration:**
    Create a `.env` file in the root directory:

    ```env
    PORT=3000
    DB_HOST=localhost
    DB_USER=postgres
    DB_PASS=yourpassword
    DB_NAME=cargo_db
    REDIS_URL=redis://localhost:6379
    JWT_SECRET=supersecretkey
    ```

4.  **Run the server:**

    ```bash
    # For development
    npm run dev

    # For production
    npm start
    ```

## 🔮 Future Improvements

  - Dockerizing the application for easier deployment.
  - Integrating RabbitMQ for asynchronous notification services.
  - Adding unit tests with Jest.

-----

*Developed by [Samet Can Habalı](https://github.com/samethabali) - Computer Engineering Student @Marmara University*

```
```
