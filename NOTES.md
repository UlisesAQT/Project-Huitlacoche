# Foodie: Dev Notes

These are my notes for later. They cover how I write code in this project, plus a to-do list of speed (Big O), bug, and cleanup fixes.
Recorded 2026-10-06. Last updated 2026-12-13, after the folder restructure (PR #1), dependency fixes (PR #2), lint cleanup (PR #3), and CI + branch protection (PR #4). Items marked ✅ are done.

---

## Part 1: My coding style (keep doing this)

**Folders** (grouped by feature, so each feature's code lives in one place)
```
src/
  app/store.js           Redux store
  features/food/         everything for food: foodSlice, FoodList, FoodCard,
                         AddFoodModal, CategoryFilter, units.js
  components/            small UI shared by every page (Header)
  pages/                 one file per route, with its CSS next to it
  App.jsx / App.css      app shell + global styles
  main.jsx               entry point
server/data.json         mock data for json-server (committed so the repo runs after cloning)
docs/ERD.drawio          data diagram
```
- A new feature (suppliers, orders…) gets its own folder: `features/suppliers/`.
- Component files are PascalCase and match the component name (`FoodCard.jsx`). Everything else is camelCase (`foodSlice.js`, `units.js`). Folders are lowercase.
- Keep `.jsx` in `import App from "./App.jsx"` so it can't get mixed up with the `app/` folder.
- My Mac ignores upper/lowercase in names. To rename `Foo` → `foo`, go through a temp name: `git mv Foo foo-tmp && git mv foo-tmp foo`.

**Tools**
- Node 22 (see `.nvmrc`). If a terminal shows another version, run `nvm use`.
- `npm run lint` should show 0 problems before every commit.
- Testing in the app changes `server/data.json`. Before committing, stop the server and run `git restore server/data.json`, unless I meant to change the sample data.
- Every change goes on its own branch → PR → merge. Only delete a branch *after* it's merged (`git branch -d` refuses if it isn't, so don't force it with `-D`).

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

1. **Saving bulk edits is slow.** In `features/food/FoodList.jsx`, `handleSave` dispatches `updateFood` for every item, even ones I didn't change. Since `updateFood` became a server thunk, that's one PUT request per item, plus a `findIndex` search through the whole list for each one (O(n²)) and a re-render per item.
   - **Fix:** only send the items that actually changed. Later, the server could accept many items in one request, saved with a single reducer that uses a `Map` keyed by id (O(n), one re-render).

2. **Unit label lookup**. `UNITS.find(...)` runs on every card in `FoodCard.jsx` and `FoodCardDetailPage.jsx`. There are only 8 units, so this is low priority.
   - **Fix:** a lookup object like `UNIT_LABELS = { lb: "LB", kg: "KG", ... }`, so `UNIT_LABELS[unit]` is O(1).

3. **Detail page finds the item with `.find()`**, which is O(n). That's fine for now. Once the real backend (Flask/Postgres) is in place and the list gets big, look at Redux Toolkit's `createEntityAdapter`. It stores items by id, so finding one is O(1).

4. ✅ **Unused work on every render**. `categories` in `pages/FoodInventoryPage.jsx` built a Set every render that nothing used. Deleted (PR #3).

5. ✅ **Filter cleanup** in `pages/FoodInventoryPage.jsx`. Lowercase `selectedCategory` once, outside the loop. Also remove `|| []`, because `.filter()` always returns an array. Done (PR #6). The filter now lives in the URL (`?category=`).

### Bugs
6. ✅ **Deleting in bulk edit doesn't stick.** Fixed with a `removeFood` DELETE thunk (commit f943d20).
7. ✅ **Edits and +/- quantity changes aren't saved to the server.** Fixed with an `updateFood` PUT thunk (commits 7e03866, f943d20).
8. ✅ **`foodGrid.jsx` is broken and unused.** Deleted (commit 4aa56e9).
9. ✅ **`fetchFood` doesn't check `response.ok`.** Added the check (commit 4aa56e9).
30. ✅ **`useEffect` set state in `FoodCard.jsx`.** The card kept a second copy of the item (`editableFood`) and needed a `useEffect` to keep it in sync. Removed the copy, so the edit inputs now read from `food` and call `onUpdate`. There's one copy (FoodList's `tempInventory`) and no effect (PR #3).
31. **Adding food while in Edit Inv mode wipes unsaved edits.** `FoodList` has a `useEffect` that resets `tempInventory` whenever `foodData` changes, and adding an item changes `foodData`. *(added 2026-12-13)*
    - Possible fixes: hide or disable **+ Add Food** while editing, or only reset `tempInventory` when not in edit mode. Plan it first.

### Cleanup
10. ✅ The category dropdown options were copy-pasted in 4 files. Now there's one `CATEGORIES` constant in `features/food/categories.js`, and every dropdown and the pill filter `.map()` over it (PR #6).
11. Remove unused code:
    - the `adjustQuantity` reducer in `foodSlice.js`. Nothing dispatches it anymore, but lint can't tell because it's still exported. **← only piece left**
    - ✅ the commented-out `inventorySlice.js` (deleted in the restructure)
    - ✅ in `FoodCard.jsx`: `nanoid`, `fetchFood`, `adjustQuantity`, `useRef`, and the `editing` state (PR #3)
    - ✅ `useSelector` in `FoodList.jsx` (PR #3)
    - ✅ `useState` and the `categories` prop in `CategoryFilter.jsx` (PR #3)
    - ✅ the `modalOpen` prop in `AddFoodModal.jsx` (PR #3)
    - ✅ the reactstrap imports in Header (commit 32644ad)
12. Remove leftover `console.log`s in `FoodList.jsx` (2, one is inside the JSX) and `FoodCardDetailPage.jsx` (2). ✅ `FoodInventoryPage.jsx` is done (PR #6).
13. `AddFoodModal.jsx` writes the empty form twice. Use `useState(initialFormState)` instead.
14. The `originalFood` ref in the detail page isn't needed, because `food` from the store already has the original values.
15. ✅ `handleDelete` used `item.id != id`. Changed to `!==` (commit 4aa56e9).

---

## Part 3: Making it scalable (the bigger picture)

Goal: a codebase that stays clean as it grows, and that I understand because I wrote it.
**Suggested order now:** finish removing `console.log`s (#12) → API address in one place (#18) → start testing (#29).

### 3A. Structure

16. ✅ **Group each feature's code in one folder.** Done in PR #1. The layout is in Part 1.
17. **Use one naming rule.**
    - ✅ Component files are PascalCase and match the component name.
    - Still to do: the component names inside two pages don't match their files. `FoodInventoryPage.jsx` exports `Homepage`, and `FoodCardDetailPage.jsx` exports `FoodCardDetail`.
18. **Keep the API address in one place.** `"http://localhost:3001"` is copy-pasted in every thunk.
    - Put it in a `.env` file as `VITE_API_URL=http://localhost:3001`.
    - Read it with `import.meta.env.VITE_API_URL`.
    - When I switch to Flask, I change one line.
19. **Add selectors.** Add `export const selectAllFood = (state) => state.food.food;` to the slice and use it with `useSelector(selectAllFood)`. If the state shape ever changes, I only fix the slice.

### 3B. Data (gets me ready for Flask + Postgres)

20. ✅ **The server is the source of truth.** Pattern: send to the server → wait for success → then update Redux. Add, update, and delete all work this way now.
21. **Write down the shape of a food item once.** List every field, its type, and whether it's required (in the ERD or in a comment at the top of `foodSlice.js`). This is also half the planning for TypeScript later.
22. **Decide what IDs look like.**
    - json-server IDs are strings.
    - Postgres IDs are usually numbers.
    - `useParams` always gives a string.

    So `item.id === foodCardId` on the detail page will break when I switch. Plan for it.
23. **Validate in one place.** The Add form checks name, quantity and cost, but the edit forms only check for negative numbers. Write one `validateFood(food)` function and use it in both.

### 3C. Repo health (quick wins)

24. ✅ **The mock server data isn't in git.** Now committed as `server/data.json`. `npm run server` reads it.
25. ✅ **`.gitignore` ignores itself.** Fixed, and `.gitignore` is tracked now.
26. ✅ **Remove unused dependencies.** Done (commit 32644ad). The old Express server was deleted in the restructure too.
27. **Run `npm run lint` before each commit.** ESLint is already set up and catches unused imports.
28. **One fix per commit,** with a message that says *why* (e.g. "make bulk save O(n) with one reducer"). A clean history is great to show in interviews.
32. ✅ **Automatic checks on every push and PR** *(planned and done 2026-12-13)*
    - ✅ Get to green first (PR #2 + PR #3):
      - `npm ci` works again (`@types/react` back to 18 to match React 18)
      - Node 22
      - React Router 6 → 7
      - `npm audit` shows 0 vulnerabilities
      - lint shows 0 problems
    - ✅ GitHub settings (clicks only): secret scanning + push protection, Dependabot alerts + security updates, CodeQL.
    - ✅ `.github/workflows/ci.yml` (PR #4): `npm ci` → lint → build → `npm audit --omit=dev --audit-level=moderate`. **Still to do:** add `npm test` once #29 is done.
    - ✅ Protect `main` with the "Protect Main" ruleset: a PR and a passing "checks" run are required, with no deletes and no force pushes. A direct push was tested and GitHub refused it.
    - Still to do, later: a pre-commit hook (husky + lint-staged) to catch lint errors before committing.
33. **Keep a clean copy of the sample data.** Testing in the app keeps changing `server/data.json`. Idea: keep a `server/seed.json` and copy it over `data.json` to reset. *(added 2026-12-13)*

### 3D. Testing (start small)

29. Add **Vitest** (it works with Vite out of the box). Test the **reducers** first: they're plain functions (state in → state out, no UI), so they're the easiest way to learn testing.
    - First test idea: "updateFood replaces the right item."

### 3E. How I work with Claude

- **I write the code; Claude reviews it,** explains, and gives hints instead of full solutions.
- **Before each feature, plan for about 5 minutes:** what data changes, which files change, and what the Big O is.
- Any code Claude writes follows my style and includes plain-English comments.
