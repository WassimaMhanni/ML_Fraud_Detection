const sqlite3 = require("sqlite3").verbose()

const db = new sqlite3.Database("fraud.db")

db.serialize(() => {

db.run(`
CREATE TABLE IF NOT EXISTS transactions (
id INTEGER PRIMARY KEY AUTOINCREMENT,
amount REAL,
v1 REAL,
v2 REAL,
fraud_prediction INTEGER
)
`)

})

module.exports = db