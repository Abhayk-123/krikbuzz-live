
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "krikbuzz_live",
    password: process.env.DB_PASSWORD,
    port: 5432,
});

pool.on("connect", () => {
    console.log("Connected to Krikbuzz Live PostgreSQL database");
});

pool.on("error", (err) => {
    console.error("Unexpected PostgreSQL error:", err);
});

module.exports = pool;
