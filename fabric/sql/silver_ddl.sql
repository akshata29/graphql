CREATE TABLE IF NOT EXISTS ProductReviews (
  review_id VARCHAR(50) PRIMARY KEY,
  product_id VARCHAR(50),
  product_name VARCHAR(200),
  comment VARCHAR(4000) NOT NULL,
  created_at DATE,
  customer_id VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS SalesFacts (
  order_id VARCHAR(50) PRIMARY KEY,
  product_id VARCHAR(50),
  product_name VARCHAR(200),
  units INT,
  price DECIMAL(10,2),
  order_date DATE,
  region VARCHAR(50)
);
