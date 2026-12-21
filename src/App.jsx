
// theme FIRST: App.css uses its variables, so they have to exist before App.css loads
import "./styles/theme.css";
import "./App.css";
import Header from "./components/Header";
import { useDispatch, } from "react-redux";
import {fetchFood} from './features/food/foodSlice.js'
import { useEffect } from "react";
import { Routes, Route } from 'react-router-dom';
import FoodInventoryPage from './pages/FoodInventoryPage.jsx'
import FoodCardDetailPage from './pages/FoodCardDetailPage.jsx'
import 'bootstrap-icons/font/bootstrap-icons.css';


function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchFood());
  }, [dispatch]);

  return (
    <>
      <div className="App">
        <Header />
          <Routes>
              <Route path='/' element={<FoodInventoryPage/>} />
              <Route path='/directory/:foodCardId' element={<FoodCardDetailPage/>}/>
          </Routes>
        
      </div>
    </>
  );
}

export default App;

// THIS IS WHERE YOU PUT THE PIECES TOGETHER
