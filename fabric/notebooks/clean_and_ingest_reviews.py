from pyspark.sql import SparkSession
from pyspark.sql.functions import col

reviews_raw = spark.read.format("csv").option("header","true").load("Files/landing/reviews.csv")
sales_raw = spark.read.format("csv").option("header","true").load("Files/landing/sales.csv")

from pyspark.sql.functions import col, length, trim

#rmv_function = notebookutils.udf.getFunctions('remove_missing_values') # Get functions from UDF within the same workspace
#reviews_clean = rmv_function.remove_missing_values(reviews_raw)
reviews_clean = reviews_raw.where((col("comment").isNotNull()) & (length(trim(col("comment"))) > 0))
reviews_clean.createOrReplaceTempView("reviews_clean")
sales_raw.createOrReplaceTempView("sales_raw")

from pyspark.sql import functions as F

# Example source DataFrame
df = (reviews_clean
      .select("review_id", "product_id", "product_name", "comment",
              F.col("created_at").cast("date").alias("created_at"),
              "customer_id"))

# Create managed Delta table in the Lakehouse (under Tables/)
df.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("ProductReviews")   # Creates 'retailbronze.ProductReviews'

from pyspark.sql import functions as F

df = (sales_raw
      .select("order_id", "product_id", "product_name", F.col("units").cast('int').alias("units"),
              F.col("price").cast("decimal").alias("price"),
              F.col("order_date").cast("date").alias("order_date"),
              "region"))

# Create managed Delta table in the Lakehouse (under Tables/)
df.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("Sales")   # Creates 'retailbronze.ProductReviews'