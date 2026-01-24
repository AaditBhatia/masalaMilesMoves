// src/features/myFeature/myFeatureSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface MyFeatureState {
  data: string[];
  loading: boolean;
  error: string | null;
}

const initialState: MyFeatureState = {
  data: [],
  loading: false,
  error: null,
};

const myFeatureSlice = createSlice({
  name: 'myFeature',
  initialState,
  reducers: {
    fetchMyFeatureData: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchMyFeatureDataSuccess: (state, action: PayloadAction<string[]>) => {
      state.data = action.payload;
      state.loading = false;
    },
    fetchMyFeatureDataFailure: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const { fetchMyFeatureData, fetchMyFeatureDataSuccess, fetchMyFeatureDataFailure } =
  myFeatureSlice.actions;
export default myFeatureSlice.reducer;

// src/features/myFeature/MyFeatureComponent.tsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import {
  fetchMyFeatureData,
  fetchMyFeatureDataSuccess,
  fetchMyFeatureDataFailure,
} from './myFeatureSlice';

const MyFeatureComponent: React.FC = () => {
  const dispatch = useDispatch();
  const { data, loading, error } = useSelector((state: RootState) => state.myFeature);

  useEffect(() => {
    dispatch(fetchMyFeatureData());

    // Simulate an asynchronous data fetch
    setTimeout(() => {
      const mockData = ['Item 1', 'Item 2', 'Item 3'];
      dispatch(fetchMyFeatureDataSuccess(mockData));
    }, 2000);
  }, [dispatch]);

  return (
    <div>
      <h2>My Feature</h2>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div>Error: {error}</div>
      ) : (
        <ul>
          {data.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyFeatureComponent;