const express = require("express")
const axios = require("axios")
const db = require("./database")

const app = express()

app.use(express.json())
app.use(express.static("public"))

app.post("/predict", async (req,res)=>{

try{
const amountInput = Number(req.body.amount)
const timeInput = Number(req.body.time)
const isInternationalInput = Number(req.body.isInternational)
const distanceFromHomeInput = Number(req.body.distanceFromHome)
const minutesSinceLastTxnInput = Number(req.body.minutesSinceLastTxn)
const txCount24hInput = Number(req.body.txCount24h)

let features = req.body.features

if (!Array.isArray(features)) {
if ([amountInput, timeInput, isInternationalInput, distanceFromHomeInput, minutesSinceLastTxnInput, txCount24hInput].some(Number.isNaN)) {
return res.status(400).json({ error: "Invalid numeric input" })
}

// Model order: Time, V1..V28, Amount
features = Array(30).fill(0)
features[0] = timeInput
features[1] = isInternationalInput
features[2] = distanceFromHomeInput
features[3] = minutesSinceLastTxnInput
features[4] = txCount24hInput
features[29] = amountInput
}

const numericFeatures = features.map((value) => Number(value))
if (numericFeatures.some(Number.isNaN)) {
return res.status(400).json({ error: "All features must be numeric" })
}

const response = await axios.post(
"http://127.0.0.1:8000/predict",
{features:numericFeatures}
)

const mlFraud = Number(response.data.fraud) === 1 ? 1 : 0
const amount = numericFeatures.length >= 30 ? numericFeatures[29] : numericFeatures[0]
const v1 = numericFeatures.length >= 2 ? numericFeatures[1] : null
const v2 = numericFeatures.length >= 3 ? numericFeatures[2] : null

// Demo business score to avoid "always legitimate" behavior with a mismatched model.
let riskScore = 0
if (!Number.isNaN(amountInput) && amountInput > 1500) riskScore += 2
if (!Number.isNaN(isInternationalInput) && isInternationalInput === 1 && !Number.isNaN(amountInput) && amountInput > 300) riskScore += 2
if (!Number.isNaN(distanceFromHomeInput) && distanceFromHomeInput > 100) riskScore += 1
if (!Number.isNaN(minutesSinceLastTxnInput) && minutesSinceLastTxnInput < 2) riskScore += 1
if (!Number.isNaN(txCount24hInput) && txCount24hInput > 20) riskScore += 1
const heuristicFraud = riskScore >= 4 ? 1 : 0
const fraud = Math.max(mlFraud, heuristicFraud)

db.run(
"INSERT INTO transactions(amount,v1,v2,fraud_prediction) VALUES(?,?,?,?)",
[amount,v1,v2,fraud]
)

res.json({fraud, mlFraud, heuristicFraud, riskScore})

}catch(error){
const status = error.response?.status || 500
const detail = error.response?.data?.detail || "error"
res.status(status).json({ error: detail })

}

})

app.listen(3000, ()=>{

console.log("Server running on port 3000")

})
