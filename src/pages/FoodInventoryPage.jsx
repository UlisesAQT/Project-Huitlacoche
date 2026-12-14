import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import FoodList from "../features/food/FoodList";
import CategoryFilter from "../features/food/CategoryFilter";

const Homepage = () => {
  const foodData = useSelector(state => state.food.food);

  // the filter lives in the URL (?category=frozen) instead of useState,
  // so going Back from a detail page lands on the same filtered list
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "All";

  // "All" means no filter, so clear it from the URL ("/" instead of "/?category=All").
  // replace: true swaps the current history entry instead of adding one,
  // so clicking 5 categories doesn't mean pressing browser-back 5 times
  const handleCategoryChange = (category) => {
    if (category === "All") {
      setSearchParams({}, { replace: true });
      return;
    }
    setSearchParams({ category }, { replace: true });
  };

  // lowercase once outside the loop, not once per item
  // filter() always returns an array, so no need for || []
  // O(n): one pass over the inventory
  const selected = selectedCategory.toLowerCase();
  const filteredFood = foodData.filter(item => {
    if (selectedCategory === "All") return true;
    return item.category.toLowerCase() === selected;
  });

  return (
    <div>
      <h2 className="textTop">Food inventory</h2>
      {/* onSelect instead of setSelectedCategory: the filter just reports the pick,
          it doesn't need to know the page saves it in the URL */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelect={handleCategoryChange}
      />
      <FoodList foodData={filteredFood} />
    </div>
  );
};
export default Homepage;
