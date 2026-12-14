# 🛒 SmartShop – Full Stack E-Commerce Application

SmartShop is a full-stack e-commerce web application developed using React.js and Spring Boot. It allows customers to browse products, manage their shopping cart, place orders, and track their purchases. It also provides a dedicated Seller Dashboard for managing products, inventory, and orders.

🔗 **Live Demo:** https://smart-shop-kappa-two.vercel.app

---

## ✨ Features

- User Registration and Login with JWT Authentication
- Google OAuth2 Authentication
- Role-based Access for Customers and Sellers
- Product Browsing, Searching and Filtering
- Shopping Cart and Checkout
- Seller Dashboard for Product and Inventory Management
- Product Offers and Discount Coupons
- Customer Reviews and Ratings
- User Profile Management
- Cloudinary Image Upload and Storage

---

## 🧰 Tech Stack

| Part | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Java, Spring Boot |
| ORM | Hibernate, Spring Data JPA |
| Security | Spring Security, JWT, OAuth2 |
| Database | MySQL (TiDB Cloud) |
| Image Storage | Cloudinary |
| Build Tool | Maven |
| Backend Deployment | Render |
| Frontend Deployment | Vercel |
| Version Control | Git, GitHub |

---

## 📁 Project Structure

```text
SmartShop/
│
├── Backend/
│   ├── src/
│   ├── pom.xml
│   └── application.properties
│
├── Frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## 🚀 How to Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/shubhamdhadse0827-cmd/SmartShop.git

cd SmartShop
```

### 2. Start the Backend

```bash
cd Backend

mvn spring-boot:run
```

Configure the required database credentials, JWT secret, Google OAuth2 credentials, and Cloudinary credentials before starting the backend.

**Backend runs on:**

```text
http://localhost:8080
```

### 3. Start the Frontend

Open a new terminal:

```bash
cd Frontend

npm install

npm run dev
```

**Frontend runs on:**

```text
http://localhost:5173
```

---

## 🔑 Environment Variables

Configure the following properties in your backend `application.properties` file.

### Backend Configuration

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://<HOST>:<PORT>/<DATABASE>
spring.datasource.username=<DB_USERNAME>
spring.datasource.password=<DB_PASSWORD>

# JWT Configuration
jwt.secret=<YOUR_SECRET_KEY>

# Google OAuth2 Configuration
spring.security.oauth2.client.registration.google.client-id=<GOOGLE_CLIENT_ID>
spring.security.oauth2.client.registration.google.client-secret=<GOOGLE_CLIENT_SECRET>

# Cloudinary Configuration
cloudinary.cloud-name=<CLOUDINARY_CLOUD_NAME>
cloudinary.api-key=<CLOUDINARY_API_KEY>
cloudinary.api-secret=<CLOUDINARY_API_SECRET>
```

### Frontend Configuration

Create a `.env` file inside the `Frontend` directory.

```env
VITE_API_BASE_URL=http://localhost:8080
```

> **Note:** Never push real passwords, API keys, API secrets, or JWT secrets to GitHub.

---

## ☁️ Cloud Services

| Service | Purpose |
|---|---|
| TiDB Cloud | Cloud Database |
| Cloudinary | Product and Profile Image Storage |
| Render | Backend Deployment |
| Vercel | Frontend Deployment |
| Google OAuth2 | Google Authentication |

---

## 👨‍💻 Author

**Shubham Dhadse**

Java Backend Developer

- **GitHub:** https://github.com/shubhamdhadse0827-cmd
- **Project Repository:** https://github.com/shubhamdhadse0827-cmd/SmartShop
