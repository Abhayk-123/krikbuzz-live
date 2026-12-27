const express = require("express");
const router = express.Router();

const {
    submitPrediction,
    getMyPredictions,
    submitOverResult,
    getLeaderboard
} = require("../controllers/predictionController");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

// Submit prediction (login required)
router.post("/", authenticateToken, submitPrediction);
// Admin submits actual over result
router.post(
    "/result",
    authenticateToken,
    requireAdmin,
    submitOverResult
);
// Get logged-in user's predictions
router.get("/my", authenticateToken, getMyPredictions);

// Public leaderboard
router.get("/leaderboard", getLeaderboard);
module.exports = router;