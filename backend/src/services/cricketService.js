
const cricketApi = require("../config/cricketApi");

async function getMatches() {
    const response = await cricketApi.get("/v1/matches", {
        params: { limit: 100 }
    });

    return response.data;
}

async function getMatchDetails(matchId) {
    const response = await cricketApi.get(`/v1/matches/${matchId}`);
    return response.data;
}

async function getScorecard(matchId) {
    const response = await cricketApi.get(
        `/v1/matches/${matchId}/scorecard`
    );

    return response.data;
}
async function getDeliveries(matchId) {
    const response = await cricketApi.get(
        `/v1/matches/${matchId}/deliveries`
    );

    return response.data;
}

module.exports = {
    getMatches,
    getMatchDetails,
    getScorecard,
    getDeliveries
};
