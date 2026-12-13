# Foodie: Dev Notes

These are my notes for later. They cover how I write code in this project, plus a to-do list of speed (Big O), bug, and cleanup fixes.
Recorded 2026-10-06. Nothing here has been fixed yet.

---

## Part 1: My coding style (keep doing this)

**Folders**
- `App/state/`: Redux store + slices
- `Components/`: small reusable pieces + constants (like `UNITS`)
- `Features/`: the list and card logic
- `Pages/`: one file per route
- `CSS/`: plain CSS files

**Components**
- Written as arrow functions: `const FoodCard = ({ food, edit }) => { ... }`
- `export default FoodCard;` goes at the bottom
- Constants are ALL CAPS arrays of `{ value, label }`, like `UNITS`

**React habits**
- `useState` for local state. Forms keep everything in one object and update it with spread:
  `setFormData(prev => ({ ...prev, [name]: value }))`
- Handlers are named `handleSomething` (`handleSave`, `handleCancel`, `handleDelete`)
- Early returns stop bad input: `if (newQuantity < 0) return;`
- A ternary `? :` switches between view mode and edit mode. `&&` shows optional bits, like the frozen/refrigerated date.
- Fallbacks: `UNITS.find(...)?.label || "Quantity"`

**Redux**
- `createSlice` for normal actions, and `createAsyncThunk` for server calls (with `try/catch` + `rejectWithValue`)
- `extraReducers` handles `pending` / `fulfilled` / `rejected` and sets `isLoading` and `error`

**Keep it simple**
- No custom hooks, `useMemo`, or `useCallback` unless they're really needed
- TypeScript is a maybe. If I switch, I'll plan it carefully first and won't mix it into other work.
- Comments should explain *why* the code exists, in plain words

---

## Part 2: Things to fix later

### Speed (Big O)

> Quick refresher: **O(1)** = same speed no matter how much data. **O(n)** = one pass through the list. **O(n²)** = a pass through the list *for every item*. That gets slow fast.

1. **Saving bulk edits is O(n²)**. In `Features/foodList.jsx`, `handleSave` loops over every item and dispatches `updateFood` for each one. `updateFood` (in `foodSlice.js`) then searches the whole list with `findIndex` to find that item. That's a loop inside a loop. It also re-renders the page once per item.
   - **Fix:** add one `updateManyFood` reducer. It turns the edited items into a `Map` keyed by id, then replaces items in a single pass. That's O(n) and one re-render.

2. **Unit label lookup**. `UNITS.find(...)` runs on every card in `foodCard.jsx` and `FoodCardDetailPage.jsx`. There are only 8 units, so this is low priority.
   - **Fix:** a lookup object like `UNIT_LABELS = { lb: "LB", kg: "KG", ... }`, so `UNIT_LABELS[unit]` is O(1).

3. **Detail page finds the item with `.find()`**, which is O(n). That's fine for now. Once the real backend (Flask/Postgres) is in place and the list gets big, look at Redux Toolkit's `createEntityAdapter`. It stores items by id, so finding one is O(1).

4. **Unused work on every render**. `categories` in `FoodInventoryPage.jsx` builds a Set every render, but `CategoryFilter` never uses it.
   - **Fix:** delete it, or use it to build the dropdown options.

5. **Filter cleanup** in `FoodInventoryPage.jsx`. Lowercase `selectedCategory` once, outside the loop. Also remove `|| []`, because `.filter()` always returns an array.

### Bugs
6. **Deleting in bulk edit doesn't stick.** `handleDelete` only removes the item from `tempInventory`. Save never removes it from Redux or the server, so it comes back. Needs a `removeFood` reducer and a DELETE thunk.
7. **Edits and +/- quantity changes aren't saved to the server.** They only change Redux, so a page refresh loses them. Needs an update thunk (PUT/PATCH) that works like `addFood`.
8. **`Features/Food/foodGrid.jsx` is broken and unused.** It uses a `dispatch` that doesn't exist and imports a CSS file that doesn't exist. Delete it or fix it.
9. **`fetchFood` doesn't check `response.ok`**, but `addFood` does. Add the same check.

### Cleanup
10. The category dropdown options are copy-pasted in 4 files (addModal, categoryFilter, foodCard, FoodCardDetailPage). Make a `CATEGORIES` constant like `UNITS` and `.map()` over it.
11. Remove unused code:
    - the `adjustQuantity` reducer
    - the commented-out `inventorySlice.js`
    - in foodCard: `nanoid`, `fetchFood`, `useRef`, and the `editing` state
    - `useSelector` in foodList
    - `useState` in categoryFilter
    - the reactstrap imports in Header
12. Remove leftover `console.log`s in FoodList (one is inside the JSX), FoodInventoryPage, and FoodCardDetailPage.
13. `addModal.jsx` writes the empty form twice. Use `useState(initialFormState)` instead.
14. The `originalFood` ref in the detail page isn't needed, because `food` from the store already has the original values.
15. foodList's `handleDelete` uses `item.id != id`. Change it to `!==`.

---

## Part 3: Making it scalable (the bigger picture)

Goal: a codebase that stays clean as it grows, and that I understand because I wrote it.
**Suggested order:** do the quick repo-health wins (3C) first, then bugs #6 and #7 from Part 2.

### 3A. Structure

16. **Group each feature's code in one folder.** The README says `features/` holds the slices, but the code keeps them in `App/state/`. Pick this layout:
    ```
    src/features/food/
      foodSlice.js
      FoodCard.jsx
      FoodList.jsx
    ```
    New features (suppliers, orders…) each get their own folder. That way I always know where things live.
17. **Use one naming rule.**
    - Component files are PascalCase and match the component name (`addModal.jsx` → `AddFoodModal.jsx`, `foodCard.jsx` → `FoodCard.jsx`).
    - Everything else is camelCase.
18. **Keep the API address in one place.** `"http://localhost:3001"` is copy-pasted in every thunk.
    - Put it in a `.env` file as `VITE_API_URL=http://localhost:3001`.
    - Read it with `import.meta.env.VITE_API_URL`.
    - When I switch to Flask, I change one line.
19. **Add selectors.** Add `export const selectAllFood = (state) => state.food.food;` to the slice and use it with `useSelector(selectAllFood)`. If the state shape ever changes, I only fix the slice.

### 3B. Data (gets me ready for Flask + Postgres)

20. **The server is the source of truth.** Pattern: send to the server → wait for success → then update Redux. `addFood` already works this way, so copy it for update and delete (ties into bugs #6 and #7).
21. **Write down the shape of a food item once.** List every field, its type, and whether it's required (in the ERD or in a comment at the top of `foodSlice.js`). This is also half the planning for TypeScript later.
22. **Decide what IDs look like.**
    - json-server IDs are strings.
    - Postgres IDs are usually numbers.
    - `useParams` always gives a string.

    So `item.id === foodCardId` on the detail page will break when I switch. Plan for it.
23. **Validate in one place.** The Add form checks name, quantity and cost, but the edit forms only check for negative numbers. Write one `validateFood(food)` function and use it in both.

### 3C. Repo health (quick wins)

24. **The mock server data isn't in git.** `.gitignore` excludes `Servers/`, so anyone who clones the repo, including a hiring manager, can't run the app. Commit a sample `data.json`.
25. **`.gitignore` ignores itself.** Remove the `*.gitignore` line so changes to it get tracked.
26. **Remove unused dependencies.** These packages aren't used anywhere in `src/`:
    - `express`, `cors`, `formik`, `react-spring`
    - `font-awesome`, `bootstrap-social`, `typeface-*`
    - `redux-logger`

    `reactstrap` is imported in three files but never actually used, and the Bootstrap CSS import is commented out. Decide whether to keep it. Fewer dependencies means less to understand and less to break.
27. **Run `npm run lint` before each commit.** ESLint is already set up and catches unused imports.
28. **One fix per commit,** with a message that says *why* (e.g. "make bulk save O(n) with one reducer"). A clean history is great to show in interviews.

### 3D. Testing (start small)

29. Add **Vitest** (it works with Vite out of the box). Test the **reducers** first: they're plain functions (state in → state out, no UI), so they're the easiest way to learn testing.
    - First test idea: "updateFood replaces the right item."

### 3E. How I work with Claude

- **I write the code; Claude reviews it,** explains, and gives hints instead of full solutions.
- **Before each feature, plan for about 5 minutes:** what data changes, which files change, and what the Big O is.
- Any code Claude writes follows my style and includes plain-English comments.
