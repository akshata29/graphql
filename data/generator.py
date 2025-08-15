import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

random.seed(42)

root = Path(__file__).resolve().parent
out_reviews = root / "reviews.csv"
out_sales = root / "sales.csv"

products = [
    ("P-001", "Trail Boots"),
    ("P-002", "Hiking Backpack"),
    ("P-003", "Trekking Poles"),
    ("P-004", "Insulated Bottle"),
    ("P-005", "Camping Tent"),
    ("P-006", "Sleeping Bag"),
    ("P-007", "Headlamp"),
    ("P-008", "Portable Stove"),
    ("P-009", "Climbing Rope"),
    ("P-010", "Rain Poncho"),
    ("P-011", "Camping Stool"),
    ("P-012", "Water Filter"),
]

positive_phrases = [
    "Excellent quality",
    "Very comfortable",
    "Exceeded expectations",
    "Great value",
    "Would buy again",
    "Highly recommend",
    "Works perfectly",
]
negative_phrases = [
    "Poor quality",
    "Broke quickly",
    "Not comfortable",
    "Disappointing",
    "Too expensive",
    "Would not recommend",
    "Did not work",
]
neutral_phrases = [
    "Average",
    "As expected",
    "Okay product",
    "Decent for the price",
    "Nothing special",
]

def random_comment():
    r = random.random()
    if r < 0.45:
        return random.choice(positive_phrases)
    if r < 0.75:
        return random.choice(neutral_phrases)
    return random.choice(negative_phrases)

def maybe_blank_comment():
    if random.random() < 0.08:
        return ""
    return random_comment()

def rand_date(days=120):
    start = datetime.utcnow() - timedelta(days=days)
    dt = start + timedelta(days=random.randint(0, days), hours=random.randint(0, 23))
    return dt.date().isoformat()

def gen_reviews(n=500):
    rows = []
    for i in range(1, n + 1):
        pid, pname = random.choice(products)
        rows.append(
            {
                "review_id": f"R-{i:05d}",
                "product_id": pid,
                "product_name": pname,
                "comment": maybe_blank_comment(),
                "created_at": rand_date(),
                "customer_id": f"C-{random.randint(1, 2000):05d}",
            }
        )
    return rows

def gen_sales(n=2000):
    rows = []
    weights = [0.18,0.14,0.1,0.08,0.07,0.07,0.07,0.06,0.06,0.06,0.05,0.06]
    for i in range(1, n + 1):
        pid, pname = random.choices(products, weights=weights, k=1)[0]
        units = max(1, int(random.gauss(2.5, 1.3)))
        price = round(random.uniform(10, 250), 2)
        rows.append(
            {
                "order_id": f"O-{i:06d}",
                "product_id": pid,
                "product_name": pname,
                "units": units,
                "price": f"{price:.2f}",
                "order_date": rand_date(),
                "region": random.choice(["NA", "EU", "APAC"]),
            }
        )
    return rows

def write_csv(path: Path, fieldnames, rows):
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)

reviews = gen_reviews()
sales = gen_sales()

write_csv(
    out_reviews,
    ["review_id", "product_id", "product_name", "comment", "created_at", "customer_id"],
    reviews,
)
write_csv(
    out_sales,
    ["order_id", "product_id", "product_name", "units", "price", "order_date", "region"],
    sales,
)

print(f"Wrote {out_reviews} ({len(reviews)} rows)")
print(f"Wrote {out_sales} ({len(sales)} rows)")
