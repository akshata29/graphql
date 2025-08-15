CREATE TABLE IF NOT EXISTS ProductReviewSentiment (
  review_id VARCHAR(50) PRIMARY KEY,
  product_id VARCHAR(50),
  product_name VARCHAR(200),
  comment VARCHAR(4000),
  created_at DATE,
  sentimentScore FLOAT,
  sentimentLabel VARCHAR(20)
);

CREATE VIEW IF NOT EXISTS TopProducts AS
SELECT
  sf.product_id,
  sf.product_name,
  SUM(sf.units * sf.price) AS totalSales,
  SUM(sf.units) AS unitsSold,
  AVG(prs.sentimentScore) AS avgSentimentScore
FROM SalesSilver.dbo.SalesFacts sf
LEFT JOIN SalesGold.dbo.ProductReviewSentiment prs
  ON prs.product_id = sf.product_id
GROUP BY sf.product_id, sf.product_name
ORDER BY totalSales DESC;

CREATE VIEW IF NOT EXISTS BottomProducts AS
SELECT
  sf.product_id,
  sf.product_name,
  SUM(sf.units * sf.price) AS totalSales,
  SUM(sf.units) AS unitsSold,
  AVG(prs.sentimentScore) AS avgSentimentScore
FROM SalesSilver.dbo.SalesFacts sf
LEFT JOIN SalesGold.dbo.ProductReviewSentiment prs
  ON prs.product_id = sf.product_id
GROUP BY sf.product_id, sf.product_name
ORDER BY totalSales ASC;
