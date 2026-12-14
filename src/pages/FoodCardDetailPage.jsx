import { useParams } from "react-router-dom";
import { useSelector,useDispatch } from "react-redux";
import { useState, useRef } from "react";
import { updateFood } from "../features/food/foodSlice";
import './FoodCardDetailPage.css'
import { UNITS } from "../features/food/units";
import { CATEGORIES } from "../features/food/categories";
import BackButton from "../components/BackButton";

const FoodCardDetail = () => {
  const { foodCardId } = useParams();
  const products = useSelector((state) => state.food.food) || [];

  const food = products.find((item) => item.id === foodCardId);

  console.log("param", foodCardId);
  console.log("products", products);

  if (!products.length) return <h2 className="loading">Loading...</h2>;

  // give the "not found" screen a way out too
  if (!food) return (
    <div className="textTop">
      <BackButton />
      <h2>Food item not found</h2>
    </div>
  );
  return <DetailModal food={food} />;
};

const DetailModal = ({ food }) => {
  const dispatch = useDispatch();
  const { name, quantity, category, cost, brand, unit, storageDate } = food;
  const [editing, setEditing] = useState(false);
  const [editableFood, setEditableFood] = useState({name, category, cost, brand, quantity, unit, storageDate});
  const originalFood = useRef({name, category, cost, brand, quantity, unit, storageDate});


const handleSave = () => {
  //This part below, updates the price history by comparing it to the old one
    let updatedPriceHistory = [...(food.priceHistory || [])];
    if (food.cost !== editableFood.cost) {
      updatedPriceHistory.push({
        price: editableFood.cost,
        date: new Date().toLocaleDateString(),
      });
    }
    dispatch(updateFood({ ...food, ...editableFood, priceHistory: updatedPriceHistory }));
    setEditing(false);
  };

const handleQuantityChange = (amount) => {
  const newQuantity = quantity + amount;
  if (newQuantity < 0) return;
  dispatch(updateFood({ ...food, quantity: newQuantity}));
}

const handleCancel = () => {
    setEditableFood(originalFood.current);
    setEditing(false);
  };

  const startEditing = () => {
    originalFood.current = {name, category, cost, brand, quantity, unit, storageDate};
    setEditableFood({name, category, cost, brand, quantity, unit, storageDate})
    setEditing(true);
  }


  if (editing) {
    return (
      <div className="detail-edit">
        <input
          type="text"
          value={editableFood.name}
          onChange={(e) => setEditableFood({ ...editableFood, name: e.target.value })}
        />
        <select
          value={editableFood.category}
          onChange={(e) => setEditableFood({ ...editableFood, category: e.target.value })}
        >
          {/* options come from the shared CATEGORIES list (categories.js) */}
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          value={editableFood.cost}
          onChange={(e) => {
            const value = Number(e.target.value);
            if (value < 0) return;
            setEditableFood({ ...editableFood, cost: value });
          }}
        />
        <input
          type="text"
          value={editableFood.brand}
          onChange={(e) => setEditableFood({ ...editableFood, brand: e.target.value })}
        />
        <input
          type="number"
          min="0"
          value={editableFood.quantity}
          onChange={(e) => {
            const value = Number(e.target.value);
            if (value < 0) return;
            setEditableFood({ ...editableFood, quantity: value });
          }}
        />
        <select
        value={editableFood.unit}
        onChange={(e) => setEditableFood({... editableFood, unit: e.target.value})}
        >
          {UNITS.map((u) => (
            <option key={u.value} value={u.value} >{u.label}</option>
          ))}
        </select>
        {(editableFood.category === "frozen" || editableFood.category === "refrigerated") && (
          <input 
          type="date"
          value={editableFood.storageDate}
          onChange={(e) => setEditableFood({...editableFood, storageDate: e.target.value})}
          />
        )}
        <div className="btnGroup">
          <button onClick={handleSave}>Save</button>
          <button onClick={handleCancel}>Cancel</button>
        </div>
      </div>
    );
  }




  
  return (
    <div className="detail-modal">
      {/* top row: back on the left, name in the middle, edit on the right.
          flexbox spaces them, so it adjusts to any screen size.
          Back only shows here (view mode), so you can't leave mid-edit and lose changes */}
      <div className="detailTop">
        <BackButton />
        <h1 className="food-name">{name}</h1>
        <button className="editBtn" onClick={startEditing} aria-label="Edit item">
          <i className="bi bi-pencil"></i>
        </button>
      </div>
      <div className="detail-grid">
      <p>
        <strong>Category:</strong> {category}
      </p>
      <p>
        <strong>Brand:</strong> {brand}
      </p>
      <p>
        <strong>Cost:</strong> {cost}
      </p>

      <p className="quantityRow">
          <strong>{UNITS.find((u) => u.value === unit)?.label || "Quantity"}:</strong>
          <button className="quantityBtn" onClick={() => handleQuantityChange(-1)}>-</button>
         {quantity}
          <button className="quantityBtn" onClick={() => handleQuantityChange(1)}>+</button>
      </p>
        {(category === "frozen" || category=== "refrigerated") && storageDate && (
          <p>
            <strong>{category === "frozen" ? "Frozen Since:" : "Refrigerated Since:"}</strong> {storageDate}
          </p>
        )}


     </div>
    </div>
  );
};
export default FoodCardDetail;


/* IN ORDER TO BUILD THE PRICE CHANGE CHART: 
- Build an edit feature (so every time the price changes, it pushes it 
    and can track the fluctuation)
- Create  an Array (list) in Server Stuff (to simulate the backend) to just track price changes of all the items,
    with one unique key
- Connect that Array to a function and then use local state (because its not going to affect any other feature )
    to update the price. (Style it)
-  Create a way to be able to show if the price went up, down and shows it in price change and % change. 
*/ 
