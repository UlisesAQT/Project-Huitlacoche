import { CATEGORIES } from "./categories";

// "All" isn't a real food category, so it only belongs to the filter, not to CATEGORIES.
// built once out here at the top of the file, not on every render
const FILTER_OPTIONS = [{ value: "All", label: "All" }, ...CATEGORIES];

// Only job: show the pills and report which one was clicked.
// It doesn't know or care that the page saves the choice in the URL.
const CategoryFilter = ({ selectedCategory, onSelect }) => {
  return (
    <div className="categoryBar">
      {FILTER_OPTIONS.map((c) => (
        <button
          key={c.value}
          className={c.value === selectedCategory ? "pill active" : "pill"}
          onClick={() => onSelect(c.value)}
          aria-pressed={c.value === selectedCategory}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
};
export default CategoryFilter;
