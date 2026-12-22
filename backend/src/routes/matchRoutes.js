
const express = require("express");
const router = express.Router();

const {
    getMatches,
    getMatchDetails,
    getScorecard
} = require("../services/cricketService");

// Get cricket matches
router.get("/", async (req, res) => {
    try {
        const matches = await getMatches();
        res.status(200).json(matches);
    } catch (error) {
        console.error("Matches API error:", error.message);
        res.status(error.response?.status || 500).json({
            error: "Unable to fetch matches",
            details: error.response?.data || error.message
        });
    }
});

// Get one match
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

module.exports = router;

