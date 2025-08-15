from typing import Any
from pyspark.sql.functions import udf
from pyspark.sql.types import DoubleType, StringType
from pyspark.sql.functions import col
import pandas as pd


from pyspark.sql.functions import udf, col
from pyspark.sql.types import FloatType, StringType

positive = {"excellent","very","great","exceeded","recommend","perfectly","love","comfortable","value","again","highly"}
negative = {"poor","broke","not","disappointing","expensive","would","notrecommend","did","didnt","bad","terrible"}
neutral  = {"average","expected","okay","decent","nothing","special"}

def score_text_py(t: str) -> float:
    if not t:
        return 0.0
    s = t.lower()
    p = sum(1 for w in positive if w in s)
    n = sum(1 for w in negative if w in s)
    if p == 0 and n == 0:
        return 0.0
    return (p - n) / float(p + n)

def label_py(x: float) -> str:
    if x > 0.15:
        return "positive"
    if x < -0.15:
        return "negative"
    return "neutral"

# Register UDFs
score_text_udf = udf(score_text_py, FloatType())
label_udf      = udf(label_py, StringType())

def compute_sentiment(df):
    return (
        df.withColumn("sentimentScore", score_text_udf(col("comment")))
          .withColumn("sentimentLabel", label_udf(col("sentimentScore")))
    )

df = spark.sql("SELECT * FROM retailbronze.productreviews")
display(df)

reviewSentimentDf = compute_sentiment(df)

reviewSentimentDf.describe()

from pyspark.sql import functions as F

# Example source DataFrame
sentimentDf = (reviewSentimentDf
      .select("review_id", "product_id", "product_name", "comment",
               F.col("created_at").cast("date").alias("created_at"),
              "sentimentScore", "sentimentLabel"))

from pyspark.sql import functions as F

# Create managed Delta table in the Lakehouse (under Tables/)
sentimentDf.write.format("delta") \
    .mode("overwrite") \
    .saveAsTable("ProductReviewsSentiment")   # Creates 'retailbronze.ProductReviews'