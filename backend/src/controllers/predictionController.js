const pool = require("../config/db");
// Submit a match prediction
async function submitPrediction(req, res) {
    try {
        const userId = req.user.id;

        const {
            matchId,
            innings,
            overNumber,
            bucket
        } = req.body;
        if (typeof matchId !== "string" || !matchId.trim()) {
    return res.status(400).json({
        message: "Valid match ID is required"
    });
}
            const validBuckets = ["0-5", "6-10", "11-15", "16+"];

if (!validBuckets.includes(bucket)) {
    return res.status(400).json({
        message: "Invalid prediction bucket"
    });
}
if (!Number.isInteger(innings) || innings < 1 || innings > 2) {
    return res.status(400).json({
        message: "Innings must be 1 or 2"
    });
}

if (!Number.isInteger(overNumber) || overNumber < 1 || overNumber > 50) {
    return res.status(400).json({
        message: "Invalid over number"
    });
}
        if (!matchId || !innings || overNumber === undefined || !bucket) {
            return res.status(400).json({
                message: "All prediction fields are required"
            });
        }

   const result = await pool.query(
    `INSERT INTO predictions
    (user_id, match_id, innings, over_number, bucket, points)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (user_id, match_id, innings, over_number)
    DO NOTHING
    RETURNING *`,
    [userId, matchId, innings, overNumber, bucket, 0]
);

if (result.rows.length === 0) {
    return res.status(409).json({
        message: "You have already predicted this over."
    });
}

res.status(201).json({
    message: "Prediction saved successfully",
    prediction: result.rows[0]
});

    } catch (error) {
        console.error("Prediction error:", error.message);

        res.status(500).json({
            message: "Unable to submit prediction"
        });
    }
}

// Get predictions of logged-in user
async function getMyPredictions(req, res) {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT *
             FROM predictions
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        res.status(200).json({
            predictions: result.rows
        });

    } catch (error) {
        console.error("Get predictions error:", error.message);

        res.status(500).json({
            message: "Unable to fetch predictions"
        });
    }
}

// Admin submits actual over result and awards points
async function submitOverResult(req, res) {
    const client = await pool.connect();

    try {
        const {
            matchId,
            innings,
            overNumber,
            totalRuns
        } = req.body;

        if (typeof matchId !== "string" || !matchId.trim()) {
            return res.status(400).json({
                message: "Valid match ID is required"
            });
        }

        if (!Number.isInteger(innings) || innings < 1 || innings > 2) {
            return res.status(400).json({
                message: "Innings must be 1 or 2"
            });
        }

        if (!Number.isInteger(overNumber) || overNumber < 1 || overNumber > 50) {
            return res.status(400).json({
                message: "Invalid over number"
            });
        }

        if (!Number.isInteger(totalRuns) || totalRuns < 0) {
            return res.status(400).json({
                message: "Total runs must be a non-negative integer"
            });
        }

        const actualBucket =
            totalRuns <= 5 ? "0-5" :
            totalRuns <= 10 ? "6-10" :
            totalRuns <= 15 ? "11-15" : "16+";

        await client.query("BEGIN");

        await client.query(
            `INSERT INTO over_results
             (match_id, innings, over_number, total_runs, entered_by)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (match_id, innings, over_number)
             DO UPDATE SET
                total_runs = EXCLUDED.total_runs,
                entered_by = EXCLUDED.entered_by`,
            [matchId.trim(), innings, overNumber, totalRuns, req.user.id]
        );

        const scoringResult = await client.query(
            `UPDATE predictions
             SET points = CASE
                WHEN bucket = $4 THEN 10
                ELSE 0
             END
             WHERE match_id = $1
               AND innings = $2
               AND over_number = $3
             RETURNING id, user_id, bucket, points`,
            [matchId.trim(), innings, overNumber, actualBucket]
        );

        await client.query("COMMIT");

        res.status(200).json({
            message: "Over result saved and predictions scored successfully",
            actualRuns: totalRuns,
            actualBucket,
            predictionsScored: scoringResult.rowCount,
            results: scoringResult.rows
        });

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Over result error:", error.message);

        res.status(500).json({
            message: "Unable to save over result"
        });
    } finally {
        client.release();
    }
}

// Get leaderboard rankings
async function getLeaderboard(req, res) {
    try {
        const result = await pool.query(`
            SELECT
                u.id,
                u.name,
                COALESCE(SUM(p.points), 0)::INTEGER AS total_points,
                COUNT(p.id) FILTER (
                    WHERE p.points > 0
                )::INTEGER AS correct_predictions,
                COUNT(p.id)::INTEGER AS total_predictions
            FROM users u
            LEFT JOIN predictions p
                ON u.id = p.user_id
            GROUP BY u.id, u.name
            ORDER BY
                total_points DESC,
                correct_predictions DESC,
                u.name ASC
        `);

        res.status(200).json({
            success: true,
            leaderboard: result.rows.map((player, index) => ({
                rank: index + 1,
                ...player
            }))
        });

    } catch (error) {
        console.error("Leaderboard error:", error.message);

        res.status(500).json({
            message: "Unable to fetch leaderboard"
        });
    }
}
module.exports = {
    submitPrediction,
    getMyPredictions,
    submitOverResult,
    getLeaderboard
};