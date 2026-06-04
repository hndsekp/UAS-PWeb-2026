const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const Joi = require("joi");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const multer = require("multer");
const path = require("path");

const app = express();
const port = 3000;

/* ======================
   MIDDLEWARE
====================== */
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

/* ======================
   DATABASE
====================== */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "db_aset",
});

db.connect((err) => {
  if (err) {
    console.error("DB Error:", err);
    return;
  }

  console.log("Database connected");
});

/* ======================
   ERROR HANDLER
====================== */
const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.isJoi) {
    return res.status(400).json({
      message: err.details[0].message,
    });
  }

  res.status(500).json({
    message: err.message || "Server Error",
  });
};

/* ======================
   HELPER
====================== */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/* ======================
   AUTH CONFIG
====================== */
const SECRET_KEY = "SECRET123";

/* ======================
   MULTER CONFIG
====================== */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
});

/* ======================
   AUTH MIDDLEWARE
====================== */
const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({
      message: "Token tidak ada",
    });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Token tidak valid",
    });
  }
};

/* ======================
   ROLE MIDDLEWARE
====================== */
const allowRoles = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    if (!roles.includes(userRole)) {
      return res.status(403).json({
        message: "Akses ditolak",
      });
    }

    next();
  };
};

/* ======================
   VALIDATION
====================== */
const assetSchema = Joi.object({
  nama_aset: Joi.string().required(),

  kategori_id: Joi.number().required(),

  harga: Joi.number().required(),

  status_operasional: Joi.string()
    .valid("aktif", "maintenance", "rusak")
    .required(),
});

/* ======================
   LOGIN
====================== */
app.post(
  "/api/login",

  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],

      async (err, results) => {
        if (err) throw err;

        if (results.length === 0) {
          return res.status(401).json({
            message: "User tidak ditemukan",
          });
        }

        const user = results[0];

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
          return res.status(401).json({
            message: "Password salah",
          });
        }

        db.query(
          `
          SELECT r.nama_role
          FROM roles r
          JOIN user_roles ur
            ON ur.role_id = r.id
          WHERE ur.user_id = ?
          `,
          [user.id],

          (err, roleResult) => {
            if (err) {
              console.error(err);

              return res.status(500).json({
                message: "DB error role",
              });
            }

            if (roleResult.length === 0) {
              return res.status(500).json({
                message: "User belum punya role",
              });
            }

            const role = roleResult[0].nama_role;

            const token = jwt.sign(
              {
                id: user.id,
                name: user.name,
                role: role,
              },
              SECRET_KEY,
              {
                expiresIn: "1d",
              },
            );

            res.json({
              token,
              role,
            });
          },
        );
      },
    );
  }),
);

/* ======================
   KATEGORI
====================== */
app.get(
  "/api/kategori",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    db.query(
      "SELECT id, nama_kategori FROM kategori",

      (err, results) => {
        if (err) throw err;

        res.json(results);
      },
    );
  }),
);

/* ======================
   ASSETS - READ
====================== */
app.get(
  "/api/assets",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    const query = `
      SELECT
        a.id,
        a.nama_aset,
        a.kategori_id,
        k.nama_kategori,
        a.harga,
        a.status_operasional
      FROM assets a
      LEFT JOIN kategori k
        ON a.kategori_id = k.id
    `;

    db.query(query, (err, results) => {
      if (err) throw err;

      res.json(results);
    });
  }),
);

/* ======================
   ASSETS - CREATE
====================== */
app.post(
  "/api/assets",

  authMiddleware,

  allowRoles("it_manager", "staff_it"),

  asyncHandler(async (req, res) => {
    const { error } = assetSchema.validate(req.body);

    if (error) throw error;

    const { nama_aset, kategori_id, harga, status_operasional } = req.body;

    db.query(
      `
      INSERT INTO assets
      (nama_aset, kategori_id, harga, status_operasional)
      VALUES (?, ?, ?, ?)
      `,

      [nama_aset, kategori_id, harga, status_operasional],

      (err) => {
        if (err) throw err;

        res.status(201).json({
          message: "Asset berhasil ditambahkan",
        });
      },
    );
  }),
);

/* ======================
   ASSETS - UPDATE
====================== */
app.put(
  "/api/assets/:id",

  authMiddleware,

  allowRoles("it_manager"),

  asyncHandler(async (req, res) => {
    const { error } = assetSchema.validate(req.body);

    if (error) throw error;

    const { id } = req.params;

    const { nama_aset, kategori_id, harga, status_operasional } = req.body;

    db.query(
      `
      UPDATE assets
      SET
        nama_aset = ?,
        kategori_id = ?,
        harga = ?,
        status_operasional = ?
      WHERE id = ?
      `,

      [nama_aset, kategori_id, harga, status_operasional, id],

      (err) => {
        if (err) throw err;

        res.json({
          message: "Asset berhasil diupdate",
        });
      },
    );
  }),
);

/* ======================
   ASSETS - DELETE
====================== */
app.delete(
  "/api/assets/:id",

  authMiddleware,

  allowRoles("it_manager"),

  asyncHandler(async (req, res) => {
    db.query(
      "DELETE FROM assets WHERE id = ?",
      [req.params.id],

      (err) => {
        if (err) throw err;

        res.json({
          message: "Asset berhasil dihapus",
        });
      },
    );
  }),
);

/* ======================
   PLACEMENTS - READ
====================== */
app.get(
  "/api/placements",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    const query = `
      SELECT
        p.id,
        p.asset_id,
        a.nama_aset,
        p.lokasi,
        p.tanggal,
        p.keterangan
      FROM placements p
      LEFT JOIN assets a
        ON p.asset_id = a.id
      ORDER BY p.tanggal DESC
    `;

    db.query(query, (err, results) => {
      if (err) throw err;

      res.json(results);
    });
  }),
);

/* ======================
   PLACEMENTS - CREATE
====================== */
app.post(
  "/api/placements",

  authMiddleware,

  allowRoles("it_manager", "staff_it"),

  asyncHandler(async (req, res) => {
    const { asset_id, lokasi, tanggal, keterangan } = req.body;

    db.query(
      `
      INSERT INTO placements
      (asset_id, lokasi, tanggal, keterangan)
      VALUES (?, ?, ?, ?)
      `,

      [asset_id, lokasi, tanggal, keterangan],

      (err) => {
        if (err) throw err;

        res.status(201).json({
          message: "Placement ditambahkan",
        });
      },
    );
  }),
);

/* ======================
   PLACEMENTS - UPDATE
====================== */
app.put(
  "/api/placements/:id",

  authMiddleware,

  allowRoles("it_manager"),

  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const { asset_id, lokasi, tanggal, keterangan } = req.body;

    db.query(
      `
      UPDATE placements
      SET
        asset_id = ?,
        lokasi = ?,
        tanggal = ?,
        keterangan = ?
      WHERE id = ?
      `,

      [asset_id, lokasi, tanggal, keterangan, id],

      (err) => {
        if (err) throw err;

        res.json({
          message: "Placement berhasil diupdate",
        });
      },
    );
  }),
);

/* ======================
   PLACEMENTS - DELETE
====================== */
app.delete(
  "/api/placements/:id",

  authMiddleware,

  allowRoles("it_manager"),

  asyncHandler(async (req, res) => {
    db.query(
      "DELETE FROM placements WHERE id = ?",
      [req.params.id],

      (err) => {
        if (err) throw err;

        res.json({
          message: "Placement berhasil dihapus",
        });
      },
    );
  }),
);

/* ======================
   MAINTENANCE - READ
====================== */
app.get(
  "/api/maintenance",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    const query = `
      SELECT
        m.id,
        m.asset_id,
        a.nama_aset,
        m.tanggal,
        m.biaya,
        m.deskripsi,
        m.status,
        m.gambar
      FROM maintenance m
      LEFT JOIN assets a
        ON m.asset_id = a.id
      ORDER BY m.tanggal DESC
    `;

    db.query(query, (err, results) => {
      if (err) throw err;

      res.json(results);
    });
  }),
);

/* ======================
   MAINTENANCE - CREATE
====================== */
app.post(
  "/api/maintenance",

  authMiddleware,

  allowRoles("it_manager", "staff_it"),

  upload.single("gambar"),

  asyncHandler(async (req, res) => {
    const { asset_id, tanggal, biaya, deskripsi, status } = req.body;

    const gambar = req.file ? req.file.filename : null;

    db.query(
      `
  INSERT INTO maintenance
  (asset_id, tanggal, biaya, deskripsi, status, gambar)
  VALUES (?, ?, ?, ?, ?, ?)
  `,

      [asset_id, tanggal, biaya, deskripsi, status, gambar],

      (err) => {
        if (err) throw err;

        res.status(201).json({
          message: "Maintenance ditambahkan",
        });
      },
    );
  }),
);

/* ======================
   MAINTENANCE - UPDATE
====================== */
app.put(
  "/api/maintenance/:id",

  authMiddleware,

  allowRoles("it_manager"),

  upload.single("gambar"),

  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const { asset_id, tanggal, biaya, deskripsi, status } = req.body;

    console.log("UPDATE MAINTENANCE:", {
      id,
      asset_id,
      tanggal,
      biaya,
      deskripsi,
      status,
      hasFile: !!req.file,
      fileName: req.file?.filename,
    });

    /* ======================
       CEK DATA LAMA
    ====================== */
    db.query(
      "SELECT gambar FROM maintenance WHERE id = ?",
      [id],

      (err, results) => {
        if (err) throw err;

        if (results.length === 0) {
          return res.status(404).json({
            message: "Data maintenance tidak ditemukan",
          });
        }

        /* ======================
           GAMBAR
        ====================== */
        let gambarLama = results[0].gambar;
        let gambarBaru = gambarLama;

        if (req.file) {
          gambarBaru = req.file.filename;
          console.log("NEW FILE UPLOADED:", gambarBaru);
        }

        /* ======================
           UPDATE DB
        ====================== */
        db.query(
          `
          UPDATE maintenance
          SET
            asset_id = ?,
            tanggal = ?,
            biaya = ?,
            deskripsi = ?,
            status = ?,
            gambar = ?
          WHERE id = ?
          `,

          [asset_id, tanggal, biaya, deskripsi, status, gambarBaru, id],

          (err) => {
            if (err) {
              console.error("DB UPDATE ERROR:", err);
              throw err;
            }

            console.log("MAINTENANCE UPDATED SUCCESS");

            res.json({
              message: "Maintenance berhasil diupdate",
            });
          },
        );
      },
    );
  }),
);

/* ======================
   MAINTENANCE - DELETE
====================== */
app.delete(
  "/api/maintenance/:id",

  authMiddleware,

  allowRoles("it_manager"),

  asyncHandler(async (req, res) => {
    db.query(
      "DELETE FROM maintenance WHERE id = ?",
      [req.params.id],

      (err) => {
        if (err) throw err;

        res.json({
          message: "Maintenance berhasil dihapus",
        });
      },
    );
  }),
);

/* ======================
   DASHBOARD - STATUS ASET
====================== */
app.get(
  "/api/dashboard/status-aset",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    const query = `
      SELECT
        status_operasional,
        COUNT(*) as total
      FROM assets
      GROUP BY status_operasional
    `;

    db.query(query, (err, results) => {
      if (err) throw err;

      const labels = results.map((r) => r.status_operasional);

      const data = results.map((r) => r.total);

      res.json({
        labels,

        datasets: [
          {
            label: "Status Aset",
            data,
          },
        ],
      });
    });
  }),
);

/* ======================
   DASHBOARD - MAINTENANCE
====================== */
app.get(
  "/api/dashboard/maintenance",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    const query = `
      SELECT
        DATE_FORMAT(tanggal, '%Y-%m') as bulan,
        COUNT(*) as total
      FROM maintenance
      GROUP BY bulan
      ORDER BY bulan ASC
    `;

    db.query(query, (err, results) => {
      if (err) throw err;

      const labels = results.map((r) => r.bulan);

      const data = results.map((r) => r.total);

      res.json({
        labels,

        datasets: [
          {
            label: "Jumlah Maintenance",
            data,
          },
        ],
      });
    });
  }),
);

/* ======================
   DASHBOARD - NILAI JUAL ASET
====================== */
app.get(
  "/api/dashboard/depresiasi",

  authMiddleware,

  allowRoles("it_manager", "staff_it", "auditor"),

  asyncHandler(async (req, res) => {
    const query = `
      SELECT
        nama_aset,
        harga,
        ROUND(harga * 0.75) as nilai_jual
      FROM assets
    `;

    db.query(query, (err, results) => {
      if (err) throw err;

      const labels = results.map((r) => r.nama_aset);

      const data = results.map((r) => r.nilai_jual);

      res.json({
        labels,

        datasets: [
          {
            label: "Nilai Jual Setelah Depresiasi",
            data,
          },
        ],
      });
    });
  }),
);

/* ======================
   ERROR HANDLER
====================== */
app.use(errorHandler);

/* ======================
   START SERVER
====================== */
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
