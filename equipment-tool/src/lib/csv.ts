import Papa from 'papaparse'

export interface RawRow {
  asset_id: string
  product_name: string
}

export function parseCsv(text: string): RawRow[] {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  })
  return result.data
    .map((row) => ({
      asset_id: row['asset_id'] ?? row['Asset ID'] ?? row['Asset_ID'] ?? '',
      product_name:
        row['product_name'] ?? row['Product Name'] ?? row['Description'] ?? '',
    }))
    .filter((r) => r.product_name.trim() !== '')
}

export function toCsv(
  rows: Array<{ asset_id: string; product_name: string; routing: string }>
): string {
  return Papa.unparse(rows, { header: true })
}
