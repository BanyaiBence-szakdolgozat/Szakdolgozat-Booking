const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = "127.0.0.1";

const MONGO_URI = "mongodb://127.0.0.1:27017/Booking";

const SERVICES = ["Hajvágás", "Masszázs", "Manikűr"];

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const adminTokens = new Set();

mongoose.set("bufferCommands", false);
mongoose.set("autoCreate", false);
mongoose.set("autoIndex", false);

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  }),
);

const AppointmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  date: { type: Date, required: true },
  service: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

AppointmentSchema.index({ date: 1, service: 1 }, { unique: true });

const Appointment =
  mongoose.models.Appointment ||
  mongoose.model("Appointment", AppointmentSchema);

let bookingIndexReady = false;

app.use("/api/appointments", (req, res, next) => {
  if (["POST", "PUT"].includes(req.method) && !bookingIndexReady) {
    return res.status(503).json({
      error: "Az adatbázis előkészítése folyamatban van.",
    });
  }

  next();
});

function validateAppointment(body) {
  const data = body || {};
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const service = typeof data.service === "string" ? data.service.trim() : "";
  const date = new Date(data.date);

  if (!name) return { error: "A név megadása kötelező." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "Érvénytelen email cím." };
  if (!data.date || Number.isNaN(date.getTime()))
    return { error: "Érvénytelen dátum." };
  if (!SERVICES.includes(service)) return { error: "Ismeretlen szolgáltatás." };

  return { value: { name, email, date, service } };
}

function requireAdmin(req, res, next) {
  const header = req.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!adminTokens.has(token)) {
    return res
      .status(401)
      .json({ error: "Nincs jogosultság. Jelentkezzen be az admin oldalon." });
  }
  next();
}

app.get("/api/health", async (req, res) => {
  if (mongoose.connection.readyState !== 1 || !bookingIndexReady) {
    return res.status(503).json({
      status: "unavailable",
      database: "disconnected",
    });
  }
  try {
    await mongoose.connection.db.admin().ping();
    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    res.status(503).json({
      status: "unavailable",
      database: "disconnected",
    });
  }
});

app.post("/api/login", (req, res) => {
  const password = req.body && req.body.password;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Hibás jelszó." });
  }
  const token = crypto.randomBytes(24).toString("hex");
  adminTokens.add(token);
  res.json({ token });
});

app.post("/api/logout", requireAdmin, (req, res) => {
  adminTokens.delete(req.get("Authorization").slice(7));
  res.json({ message: "Kijelentkezve" });
});

app.post("/api/appointments", async (req, res) => {
  const { error, value } = validateAppointment(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  if (value.date.getTime() <= Date.now()) {
    return res.status(400).json({
      error: "Csak jövőbeli időpontra lehet foglalni.",
    });
  }
  try {
    const saved = await new Appointment(value).save();
    console.log("Mentés sikeres:", saved._id.toString());
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Ez az időpont már foglalt a kiválasztott szolgáltatásra.",
      });
    }
    console.error("Hiba mentéskor:", error.message);
    res.status(503).json({
      error: "Az adatbázis jelenleg nem érhető el.",
    });
  }
});

app.get("/api/appointments", requireAdmin, async (req, res) => {
  try {
    const list = await Appointment.find().sort({ date: 1 });
    res.json(list);
  } catch (err) {
    console.error("Hiba lekérdezéskor:", err.message);
    res.status(503).json({ error: "Az adatbázis jelenleg nem érhető el" });
  }
});

app.put("/api/appointments/:id", requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      error: "Érvénytelen azonosító.",
    });
  }
  const { error, value } = validateAppointment(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  try {
    const existing = await Appointment.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        error: "Nem található ilyen azonosítójú foglalás.",
      });
    }
    const dateChanged = existing.date.getTime() !== value.date.getTime();

    if (dateChanged && value.date.getTime() <= Date.now()) {
      return res.status(400).json({
        error: "A foglalás nem helyezhető át múltbeli időpontra.",
      });
    }

    const updated = await Appointment.findByIdAndUpdate(req.params.id, value, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({
        error: "Nem található ilyen azonosítójú foglalás.",
      });
    }

    console.log("Sikeres módosítás:", updated._id.toString());
    res.json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Ez az időpont már foglalt a kiválasztott szolgáltatásra.",
      });
    }
    console.error("Hiba módosításkor:", error.message);
    res.status(503).json({
      error: "Az adatbázis jelenleg nem érhető el.",
    });
  }
});

app.delete("/api/appointments/:id", requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Érvénytelen azonosító." });
  }

  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res
        .status(404)
        .json({ error: "Nem található ilyen azonosítójú foglalás." });

    console.log("Sikeres törlés:", deleted._id.toString());
    res.json({ message: "Sikeresen törölve", deletedID: deleted._id });
  } catch (err) {
    console.error("Hiba törléskor:", err.message);
    res.status(503).json({ error: "Az adatbázis jelenleg nem érhető el." });
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({
    error: "Nem létező API-végpont.",
  });
});

const CLIENT_BUILD = path.join(__dirname, "..", "client", "build");

const INDEX_FILE = path.join(CLIENT_BUILD, "index.html");

if (fs.existsSync(INDEX_FILE)) {
  app.use(express.static(CLIENT_BUILD));

  app.use((req, res, next) => {
    if (req.method === "GET" && req.accepts("html")) {
      return res.sendFile(INDEX_FILE);
    }

    next();
  });
} else {
  app.get("/", (req, res) => {
    res.send("A backend fut.");
  });
}

const RETRY_DELAY_MS = 5000;

async function connectWithRetry() {
  while (mongoose.connection.readyState !== 1) {
    try {
      await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 3000,
        heartbeatFrequencyMS: 2000,
      });

      console.log("MongoDB csatlakoztatva.");
      break;
    } catch (error) {
      console.error("Az adatbázis nem érhető el:", error.message);
      console.log("Újrapróbálkozás 5 másodperc múlva.");
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
  await mongoose.connection.db
    .collection(Appointment.collection.name)
    .createIndex({ date: 1, service: 1 }, { unique: true });
  bookingIndexReady = true;
  console.log("Az adatbázisindexek rendelkezésre állnak.");
}

mongoose.connection.on("disconnected", () => {
  console.warn("Megszakadt az adatbázis-kapcsolat.");
});

mongoose.connection.on("reconnected", () => {
  console.log("Az adatbázis újracsatlakoztatva.");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB hiba:", error.message);
});

const startServer = () => {
  const server = app.listen(PORT, HOST, () => {
    console.log(`Szerver fut: http://${HOST}:${PORT}`);

    connectWithRetry().catch((error) => {
      console.error("Az adatbázis előkészítése sikertelen:", error.message);
      process.exit(1);
    });
  });

  server.on("error", (error) => {
    console.error("Szerverhiba:", error.message);
    process.exit(1);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = { app, validateAppointment };
