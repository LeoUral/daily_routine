const path = require("path");
require("dotenv").config();

const express = require("express");
const { default: helmet } = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const router = require("./src/routes/router");

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут (исправлено: было 600)
  max: 100, // max 100 request from this IP
  message: "Too many requests from this IP",
});

// Порядок middleware
// 1. CORS
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? ["https://mysite.ru"]
        : ["http://localhost:5000", "http://localhost:3000"],
    credentials: true,
    optionsSuccessStatus: 200,
    methods: "GET,HEAD,PUT,POST,PATCH,DELETE,OPTIONS",
    allowedHeaders: "Content-Type, Authorization, X-Requested-With",
  })
);

// 2. Helmet (упрощенный вариант)
app.use(
  helmet({
    contentSecurityPolicy: false, // временно отключите
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// 3. Rate limiter (после helmet)
app.use(limiter);

// 4. Парсеры тела запроса
app.use(express.json({ limit: "10mb" })); // Так правильно!
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 5. Статические файлы (если нужно)
// app.use(express.static("public"));

// 6. Проверка AUTH middleware
app.use("/api/v1/auth", async (req, res, next) => {
  try {
    console.log(`>> проверка AUTH: .../api/v1/auth${req.path}`);
    // Здесь должна быть логика проверки аутентификации
    // Например:
    // const token = req.headers.authorization?.split(' ')[1];
    // if (!token) return res.status(401).json({ error: 'No token provided' });

    // const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // req.userId = decoded.userId;

    req.userId = "123"; // test

    next();
  } catch (err) {
    console.log(`Ошибка проверки cookie: `, err);
    res.status(401).json({ error: "Unauthorized" });
  }
});

// 7. API маршруты
app.use("/api/v1/auth", router);

// 8. Обработка 404 (для несуществующих маршрутов)
app.use((req, res, next) => {
  res.status(404).json({ error: "Route not found" });
});

// 9. Error handling (должен быть последним!)
app.use((err, req, res, next) => {
  console.error(`ERROR: `, err.stack);

  // Определяем статус ошибки
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong";

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Secure server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
