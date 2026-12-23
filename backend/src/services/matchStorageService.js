
const pool = require("../config/db");

// Save or update real cricket matches in PostgreSQL
async function saveMatchesToDatabase(matches) {
    if (!Array.isArray(matches)) {
        throw new Error("Matches must be an array");
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (const match of matches) {
            if (!match.id || !Array.isArray(match.teams) || match.teams.length < 2) {
                continue;
            }

            const teamA = match.teams[0].name;
            const teamB = match.teams[1].name;

            const status = match.result ? "completed" : "upcoming";

            const score = {
                innings: match.innings || [],
                result: match.result || null
            };

            await client.query(
                `INSERT INTO matches
                    (id, provider_match_id, team_a, team_b, status, score, match_info, updated_at)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
                 ON CONFLICT (id)
                 DO UPDATE SET
                    team_a = EXCLUDED.team_a,
                    team_b = EXCLUDED.team_b,
                    status = EXCLUDED.status,
                    score = EXCLUDED.score,
                    match_info = EXCLUDED.match_info,
                    updated_at = NOW()`,
                [
                    match.id,
                    match.id,
                    teamA,
                    teamB,
                    status,
                    JSON.stringify(score),
                    JSON.stringify(match)
                ]
            );
        }

        await client.query("COMMIT");
        return true;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
}

module.exports = { saveMatchesToDatabase };
