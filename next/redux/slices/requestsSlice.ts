"use client";

import { IJoinRequest } from "@/lib/models/JoinRequest";
import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Define the JoinRequestState using the mutable types
interface JoinRequestState {
  data: IJoinRequest[];
  loading: boolean;
  error: any;
}

// Initial state
const initialState: JoinRequestState = {
  data: [],
  loading: false,
  error: null,
};

// Thunk action to fetch pending requestss
export const fetchJoinRequests = createAsyncThunk(
  "joinRequest/fetchjoinrequests",
  async ({ index }: { index: number }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `/api/courses/join-request?index=${index}`
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Error fetching pending joinRequest"
      );
    }
  }
);

// Requests slice creation
const requestsSlice = createSlice({
  name: "joinRequest",
  initialState,
  reducers: {
    removeConfirmedRequest: (state, action) => {
      const requests = state.data.filter((item) => item._id !== action.payload);
      state.data = requests;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJoinRequests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchJoinRequests.fulfilled, (state, action) => {
        state.data = action.payload;
        state.loading = false;
      })
      .addCase(fetchJoinRequests.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      });
  },
});

// Exporting actions
export const {
  removeConfirmedRequest,
  //   setpendingRequestss,
  //   setSubmittedRequestss,
  //   setCreatedRequestss,
} = requestsSlice.actions;

export default requestsSlice.reducer;
