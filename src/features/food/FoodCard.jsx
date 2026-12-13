import { useDispatch } from "react-redux";
import { updateFood } from "./foodSlice";
import { Link } from "react-router-dom";
import {UNITS} from "./units"


const FoodCard = ({ food, edit, onDelete, onUpdate }) => {
  const { id, name, quantity, category, cost, brand, unit } = food;
  const dispatch = useDispatch();

const handleQuantityChange = (amount) => {
  const newQuantity =quantity + amount;
if (newQuantity < 0) return;
  const updatedFood = {
    ... food,
    quantity: newQuantity,
  }
  dispatch(updateFood(updatedFood));
}


  return (
    //This is the editing view
    <>
    { edit  ? ( // edit mode: inputs read straight from `food` (FoodList's tempInventory copy), so there's only one copy to keep in sync
      <div className="food-item">
        {edit && <button onClick={() => onDelete(id)}>X</button>}
        <div className="food-info">
          {/* each input sends its change straight up to FoodList with onUpdate,
              and FoodList hands the updated item back down as `food` */}
          <input
            type="text"
            value={food.name}
            onChange={(e) => onUpdate({ ...food, name: e.target.value })}
            />

            <select
              name="category"
              value={food.category}
              onChange={(e) => onUpdate({ ...food, category: e.target.value })}
            >
              <option value="dry">Dry</option>
              <option value="refrigerated">Refrigerated</option>
              <option value="frozen">Frozen</option>
              <option value="beverage">Beverage</option>
              <option value="alcohol">Alcohol</option>
              <option value="paper goods">Paper Goods</option>
              <option value="janitorial">Janitorial</option>

              </select>
            
            <input 
            type='number'
            min='0'
            value={food.cost}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (value < 0) return; // ignore negative prices
              onUpdate({ ...food, cost: value });
            }}
            />

            <input
            type="text"
            value={food.brand}
            onChange={(e) => onUpdate({ ...food, brand: e.target.value })}
            />

            <input
            type="number"
            min="0"
            value={food.quantity}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (value < 0) return; // ignore negative quantities
              onUpdate({ ...food, quantity: value });
            }}
          />
        </div>
      </div>
    ): ( // this is the normal non editing view
       <div className="food_item">
      <Link to={`/directory/${id}`} className="text-decoration-none text-dark">
        <div className="food-info">
          <h3 className="food-name ms-5">{name}</h3>
          <p>
            <strong>Category:</strong> {category}
          </p>
          <p>
            <strong>Cost:</strong> {cost}
          </p>
          <p>
            <strong>Brand:</strong> {brand}
          </p>
        </div>
      </Link>
      <div className=" quantityRow ms-2">
        <button className="quantityBtn" onClick={() => handleQuantityChange(-1)}>
          -
        </button>
        <strong> {UNITS.find((u) => u.value === unit)?.label || "Quantity"}:</strong> {quantity}
        <button className="quantityBtn" onClick={() => handleQuantityChange(1)}>
          +
        </button>
      </div>
    </div>
      
    )}
  </>
  );
};


export default FoodCard;

