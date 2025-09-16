"use client";

import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export interface IAnalyticsData {
  summary: {
    totals: {
      users: number;
      courses: number;
      assignments: number;
      students: number;
    };
    users: {
      newThisMonth: number;
      basic: number;
      pro: number;
      emailUpdatesEnabled: number;
      totalSessions: number;
      totalFees: number;
      avgSessionsPerUser: number;
      avgFeePerUser: number;
    };
  };
  courses: {
    status: {
      published: number;
      draft: number;
      publishedPercentage: number;
    };
    engagement: {
      averageRating: number;
      avgStudentsPerCourse: number;
    };
    monthlyCreation: { month: string; count: number }[];
  };
  assignments: {
    total: number;
    avgAssignmentsPerCourse: number;
    monthlyCreation: { month: string; count: number }[];
  };
  insights: {
    revenuePerCourse: number;
    studentToCourseRatio: number;
    assignmentToCourseRatio: number;
    userToCourseRatio: number;
  };
}

// Define the AnalyticsState using the mutable types
interface AnalyticsState {
  data: IAnalyticsData | null;
  loading: boolean;
  error: any;
}

// Initial state
const initialState: AnalyticsState = {
  data: null,
  loading: false,
  error: null,
};

// Thunk action to fetch pending analytics
export const fetchAnalytics = createAsyncThunk(
  "analytics/fetchAnalytics",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/analytics`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Error fetching pending analytics"
      );
    }
  }
);

// Analytics slice creation
const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.data = action.payload;
        state.loading = false;
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      });
  },
});

// Exporting actions
// export const {
//   setpendingAnalyticss,
//   setSubmittedAnalyticss,
//   setCreatedAnalyticss,
// } = analyticsSlice.actions;

export default analyticsSlice.reducer;
