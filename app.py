from fastapi import FastAPI, HTTPException, Body
import joblib
import numpy as np
from typing import Any

app = FastAPI()

model = joblib.load("fraud_model.pkl")
EXPECTED_FEATURES = int(getattr(model, "n_features_in_", 0) or 0)

@app.get("/")
def root():
    return {
        "message": "API active. Utilise POST /predict.",
        "expected_features": EXPECTED_FEATURES,
    }


@app.post("/predict")
def predict(data: Any = Body(...)):
    values = None

    if isinstance(data, dict):
        if "features" in data:
            values = data["features"]
        else:
            keys = ("amount", "v1", "v2")
            if not all(k in data for k in keys):
                raise HTTPException(
                    status_code=400,
                    detail="JSON object must contain amount, v1, v2 or a features list",
                )
            values = [data["amount"], data["v1"], data["v2"]]
    elif isinstance(data, list):
        values = data
    else:
        raise HTTPException(
            status_code=400,
            detail="Body must be a JSON object or JSON list",
        )

    try:
        numeric_values = [float(v) for v in values]
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Values must be numeric")

    arr = np.array(numeric_values, dtype=float).reshape(1, -1)

    if EXPECTED_FEATURES and arr.shape[1] != EXPECTED_FEATURES:
        # Demo fallback: if only amount/v1/v2 are provided, pad missing features with zeros.
        if arr.shape[1] == 3 and EXPECTED_FEATURES > 3:
            padded = np.zeros((1, EXPECTED_FEATURES), dtype=float)
            padded[0, :3] = arr[0]
            arr = padded
        else:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Model expects {EXPECTED_FEATURES} features, got {arr.shape[1]}. "
                    "Send a JSON list of 30 numeric features (ordered exactly as training data)."
                ),
            )

    try:
        prediction = model.predict(arr)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    return {"fraud": int(prediction[0])}
