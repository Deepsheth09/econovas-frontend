import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
// ! Slices
import authSliceReducer from "../features/authSlice";
import locationSliceReducer from "../features/locationSlice";
import categoriesSliceReducer from "../features/categorySlice";

const rootReducers = combineReducers({
  auth: authSliceReducer,
  location: locationSliceReducer,
  categories: categoriesSliceReducer,
});

const persistConfig = {
  key: "root",
  storage,
};

const persistedReducer = persistReducer(persistConfig, rootReducers);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
