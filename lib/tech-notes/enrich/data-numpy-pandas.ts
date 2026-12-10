import type { EnrichPack } from "./source";

/** NumPy and pandas: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  numpy: {
    "ndarray: shape, dtype and creation": {
      n: [
        ["The ndarray", ["A block of memory holding values of one dtype, viewed with a shape (rows, columns, …) and strides.", "Operations run in compiled code over the whole block, which is why NumPy is fast."]],
        ["Creating arrays", ["np.array(list), np.zeros(shape), np.ones, np.full, np.empty (uninitialised).", "np.arange(start, stop, step) for steps; np.linspace(start, stop, num) for a count of evenly spaced points.", "np.eye for identity matrices; rng.random for random arrays."]],
        ["Attributes", ["shape, ndim, size, dtype and itemsize describe an array.", "astype(np.float32) converts and copies."]],
      ],
      tip: ["Prefer linspace over arange with float steps to avoid rounding surprises.", "Choose the dtype on creation; converting later copies data.", "Mixing types upcasts: int and float become float."],
      q: [["Why does np.array([1, 2.5, \"a\"]) give strings?", "An array holds one dtype, so NumPy picks a type that can hold every value, here a string type; arithmetic then fails.", "basic"]],
    },
    "Indexing, slicing and broadcasting": {
      n: [
        ["Slicing", ["a[1:3, :2] slices each axis; slices return views that share memory with the original.", "Changing a view changes the original; call .copy() when you need independence."]],
        ["Boolean and fancy indexing", ["a[a > 0] selects with a mask; a[[0, 2]] selects by index arrays.", "Both return copies, not views.", "Combine conditions with & and |, each in parentheses."]],
        ["Broadcasting", ["Shapes are compared from the right; dimensions match if equal or one of them is 1.", "(3, 4) + (4,) works; (3, 4) + (3,) does not, but (3, 4) + (3, 1) does."]],
      ],
      tip: ["Use np.newaxis (or None) to add a dimension for broadcasting.", "Check shapes with .shape before combining arrays.", "Use np.where(cond, a, b) for element-wise choices."],
      q: [["How do you subtract each column's mean from a (rows, cols) array?", "a - a.mean(axis=0): the means have shape (cols,), which broadcasts across every row.", "mid"]],
    },
    "Reshaping, stacking and splitting": {
      n: [
        ["Reshaping", ["reshape(new_shape) changes the shape without changing data; -1 lets NumPy infer one dimension.", "It returns a view when possible.", "a.T or transpose swaps axes; np.expand_dims and squeeze add or remove size-1 axes."]],
        ["Flattening", ["ravel() returns a view when possible; flatten() always returns a copy."]],
        ["Stacking", ["np.concatenate joins along an existing axis; np.stack joins along a new axis.", "vstack and hstack are shortcuts for rows and columns."]],
        ["Splitting", ["np.split(a, 3) into equal parts or at given indices; array_split allows unequal parts."]],
      ],
      tip: ["Use -1 in reshape instead of computing sizes by hand.", "Remember stack needs equal shapes; concatenate needs equal shapes except on the join axis.", "Know whether you get a view or a copy before writing into the result."],
      c: [["Reshape, stack and split", "python", `import numpy as np

a = np.arange(12)            # [0 … 11]
m = a.reshape(3, -1)         # shape (3, 4); -1 inferred
col = a.reshape(-1, 1)       # a column vector, shape (12, 1)

x, y = np.ones(3), np.zeros(3)
np.stack([x, y])             # shape (2, 3): new axis
np.concatenate([x, y])       # shape (6,): same axis

first, second = np.split(np.arange(6), 2)   # [0 1 2], [3 4 5]`]],
      m: [["What does reshape(3, -1) do to an array of 12 elements?", ["Fails", "Creates shape (3, 4)", "Creates shape (3, 1)", "Flattens it"], 1, "-1 means infer: 12 / 3 = 4."],
        ["np.stack versus np.concatenate?", ["They are the same", "stack adds a new axis; concatenate joins along an existing one", "concatenate adds a new axis", "stack only works on 1-D arrays"], 1, "Stacking two (3,) arrays gives (2, 3); concatenating gives (6,)."]],
      q: [["Why might writing into the result of reshape change the original array?", "reshape returns a view when the memory layout allows it, so both share data; use .copy() to get an independent array.", "mid"]],
    },
    "Linear algebra, ufuncs and performance": {
      n: [
        ["Ufuncs", ["Universal functions (np.add, np.exp, np.sqrt, np.maximum) operate element-wise in compiled code.", "They support out= to write into existing arrays and reduce/accumulate methods."]],
        ["Linear algebra", ["@ (matmul) multiplies matrices; np.dot also works.", "np.linalg.solve(A, b) solves Ax = b more accurately and faster than inv(A) @ b.", "Also det, eig, svd, norm and lstsq for least squares."]],
        ["Performance", ["Replace Python loops with vectorised expressions.", "Avoid creating many temporary arrays in long expressions; use in-place operations when safe."]],
      ],
      tip: ["Never invert a matrix just to solve a system.", "Use float64 for numerically sensitive linear algebra.", "Profile with %timeit before optimising."],
      c: [["Solving a system and vectorising", "python", `import numpy as np

A = np.array([[3., 1.], [1., 2.]])
b = np.array([9., 8.])
x = np.linalg.solve(A, b)          # [2. 3.]; better than np.linalg.inv(A) @ b

# Vectorised distance of 1,000,000 points from the origin
pts = np.random.default_rng(0).random((1_000_000, 2))
dist = np.sqrt((pts ** 2).sum(axis=1))   # no Python loop`]],
      q: [["Why is a vectorised NumPy expression faster than a Python loop?", "The loop runs in compiled C over contiguous memory with no per-element Python overhead or type checks.", "basic"]],
    },
    "Statistics and random sampling": {
      n: [
        ["Statistics", ["mean, median, std, var, min, max, percentile and quantile, all with axis= for rows or columns.", "nan-aware versions (np.nanmean, np.nanstd) ignore missing values.", "std uses ddof=0 by default; use ddof=1 for a sample standard deviation."]],
        ["Random numbers", ["rng = np.random.default_rng(seed) creates a Generator; pass a seed for reproducible results.", "rng.random, rng.integers, rng.normal, rng.choice and rng.permutation."]],
        ["Sampling", ["rng.choice(data, size, replace=False) samples without replacement.", "Bootstrapping: resample with replacement many times to estimate uncertainty."]],
      ],
      tip: ["Use the Generator API, not the old np.random.seed global state.", "Pass the rng object into functions instead of reseeding inside them.", "Report ddof explicitly when sharing statistics."],
      c: [["Reproducible sampling and statistics", "python", `import numpy as np

rng = np.random.default_rng(42)          # same numbers every run
marks = rng.normal(loc=65, scale=12, size=500).clip(0, 100)

print(marks.mean(), np.median(marks), marks.std(ddof=1))
print(np.percentile(marks, [25, 50, 75]))
sample = rng.choice(marks, size=50, replace=False)`]],
      m: [["How do you get the same random numbers on every run?", ["Call np.random.random twice", "Create np.random.default_rng(seed) with a fixed seed", "Use float32", "Sort the array"], 1, "A seeded Generator produces the same sequence each time."],
        ["Which ignores NaN values when averaging?", ["np.mean", "np.nanmean", "np.average", "np.median"], 1, "nan-aware functions skip missing values."]],
      q: [["What does ddof=1 change in np.std?", "It divides by n − 1 instead of n, giving the sample standard deviation, an unbiased estimate of the population variance.", "mid"]],
    },
    "Memory, dtypes and performance tips": {
      n: [
        ["Dtypes and memory", ["float64 uses 8 bytes per value, float32 4 and int8 1: choosing well halves or quarters memory.", "Smaller dtypes also fit more data in CPU caches, which speeds up work."]],
        ["Views and copies", ["Slices and reshape usually return views (no copy); fancy indexing and astype return copies.", "np.shares_memory(a, b) checks whether two arrays share data."]],
        ["Layout", ["C order (row-major) is the default; looping along the last axis is fastest.", "np.ascontiguousarray fixes layouts that slow down operations."]],
        ["Bigger than memory", ["np.memmap maps a file on disk; process data in chunks."]],
      ],
      tip: ["Check overflow when using small integer types: int8 wraps at 127.", "Use in-place operations (a *= 2) to avoid temporaries.", "Measure memory with a.nbytes."],
      c: [["Memory and in-place work", "python", `import numpy as np

a = np.ones((10_000, 1_000))               # float64
print(a.nbytes / 1e6, "MB")                # 80.0 MB
b = a.astype(np.float32)                   # 40.0 MB, a copy
b *= 2                                     # in place, no temporary array
view = b[:, :10]
print(np.shares_memory(b, view))           # True`]],
      m: [["How much memory do 1,000,000 float32 values use?", ["1 MB", "4 MB", "8 MB", "32 MB"], 1, "4 bytes each."],
        ["Which returns a copy?", ["a[1:5]", "a.reshape(2, -1)", "a[[1, 3, 5]]", "a.T"], 2, "Fancy indexing with a list always copies."]],
      q: [["How would you process a 50 GB array on a 16 GB machine?", "Store it on disk and use np.memmap or a chunked format (Zarr, HDF5), processing slices in chunks; or use Dask for out-of-core arrays.", "senior"]],
    },
  },

  pandas: {
    "Series, DataFrame and loading data": {
      n: [
        ["Structures", ["A Series is a labelled one-dimensional array; a DataFrame is a table of Series sharing an index.", "The index labels rows; columns label the Series."]],
        ["Loading", ["read_csv, read_parquet, read_excel, read_json and read_sql cover most sources.", "Pass dtype=, parse_dates=, usecols= and nrows= to load only what you need, correctly typed."]],
        ["First look", ["head(), info() for types and nulls, describe() for statistics, shape and value_counts()."]],
      ],
      tip: ["Prefer Parquet for large data: typed, compressed and fast.", "Set dtypes while loading instead of fixing them later.", "Use usecols to skip unneeded columns."],
      q: [["What does df.info() tell you that head() does not?", "Every column's dtype, how many non-null values it has and the memory used: enough to spot wrong types and missing data at once.", "basic"]],
    },
    "Selecting and filtering: loc, iloc, query": {
      n: [
        ["loc and iloc", ["loc selects by label: df.loc[rows, [\"a\", \"b\"]]; label slices include the end.", "iloc selects by position: df.iloc[0:5, 0:2]; position slices exclude the end."]],
        ["Filtering", ["Boolean masks: df[(df.age > 30) & (df.city == \"Pune\")], each condition in parentheses.", "isin, between, str.contains and query(\"age > 30 and city == 'Pune'\")."]],
        ["Assigning", ["Use df.loc[mask, \"col\"] = value; chained assignment (df[mask][\"col\"] = …) does not update df.", "With Copy-on-Write (the default from pandas 3.0) every selection behaves like a copy."]],
      ],
      tip: ["Always assign through a single loc call.", "Use query for readable filters on long expressions.", "Avoid iterating rows to filter; use masks."],
      q: [["Why does df[df.a > 1][\"b\"] = 0 not change df?", "It is chained assignment: the first step returns a new object, so the assignment changes that temporary copy. Use df.loc[df.a > 1, \"b\"] = 0.", "mid"]],
    },
    "groupby, merge and reshape": {
      n: [
        ["groupby", ["Split, apply, combine: df.groupby(\"region\")[\"sales\"].sum().", "agg with named aggregations: agg(total=(\"sales\", \"sum\"), orders=(\"id\", \"count\")).", "transform returns a result aligned to the original rows (group means per row)."]],
        ["merge and join", ["pd.merge(left, right, on=\"id\", how=\"left\") for SQL-style joins: inner, left, right, outer.", "validate=\"one_to_one\" or \"many_to_one\" catches unexpected duplicate keys.", "indicator=True shows where each row came from."]],
        ["Reshaping", ["pivot_table for summaries with aggregation; melt for wide to long; stack and unstack move levels between index and columns."]],
      ],
      tip: ["Check row counts before and after a merge.", "Use as_index=False or reset_index() to keep group keys as columns.", "Prefer pivot_table over pivot when keys may repeat."],
      q: [["Why might a left merge return more rows than the left table?", "The right table has duplicate keys, so each matching left row is repeated; use validate= to catch it.", "mid"]],
    },
    "Cleaning: missing values, types, dates": {
      n: [
        ["Missing values", ["isna().sum() counts gaps per column; dropna removes rows or columns; fillna fills with a value, a method or group statistics.", "Nullable dtypes (Int64, boolean, string) keep integer and boolean columns with missing values."]],
        ["Types", ["astype converts; pd.to_numeric(errors=\"coerce\") turns bad values into NaN.", "Categoricals save memory for repeated strings."]],
        ["Dates", ["pd.to_datetime(col, format=…) parses dates; the .dt accessor gives year, month, weekday and more.", "Store times in UTC and convert with tz_convert for display."]],
        ["Duplicates and text", ["drop_duplicates(subset=…); the .str accessor for strip, lower and replace."]],
      ],
      tip: ["Decide how to handle each missing column; do not fill blindly with 0.", "Pass format= to to_datetime for speed and correctness.", "Clean in a function you can rerun on new data."],
      c: [["A cleaning function", "python", `import pandas as pd

def clean(df: pd.DataFrame) -> pd.DataFrame:
    return (
        df.drop_duplicates(subset="order_id")
          .assign(
              amount=lambda d: pd.to_numeric(d["amount"], errors="coerce"),
              city=lambda d: d["city"].str.strip().str.title().astype("category"),
              ordered_at=lambda d: pd.to_datetime(d["ordered_at"], format="%Y-%m-%d", utc=True),
          )
          .dropna(subset=["amount"])
    )`]],
      q: [["How do you keep an integer column that has missing values?", "Use the nullable Int64 dtype (capital I), which stores missing values as pd.NA instead of converting the column to float.", "mid"]],
    },
    "Time series": {
      n: [
        ["The DatetimeIndex", ["Set a datetime column as the index to unlock time features: df.set_index(\"date\").sort_index().", "Select ranges with strings: df.loc[\"2026-01\":\"2026-03\"]."]],
        ["Resampling", ["resample(\"D\"), resample(\"W\") or resample(\"ME\") (month end) then aggregate: sum, mean, ohlc.", "asfreq changes frequency without aggregating."]],
        ["Rolling and shifting", ["rolling(7).mean() or rolling(\"7D\").mean() for moving averages.", "shift(1) for previous values; pct_change() for growth; diff() for changes."]],
        ["Time zones", ["tz_localize sets a zone on naive times; tz_convert moves between zones."]],
      ],
      tip: ["Sort by time before rolling or shifting.", "Use time-based windows (\"7D\") when data has gaps.", "Keep raw timestamps in UTC."],
      c: [["Daily sales with a 7-day moving average", "python", `daily = (
    orders.set_index("ordered_at")
          .sort_index()["amount"]
          .resample("D").sum()                  # one row per day
)
trend = pd.DataFrame({
    "sales": daily,
    "avg_7d": daily.rolling("7D").mean(),       # calendar window handles missing days
    "growth": daily.pct_change(),
})`]],
      m: [["Which call gives monthly totals from daily data?", ["groupby(\"M\")", "resample(\"ME\").sum()", "rolling(30).sum()", "shift(30)"], 1, "resample groups by calendar period; ME means month end."],
        ["Why use rolling(\"7D\") rather than rolling(7) on data with gaps?", ["It is faster", "It uses a 7-day time window instead of 7 rows", "It ignores NaN", "It sorts the data"], 1, "Row-based windows span more than a week when days are missing."]],
      q: [["How do you compare each day's sales with the same day last week?", "Resample to daily, then compare with shift(7) (or shift(freq=\"7D\")) and compute the difference or percentage change.", "mid"]],
    },
    "apply, map and vectorisation": {
      n: [
        ["The options, fastest first", ["Vectorised column operations: df[\"a\"] * 2, .str and .dt accessors, np.where and np.select.", "Series.map with a dict or function for lookups.", "apply with axis=1 runs Python per row: flexible but slow."]],
        ["Replacing apply", ["Conditions: np.select([cond1, cond2], [v1, v2], default).", "Lookups: map or merge.", "String work: .str methods."]],
        ["When apply is fine", ["Small data, complex logic that cannot vectorise, or groupby().apply on few groups."]],
      ],
      tip: ["Never iterate with iterrows for calculations.", "Profile with %timeit; vectorised code is often 100 times faster.", "Keep functions passed to apply free of side effects."],
      c: [["apply versus vectorised", "python", `import numpy as np

# Slow: Python runs once per row
df["band"] = df.apply(lambda r: "high" if r.amount > 1000 else "low", axis=1)

# Fast: one vectorised call
df["band"] = np.where(df["amount"] > 1000, "high", "low")

# Several conditions
df["tier"] = np.select([df.amount > 5000, df.amount > 1000], ["gold", "silver"], default="bronze")

# Lookup with map
df["region"] = df["city"].map({"Pune": "West", "Delhi": "North"})`]],
      m: [["Why is apply(axis=1) slow?", ["It sorts first", "It calls a Python function for every row", "It copies the file", "It uses float32"], 1, "Per-row Python calls lose NumPy's compiled speed."],
        ["Which replaces a chain of if/elif over columns?", ["iterrows", "np.select", "pivot", "melt"], 1, "np.select picks values from lists of conditions in one vectorised step."]],
      q: [["How would you speed up a slow pandas pipeline?", "Profile it, replace apply and loops with vectorised operations, use proper dtypes (categoricals, nullable ints), read only needed columns and consider Polars or DuckDB for very large data.", "senior"]],
    },
    "Categoricals, memory and big data": {
      n: [
        ["Measuring", ["df.memory_usage(deep=True) shows real memory, including strings."]],
        ["Saving memory", ["Convert repeated strings to category; downcast numbers with pd.to_numeric(downcast=…).", "Load only needed columns and rows."]],
        ["Bigger data", ["read_csv(chunksize=…) processes in pieces.", "Parquet with column pruning reads only needed columns.", "Arrow-backed dtypes, Polars, DuckDB or Dask when data outgrows memory."]],
      ],
      tip: ["Categoricals help when unique values are few compared with rows.", "Keep the original file; write cleaned data to Parquet.", "Aggregate early to shrink data before joins."],
      c: [["Shrinking a DataFrame", "python", `before = df.memory_usage(deep=True).sum() / 1e6

df = df.astype({"city": "category", "status": "category"})
df["quantity"] = pd.to_numeric(df["quantity"], downcast="integer")

after = df.memory_usage(deep=True).sum() / 1e6
print(f"{before:.0f} MB → {after:.0f} MB")

# A file too big to load at once
totals = sum(chunk["amount"].sum() for chunk in pd.read_csv("orders.csv", usecols=["amount"], chunksize=500_000))`]],
      m: [["When does category save the most memory?", ["Unique values in every row", "Few unique values repeated many times", "Numeric columns", "Date columns"], 1, "Each value is stored once and rows hold small integer codes."],
        ["How do you read a CSV too large for memory?", ["read_csv(nrows=…) only", "read_csv(chunksize=…) and process each chunk", "Increase swap", "read_excel"], 1, "Chunks keep memory bounded."]],
      q: [["When would you move from pandas to Polars or DuckDB?", "When data no longer fits comfortably in memory or operations are too slow: both use columnar, multi-threaded engines and lazy or SQL query planning.", "senior"]],
    },
    "Window functions and ranking": {
      n: [
        ["Ranking", ["rank(method=\"dense\" | \"min\" | \"first\", ascending=False) numbers rows; groupby(…).rank() ranks within groups.", "nlargest and nsmallest pick top rows quickly."]],
        ["Top N per group", ["sort_values then groupby(…).head(3), or rank within groups and filter rank <= 3."]],
        ["Window calculations", ["groupby(…).cumsum(), cumcount() and shift() for running totals, sequence numbers and previous values.", "groupby(…).transform(\"mean\") puts group statistics on every row.", "expanding() for running statistics from the start."]],
      ],
      tip: ["Sort explicitly before cumulative or shift operations.", "Choose the rank method that matches how ties should be treated.", "Use transform when you need the result aligned to original rows."],
      c: [["Top 3 orders per customer and running totals", "python", `top3 = (orders.sort_values("amount", ascending=False)
              .groupby("customer_id")
              .head(3))

orders = orders.sort_values(["customer_id", "ordered_at"])
orders["running_total"] = orders.groupby("customer_id")["amount"].cumsum()
orders["order_no"] = orders.groupby("customer_id").cumcount() + 1
orders["share_of_customer"] = orders["amount"] / orders.groupby("customer_id")["amount"].transform("sum")`]],
      m: [["Which rank method gives 1, 2, 2, 3 for tied values?", ["min", "dense", "first", "max"], 1, "Dense ranking does not skip numbers after ties."],
        ["What does groupby(...).transform(\"sum\") return?", ["One row per group", "A value per original row, aligned to the index", "A pivot table", "A new index"], 1, "Transform broadcasts the group result back to every row."]],
      q: [["How do you flag each customer's first order?", "Sort by customer and date, then groupby(\"customer_id\").cumcount() == 0, or compare the date with groupby(...)[\"date\"].transform(\"min\").", "mid"]],
    },
  },
};
export default pack;
