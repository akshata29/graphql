from typing import Any
import fabric.functions as fn
from pyspark.sql.functions import udf
from pyspark.sql.types import DoubleType, StringType
from pyspark.sql.functions import col
import pandas as pd

positive = {"excellent","very","great","exceeded","recommend","perfectly","love","comfortable","value","again","highly"}
negative = {"poor","broke","not","disappointing","expensive","would","notrecommend","did","didnt","bad","terrible"}
neutral = {"average","expected","okay","decent","nothing","special"}

udf = fn.UserDataFunctions()

def score_text(t: str) -> float:
    s = t.lower()
    p = sum(1 for w in positive if w in s)
    n = sum(1 for w in negative if w in s)
    if p == 0 and n == 0:
        return 0.0
    return (p - n) / float(p + n)

def label(x: float) -> str:
    if x > 0.15:
        return "positive"
    if x < -0.15:
        return "negative"
    return "neutral"

@udf.function()
def compute_sentiment(df:pd.DataFrame) -> str:
    score_udf = udf(score_text, DoubleType())
    label_udf = udf(label, StringType())

    with_scores = df.withColumn("sentimentScore", score_udf(col("comment")))
    with_labels = with_scores.withColumn("sentimentLabel", label_udf(col("sentimentScore")))
    return with_labels

