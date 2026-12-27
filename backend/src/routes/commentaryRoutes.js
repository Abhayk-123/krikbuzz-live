
const express = require("express");
const router = express.Router();

const {
    generateCommentary,
    askMatchAI
} = require("../services/aiCommentaryService");

// AI Cricket Commentary
router.post("/", async (req, res) => {
    try {
        const { matchData } = req.body;

        if (!matchData || typeof matchData !== "object") {
            return res.status(400).json({
                message: "Valid match data is required"
            });
        }

        const commentary = await generateCommentary(matchData);

        res.status(200).json({
            success: true,
            commentary
        });

    } catch (error) {
        console.error("AI commentary error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to generate AI commentary"
        });
    }
});

// Ask Match AI
router.post("/ask", async (req, res) => {
    try {
        const { matchData, question } = req.body;

        if (!matchData || typeof matchData !== "object" || Array.isArray(matchData)) {
            return res.status(400).json({
                message: "Valid match data is required"
            });
        }

        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.trim().length > 500
        ) {
            return res.status(400).json({
                message: "Question must contain 1-500 characters"
            });
        }

        const answer = await askMatchAI(
            matchData,
            question.trim()
        );

        res.status(200).json({
            success: true,
            answer
        });

    } catch (error) {
        console.error("Ask Match AI error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to answer your question"
        });
    }
});

module.exports = router;
