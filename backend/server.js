import express from "express";
import cors from "cors";
import pkg from "pg";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }

//#region   user: "andreasguntoro",
//#region   host: "localhost",
//#region   database: "kompos",
//#region   password: "",
//#region   port: 5432,
});

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/lokasi", async (req, res) => {
  const result = await pool.query(`
    SELECT 
      l.id,
      l.nama_lokasi,
      l.latitude,
      l.longitude,
      l.kapasitas_max,
      k.nama_kelurahan,
      kc.nama_kecamatan,
      COALESCE(SUM(p.volume_kg),0) as terisi
    FROM lokasi_kompos l
    LEFT JOIN kelurahan k ON l.kelurahan_id = k.id
    LEFT JOIN kecamatan kc ON k.kecamatan_id = kc.id
    LEFT JOIN pengisian p ON l.id = p.lokasi_id
    GROUP BY l.id, k.nama_kelurahan, kc.nama_kecamatan
    ORDER BY kc.nama_kecamatan, k.nama_kelurahan
  `);

  res.json(result.rows);
});

app.get("/api/kecamatan", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM kecamatan ORDER BY nama_kecamatan"
  );
  res.json(result.rows);
});

app.get("/api/kelurahan/:id", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM kelurahan WHERE kecamatan_id = $1 ORDER BY nama_kelurahan",
    [req.params.id]
  );
  res.json(result.rows);
});

app.post("/api/lokasi", async (req, res) => {
  const { nama_lokasi, latitude, longitude, kapasitas_max } = req.body;

  await pool.query(
    "INSERT INTO lokasi_kompos (nama_lokasi, latitude, longitude, kapasitas_max) VALUES ($1,$2,$3,$4)",
    [nama_lokasi, latitude, longitude, kapasitas_max]
  );

  res.send("OK");
});

app.post("/api/pengisian", async (req, res) => {
  const { lokasi_id, volume_kg, jenis_sampah, petugas } = req.body;

  await pool.query(
    "INSERT INTO pengisian (lokasi_id, tanggal, volume_kg, jenis_sampah, petugas) VALUES ($1, NOW(), $2, $3, $4)",
    [lokasi_id, volume_kg, jenis_sampah, petugas]
  );

  res.send("OK");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Backend jalan di port ${PORT}`);
});
