import fabric.functions as fn
from pyspark.sql.functions import col, length, trim
import pandas as pd

udf = fn.UserDataFunctions()

@udf.function()
def remove_missing_values(df: pd.DataFrame) -> pd.DataFrame:
    return df.where((col("comment").isNotNull()) & (length(trim(col("comment"))) > 0))