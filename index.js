// import express from "express";
// import cors from "cors";
// const multer = require("multer");
// const { CloudinaryStorage } = require("multer-storage-cloudinary");
// const cloudinary = require("cloudinary").v2;
// const app = express();
// const port = 5000;
// import { Pool } from "pg";
// app.use(express.json());
// app.use(cors());

// const pool = new Pool({
//   connectionString: "postgresql://neondb_owner:npg_OfzDscWG3C8V@ep-dark-breeze-amt0avzy-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
// });


// cloudinary.config({
//   cloud_name: "drrthis4q",
//   api_key: "975743381927152",
//   api_secret: "lm7CswFi4E9gVEnVgQIuyxaHXuk",
// });

// // storage
// const storage = new CloudinaryStorage({
//   cloudinary: cloudinary,
//   params: {
//     folder: "gallery",
//     allowed_formats: ["jpg", "png", "jpeg", "webp"],
//   },
// });

// const upload = multer({ storage });

// app.get("/gallery", async (req, res) => {
//   try {
//     const result = await pool.query(
//       "SELECT * FROM x_gallery ORDER BY uploaded_date DESC"
//     );

//     res.json(result.rows);
//   } catch (error) {
//     res.status(500).json({ error: "Failed to fetch data" });
//   }
// });

// app.post("/upload", upload.single("image"), (req, res) => {
//   try {
//     res.json({
//       success: true,
//       imageUrl: req.file.path,
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });




// app.get('/', (req, res) => {
//   res.send('Hello World!')
// })


// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`)
// })


import express from "express";
import cors from "cors";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";
import { Pool } from "pg";

const app = express();
const port = 5000;

app.use(express.json());
app.use(cors());


// -------------------- DB --------------------
const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_OfzDscWG3C8V@ep-dark-breeze-amt0avzy-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});


// -------------------- CLOUDINARY --------------------
cloudinary.config({
  cloud_name: "drrthis4q",
  api_key: "975743381927152",
  api_secret: "fNwXfJCwJ4BztkApLYz8Soypxsc",
});


// -------------------- STORAGE --------------------
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "gallery",
    allowed_formats: ["jpg", "png", "jpeg", "webp"],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});


// -------------------- ROUTES --------------------

// test
app.get("/", (req, res) => {
  res.send("Server running 🚀");
});


// GET gallery
app.get("/gallery", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM x_gallery ORDER BY uploaded_date DESC"
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch data" });
  }
});


// UPLOAD (Cloudinary + DB)
app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const imageUrl = req.file.path;
    const caption = req.body.caption;
    const uploaded_date = req.body.uploaded_date || new Date();

    const result = await pool.query(
      "INSERT INTO x_gallery (image, caption, uploaded_date) VALUES ($1, $2, $3) RETURNING *",
      [imageUrl, caption, uploaded_date]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// -------------------- START --------------------
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});