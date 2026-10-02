import os
import json
import joblib
import pandas as pd
import numpy as np

from sklearn.ensemble import RandomForestRegressor
from sklearn.multioutput import MultiOutputRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_FILE = os.path.join(BASE_DIR, "ml_terrain_dataset.csv")
MODEL_FILE = os.path.join(BASE_DIR, "terrain_prediction_model.pkl")
OUTPUT_JS_FILE = os.path.join(BASE_DIR, "..", "data", "terrain_prediction_2034.js")

FEATURE_COLUMNS = [
    "forest2014",
    "urban2014",
    "agriculture2014",
    "barren2014",
    "forest2024",
    "urban2024",
    "agriculture2024",
    "barren2024"
]

TARGET_COLUMNS = [
    "forest2034",
    "urban2034",
    "agriculture2034",
    "barren2034"
]

def normalize_prediction(values):
    values = [max(0, min(100, round(v))) for v in values]
    total = sum(values)

    if total <= 0:
        return [25, 25, 25, 25]

    forest = round((values[0] / total) * 100)
    urban = round((values[1] / total) * 100)
    agriculture = round((values[2] / total) * 100)
    barren = 100 - forest - urban - agriculture

    return [forest, urban, agriculture, barren]

def calculate_probability(row):
    forest_change = abs(row["forest2024"] - row["forest2014"])
    urban_change = abs(row["urban2024"] - row["urban2014"])
    agriculture_change = abs(row["agriculture2024"] - row["agriculture2014"])
    barren_change = abs(row["barren2024"] - row["barren2014"])

    total_change = forest_change + urban_change + agriculture_change + barren_change

    probability = min(95, round(45 + total_change * 3))

    if probability >= 80:
        risk = "Very High"
    elif probability >= 65:
        risk = "High"
    elif probability >= 50:
        risk = "Medium"
    else:
        risk = "Low"

    return probability, risk

def main():
    if not os.path.exists(DATASET_FILE):
        print("Dataset not found. Run generate_dataset.py first.")
        return

    df = pd.read_csv(DATASET_FILE)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMNS]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42
    )

    base_model = RandomForestRegressor(
        n_estimators=300,
        random_state=42,
        max_depth=12
    )

    model = MultiOutputRegressor(base_model)

    print("Training model...")
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    print("Model trained successfully.")
    print("Mean Absolute Error:", round(mae, 2))
    print("R2 Score:", round(r2, 2))

    joblib.dump(model, MODEL_FILE)
    print("Model saved as:", MODEL_FILE)

    # Use original unique district records for final prediction
    unique_districts = df.drop_duplicates(subset=["district"], keep="first")

    predictions = model.predict(unique_districts[FEATURE_COLUMNS])

    prediction_output = {}

    for index, (_, row) in enumerate(unique_districts.iterrows()):
        district = row["district"]

        forest2034, urban2034, agriculture2034, barren2034 = normalize_prediction(
            predictions[index]
        )

        probability, risk = calculate_probability(row)

        prediction_output[district] = {
            "forest2034": int(forest2034),
            "urban2034": int(urban2034),
            "agriculture2034": int(agriculture2034),
            "barren2034": int(barren2034),
            "probability": int(probability),
            "risk": risk,
            "model": "Random Forest Regression"
        }

    js_content = "const terrainPrediction2034 = "
    js_content += json.dumps(prediction_output, indent=4)
    js_content += ";"

    with open(OUTPUT_JS_FILE, "w", encoding="utf-8") as file:
        file.write(js_content)

    print("2034 prediction exported successfully.")
    print("Saved as:", OUTPUT_JS_FILE)

if __name__ == "__main__":
    main()