# SSE Hardware — Product Import Guide

Fill out `products-template.xlsx` (or `products-template.csv`) with one row per **product size**.

## How multi-size products work
If one product comes in 3 sizes (for example, *MS Casing Pipe* in 5 inch, 6 inch, and 7 inch):
- Enter **3 rows** with the **exact same `name`**.
- The importer groups rows with the same `name` into a single product with multiple sizes.
- `category`, `brand`, `spec`, `callForRate`, `inStock`, `featured`, `tags`, and `images` can be filled on the first row (or repeated on all rows for that product).

## Column Reference

| Column | Required? | Notes & Allowed Values |
|---|---|---|
| `name` | Yes | Product name (used to group multiple size rows and generate the URL slug). |
| `category` | Yes | Category name (e.g. `MS Casing Pipes`). Missing categories are created automatically. |
| `brand` | No | Brand name (e.g. `Tata`, `Supreme`). Missing brands are created automatically. |
| `spec` | No | Short one-line specification shown on product cards. |
| `size` | Yes | Size label for this row (e.g. `6 inch`, `110 mm`, `1.5 inch`). |
| `classOrThickness` | No | Class, schedule, or wall thickness (e.g. `4.5 mm`, `Heavy`, `Class B`). |
| `rate` | Conditional | Numeric rate in ₹ (`>= 0`). Required unless `callForRate` is `yes`. |
| `unit` | Yes | One of: `per piece`, `per metre`, `per kg`, `per length`. |
| `callForRate` | No | `yes` or `no` (default `no`). If `yes`, `rate` may be left blank. |
| `inStock` | No | `yes` or `no` (default `yes`). |
| `featured` | No | `yes` or `no` (default `no`). |
| `tags` | No | Comma-separated tags from: `borewell`, `collar`, `pvc`, `gi`, `ms`, `plumbing`, `fittings`. |
| `images` | No | Comma-separated image filenames placed inside `import/images/` (e.g. `ms-casing.jpg`). |

## Photos
1. Put all product photos inside `sse-store/import/images/`.
2. Type the exact filename (with extension, e.g. `ms-collar-6in.jpg`) in the `images` column.
3. Re-running the import updates existing products by slug without creating duplicates.
