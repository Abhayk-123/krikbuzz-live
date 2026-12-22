
require("dotenv").config();

const axios = require("axios");

const cricketApi = axios.create({
    baseURL: process.env.CRICKET_API_BASE_URL,
    timeout: 15000,
    headers: {
        Authorization: `Bearer ${process.env.CRICKET_API_KEY}`
    }
});

module.exports = cricketApi;

