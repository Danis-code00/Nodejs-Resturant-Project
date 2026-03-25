<<<<<<< HEAD
# 🍔 Food Ordering App — REST API

A backend REST API for a food ordering application built with Node.js, Express, and MongoDB Atlas.

---

## 🛠 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **Auth:** JWT (JSON Web Tokens)
- **Middleware:** Morgan, CORS, dotenv

---

## ✨ Features

- User authentication (register/login with JWT)
- User profile management
- Restaurant listings
- Food category management
- Food item listings
- RESTful API structure

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Danis-code00/Nodejs-Resturant-Project.git
cd Nodejs-Resturant-Project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
PORT=8080
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### 4. Run the server

```bash
# Development
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:8080`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| `*` | `/api/v1/test` | Test routes |
| `*` | `/api/v1/auth` | Register & Login |
| `*` | `/api/v1/user` | User management |
| `*` | `/api/v1/resturants` | Restaurant routes |
| `*` | `/api/v1/category` | Food categories |
| `*` | `/api/v1/food` | Food items |

---

## 📁 Folder Structure

```
food-app/
├── config/
│   └── db.js           # MongoDB connection
├── controllers/        # Route logic
├── models/             # Mongoose schemas
├── routes/             # Express routers
├── middlewares/        # Custom middleware
├── .env                # Environment variables (not committed)
├── .gitignore
├── server.js           # Entry point
└── package.json
```

---

## 🔐 Environment Variables

| Key | Description |
|-----|-------------|
| `PORT` | Port the server runs on (default: 8080) |
| `MONGO_URL` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for JWT token signing |

---

## 👤 Author

**Danis Rai**  
[GitHub](https://github.com/Danis-code00)
=======
# 🍔 Food Ordering App — REST API

A backend REST API for a food ordering application built with Node.js, Express, and MongoDB Atlas.

---

## 🛠 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **Auth:** JWT (JSON Web Tokens)
- **Middleware:** Morgan, CORS, dotenv

---

## ✨ Features

- User authentication (register/login with JWT)
- User profile management
- Restaurant listings
- Food category management
- Food item listings
- RESTful API structure

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Danis-code00/Nodejs-Resturant-Project.git
cd Nodejs-Resturant-Project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
PORT=8080
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### 4. Run the server

```bash
# Development
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:8080`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| `*` | `/api/v1/test` | Test routes |
| `*` | `/api/v1/auth` | Register & Login |
| `*` | `/api/v1/user` | User management |
| `*` | `/api/v1/resturants` | Restaurant routes |
| `*` | `/api/v1/category` | Food categories |
| `*` | `/api/v1/food` | Food items |

---

## 📁 Folder Structure

```
food-app/
├── config/
│   └── db.js           # MongoDB connection
├── controllers/        # Route logic
├── models/             # Mongoose schemas
├── routes/             # Express routers
├── middlewares/        # Custom middleware
├── .env                # Environment variables (not committed)
├── .gitignore
├── server.js           # Entry point
└── package.json
```

---

## 🔐 Environment Variables

| Key | Description |
|-----|-------------|
| `PORT` | Port the server runs on (default: 8080) |
| `MONGO_URL` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for JWT token signing |

---

## 👤 Author

**Danis Rai**  
[GitHub](https://github.com/Danis-code00)
>>>>>>> d7d860b (complete  v1)
