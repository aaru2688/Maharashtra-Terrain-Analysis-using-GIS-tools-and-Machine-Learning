import re
import random
import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "..", "data", "terrain_change_data.js")
OUTPUT_FILE = os.path.join(BASE_DIR, "ml_terrain_dataset.csv")

random.seed(42)

def clamp(value):
    return max(0, min(100, value))

def normalize_values(forest, urban, agriculture, barren):
    total = forest + urban + agriculture + barren

    if total <= 0:
        return 25, 25, 25, 25

    forest = round((forest / total) * 100)
    urban = round((urban / total) * 100)
    agriculture = round((agriculture / total) * 100)
    barren = 100 - forest - urban - agriculture

    return forest, urban, agriculture, barren

def extract_number(block, field):
    pattern = rf"{field}\s*:\s*([0-9]+)"
    match = re.search(pattern, block)

    if match:
        return int(match.group(1))

    return None

def read_current_data():
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        content = file.read()

    district_blocks = re.findall(r'"([^"]+)"\s*:\s*\{([^}]+)\}', content)

    districts = []

    for district_name, block in district_blocks:
        forest2014 = extract_number(block, "forest2014")
        urban2014 = extract_number(block, "urban2014")
        agriculture2014 = extract_number(block, "agriculture2014")
        barren2014 = extract_number(block, "barren2014")

        forest2024 = extract_number(block, "forest2024")
        urban2024 = extract_number(block, "urban2024")
        agriculture2024 = extract_number(block, "agriculture2024")
        barren2024 = extract_number(block, "barren2024")

        if None not in [
            forest2014, urban2014, agriculture2014, barren2014,
            forest2024, urban2024, agriculture2024, barren2024
        ]:
            districts.append({
                "district": district_name,
                "forest2014": forest2014,
                "urban2014": urban2014,
                "agriculture2014": agriculture2014,
                "barren2014": barren2014,
                "forest2024": forest2024,
                "urban2024": urban2024,
                "agriculture2024": agriculture2024,
                "barren2024": barren2024
            })

    return districts

def create_training_rows(districts):
    rows = []

    for item in districts:
        forest_change = item["forest2024"] - item["forest2014"]
        urban_change = item["urban2024"] - item["urban2014"]
        agriculture_change = item["agriculture2024"] - item["agriculture2014"]
        barren_change = item["barren2024"] - item["barren2014"]

        # Create multiple training samples from each district
        for i in range(35):
            noise = random.uniform(0.75, 1.25)

            f2014 = clamp(item["forest2014"] + random.randint(-3, 3))
            u2014 = clamp(item["urban2014"] + random.randint(-3, 3))
            a2014 = clamp(item["agriculture2014"] + random.randint(-3, 3))
            b2014 = clamp(item["barren2014"] + random.randint(-3, 3))

            f2024 = clamp(item["forest2024"] + random.randint(-3, 3))
            u2024 = clamp(item["urban2024"] + random.randint(-3, 3))
            a2024 = clamp(item["agriculture2024"] + random.randint(-3, 3))
            b2024 = clamp(item["barren2024"] + random.randint(-3, 3))

            f2034 = clamp(f2024 + forest_change * noise + random.uniform(-1.5, 1.5))
            u2034 = clamp(u2024 + urban_change * noise + random.uniform(-1.5, 1.5))
            a2034 = clamp(a2024 + agriculture_change * noise + random.uniform(-1.5, 1.5))
            b2034 = clamp(b2024 + barren_change * noise + random.uniform(-1.5, 1.5))

            f2034, u2034, a2034, b2034 = normalize_values(
                f2034, u2034, a2034, b2034
            )

            rows.append({
                "district": item["district"],
                "forest2014": f2014,
                "urban2014": u2014,
                "agriculture2014": a2014,
                "barren2014": b2014,
                "forest2024": f2024,
                "urban2024": u2024,
                "agriculture2024": a2024,
                "barren2024": b2024,
                "forest2034": f2034,
                "urban2034": u2034,
                "agriculture2034": a2034,
                "barren2034": b2034
            })

    return rows

def main():
    districts = read_current_data()

    if not districts:
        print("No district data found. Check terrain_change_data.js format.")
        return

    rows = create_training_rows(districts)

    df = pd.DataFrame(rows)
    df.to_csv(OUTPUT_FILE, index=False)

    print("Dataset created successfully.")
    print("Districts found:", len(districts))
    print("Training rows created:", len(rows))
    print("Saved as:", OUTPUT_FILE)

if __name__ == "__main__":
    main()