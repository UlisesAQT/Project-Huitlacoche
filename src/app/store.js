import {configureStore} from '@reduxjs/toolkit';
import foodSlice from '../features/food/foodSlice'


export const store = configureStore({
    reducer: {
       food : foodSlice
    }
});