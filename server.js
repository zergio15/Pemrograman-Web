
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.TMDB_API_KEY;

// Menampilkan file website
app.use(express.static(__dirname));

// Fungsi untuk menghubungkan ke TMDB
async function tmdbRequest(endpoint) {
    if (!API_KEY) {
        throw new Error("Token TMDB tidak ditemukan di file .env");
    }

    const response = await fetch(
        `https://api.themoviedb.org/3${endpoint}`,
        {
            headers: {
                Authorization: `Bearer ${API_KEY}`,
                accept: "application/json"
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(
            data.status_message || "Gagal mengambil data dari TMDB"
        );

        error.status = response.status;
        error.detail = data;

        throw error;
    }

    return data;
}

// Tes server
app.get("/api/test", (req, res) => {
    res.json({
        status: "BERHASIL",
        pesan: "Server MovieFlix aktif"
    });
});

// 1. Daftar film populer
app.get("/api/movies", async (req, res) => {
    try {
        const data = await tmdbRequest(
            "/movie/popular?language=id-ID&page=1"
        );

        res.json(data);

    } catch (error) {
        console.error("ERROR MOVIES:", error.message);

        res.status(error.status || 500).json({
            message: error.message,
            detail: error.detail || null
        });
    }
});

// 2. Pencarian film
app.get("/api/search", async (req, res) => {
    try {
        const query = req.query.query;

        if (!query || !query.trim()) {
            return res.status(400).json({
                message: "Masukkan judul film"
            });
        }

        const data = await tmdbRequest(
            `/search/movie?query=${encodeURIComponent(query.trim())}&language=id-ID&page=1`
        );

        res.json(data);

    } catch (error) {
        console.error("ERROR SEARCH:", error.message);

        res.status(error.status || 500).json({
            message: error.message,
            detail: error.detail || null
        });
    }
});

// 3. Detail film berdasarkan ID
app.get("/api/movies/:id", async (req, res) => {
    try {
        const movieId = req.params.id;

        if (!/^\d+$/.test(movieId)) {
            return res.status(400).json({
                message: "ID film tidak valid"
            });
        }

        const data = await tmdbRequest(
            `/movie/${movieId}?language=id-ID`
        );

        res.json(data);

    } catch (error) {
        console.error("ERROR DETAIL:", error.message);

        res.status(error.status || 500).json({
            message: error.message,
            detail: error.detail || null
        });
    }
});

// Menjalankan server
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("MOVIEFLIX BERHASIL DIJALANKAN");
    console.log(`http://localhost:${PORT}`);
    console.log("Token TMDB terbaca:", !!API_KEY);
    console.log("--------------------------------");
});
