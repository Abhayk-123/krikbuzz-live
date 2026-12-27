
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const {
    getMatches,
    getMatchDetails,
    getScorecard,
    getDeliveries
} = require("../services/cricketService");

const {
    saveMatchesToDatabase
} = require("../services/matchStorageService");

// Get cricket matches and save them in PostgreSQL
router.get("/", async (req, res) => {
    try {
        const payload = await getMatches();

        const matches = Array.isArray(payload)
            ? payload
            : payload.data || payload.matches || [];

        if (!Array.isArray(matches)) {
            throw new Error("Unexpected cricket API response format");
        }

        await saveMatchesToDatabase(matches);
            const io = req.app.get("io");

io.emit("matches_updated", {
    message: "Cricket matches have been updated!",
    timestamp: new Date()
});
        res.status(200).json(payload);

    } catch (error) {
        console.error("Matches API error:", error.message);

        res.status(error.response?.status || 500).json({
            error: "Unable to fetch and store matches",
            details: error.response?.data || error.message
        });
    }
});

// Get one cricket match
// Get stored matches directly from PostgreSQL
router.get("/stored", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM matches
             ORDER BY updated_at DESC`
        );

        res.status(200).json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });

    } catch (error) {
        console.error("Database matches error:", error.message);

        res.status(500).json({
            error: "Unable to retrieve stored matches"
        });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const match = await getMatchDetails(req.params.id);
        res.status(200).json(match);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            error: "Unable to fetch match",
            details: error.response?.data || error.message
        });
    }
});

// Get match scorecard
router.get("/:id/scorecard", async (req, res) => {
    try {
        const scorecard = await getScorecard(req.params.id);
        res.status(200).json(scorecard);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            error: "Unable to fetch scorecard",
            details: error.response?.data || error.message
        });
    }
});
// Get ball-by-ball deliveries
router.get("/:id/deliveries", async (req, res) => {
    try {
        const deliveries = await getDeliveries(req.params.id);
        res.status(200).json(deliveries);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            error: "Unable to fetch ball-by-ball deliveries",
            details: error.response?.data || error.message
        });
    }
});

module.exports = router;
