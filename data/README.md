Synthetic datasets

1) reviews.csv
Columns:
- review_id: string
- product_id: string
- product_name: string
- comment: string (can be blank in raw; cleaning UDF removes blanks)
- created_at: ISO date (YYYY-MM-DD)
- customer_id: string

2) sales.csv
Columns:
- order_id: string
- product_id: string
- product_name: string
- units: int
- price: decimal string
- order_date: ISO date
- region: string (NA, EU, APAC)

Generate
- python3 generator.py
- Outputs: reviews.csv and sales.csv into this directory

Compatibility
- Matches SQL DDL in fabric/sql/silver_ddl.sql and downstream transformations in notebook and UDFs.
