# Component D - API Contract Tests

| # | Test Case | Input | Expected | Actual | Status Code | Pass/Fail |
|---|-----------|-------|----------|--------|-------------|-----------|
| 1 | Valid CSV upload | 3-row CSV from `test-upload.csv` | `200`, `import_id` returned | `200`, UUID returned and rows saved to Supabase | 200 | Pass |
| 2 | Invalid CSV | Header-only file from `empty.csv` | `400`, friendly validation error | `400`, `CSV has no valid rows...` | 400 | Pass |
| 3 | Wrong Supabase key | Valid CSV, bad `SUPABASE_SERVICE_ROLE_KEY` | `500`, database/auth failure handled | `500`, `Failed to save import record` | 500 | Pass |

## Assert Statements

Runtime asserts are in:

- `src/app/api/process/route.ts` - asserts all processed equipment items have required fields before insert.
- `src/app/api/imports/[importId]/items/route.ts` - asserts the Supabase item query returns an array.
- `src/lib/openai.ts` - asserts the OpenAI response includes a choices array and non-empty message content.

## Error-Handling Notes

- Test 1: Handled gracefully. The success path returns an import ID and saves import rows.
- Test 2: Handled gracefully. The API rejects empty CSV input with a clear message.
- Test 3: Handled gracefully from the user's perspective. The client gets a generic failure message while sensitive Supabase auth details stay server-side.
