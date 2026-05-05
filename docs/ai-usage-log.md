# AI Usage Log — Lab 5

---

## Interaction 1

**Prompt:**
"refer to this UI screen and keep it consistent. keep all the content centered"

**Output:**
Claude updated the component styling to center the page content and adjusted layout spacing. It applied centering to headings, cards, and body text across the page.

**AI assumption:**
Claude assumed "consistent" meant matching general visual alignment (centered layout, uniform spacing), without anchoring to any specific existing screen as a reference. It interpreted the instruction as a layout directive rather than a style-matching task.

**Reflection:**
Failure mode — because Claude did not extract the exact font sizes, color values, border radii, or component structure from the reference screen, the updated UI was visually similar but not truly consistent (e.g., button padding and card shadow differed from the reference). To prevent this, the prompt should paste specific CSS values or component names from the reference: "match the card style from the upload page — same border radius, same shadow, same button size" instead of using the word "consistent" alone.

---

## Interaction 2

**Prompt:**
"add a manual edit button for product name"

**Output:**
Claude added a small pencil icon button (✏️) at the end of every product row in the review table, making each row individually editable inline.

**AI assumption:**
Claude assumed "edit button" meant row-level editing — one control per item — because that is the most common pattern in data tables. It did not consider that the request might mean a single bulk-edit mode toggled from the header.

**Reflection:**
Failure mode — the result cluttered the table with dozens of edit icons and made the UI feel like every cell was always in edit mode, which was not the intended UX. The user wanted a single **Edit** button in the table header row that toggles an editable state for the whole column. To prevent this, the prompt should describe placement and behavior explicitly: "add one Edit button in the header of the Product Name column; clicking it makes all name cells in that column editable at once."

---

## Interaction 3

**Prompt:**
"add a status column to the equipment review table with a dropdown for each row. the valid statuses are: received, damaged, missing, needs repair, retired — match these exactly to the database constraint"

**Output:**
Claude added a `status` column with a `<select>` dropdown to each row using exactly the five values provided. It wired each dropdown to a `PATCH /api/items/:id` call that persisted the selection to Supabase, and defaulted every row to "received" to match the database column default.

**AI assumption:**
Claude assumed that saving the status change on every dropdown `onChange` event (auto-save) was the right UX, rather than requiring the user to click a separate Save button.

**Reflection:**
The auto-save behavior turned out to be exactly what was needed — staff can change a status with one click and move on without any extra confirmation step. Because the prompt was specific about the allowed values, the API calls matched the Supabase `CHECK` constraint immediately with no errors. The interaction worked on the first attempt with no follow-up corrections needed. In the future, being equally explicit about accepted values upfront (rather than leaving them implicit) is a reliable way to avoid constraint mismatch errors.
