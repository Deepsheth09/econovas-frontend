import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getCategoriesApi,
  createCategoryApi,
  deleteCategoryApi,
  hideSystemCategoryApi,
  updateCategoryApi,
} from "../api/categoryApi";

export const fetchCategories = createAsyncThunk(
  "categories/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getCategoriesApi();
      return res.data.categories;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const addCategory = createAsyncThunk(
  "categories/add",
  async ({ name, type, icon }, { rejectWithValue }) => {
    try {
      const res = await createCategoryApi({ name, type, icon });
      return res.data.category;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const updateUserCategory = createAsyncThunk(
  "categories/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await updateCategoryApi(id, data);
      return res.data.category;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const deleteUserCategory = createAsyncThunk(
  "categories/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteCategoryApi(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const hideSystemCategory = createAsyncThunk(
  "categories/hide",
  async ({ systemCategoryId, hide }, { rejectWithValue }) => {
    try {
      await hideSystemCategoryApi(systemCategoryId, hide);
      return { systemCategoryId, hide };
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const categorySlice = createSlice({
  name: "categories",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      // GET categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ADD category
      .addCase(addCategory.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })

      // UPDATE user category
      .addCase(updateUserCategory.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (cat) => cat.id === action.payload.id
        );
        if (index !== -1) state.items[index] = action.payload;
      })

      // DELETE user category
      .addCase(deleteUserCategory.fulfilled, (state, action) => {
        state.items = state.items.filter((cat) => cat.id !== action.payload);
      })

      // HIDE system category
      .addCase(hideSystemCategory.fulfilled, (state, action) => {
        const { systemCategoryId, hide } = action.payload;
        if (hide) {
          state.items = state.items.filter(
            (cat) => cat.id !== systemCategoryId
          );
        }
      });
  },
});

export default categorySlice.reducer;
