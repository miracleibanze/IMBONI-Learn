"use client";

import axios from "axios";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface INotification {
  _id?: string;
  title?: string;
  message: string;
  needComfirm?: boolean;
  createdAt?: number;
  tag?: string;
  href?: string;
  removed?: true;
}

interface NotificationsState {
  system: INotification[];
  general: INotification[];
  unreadMessages: string[];
  silent: boolean;
  unreadMessageStatus: boolean;
}

const initialState: NotificationsState = {
  system: [],
  general: [],
  unreadMessages: [],
  silent: true,
  unreadMessageStatus: false,
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/user/notifications`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);
export const addGeneralNotification = createAsyncThunk(
  "notifications/addGeneralNotification",
  async (notification: Partial<INotification>, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/user/notifications`, notification);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);
export const removeGeneralNotification = createAsyncThunk(
  "notifications/removeGeneralNotification",
  async (notificationId: string, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `/api/user/notifications?id=${notificationId}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const clearAllNotifications = createAsyncThunk(
  "notifications/clearAllNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`/api/user/notifications`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addSystemNotification: (state, action: PayloadAction<INotification>) => {
      const { tag } = action.payload;
      state.silent = false;
      let structuredNotification =
        tag && state.system.find((n) => n.tag === tag);

      if (structuredNotification) {
        structuredNotification = {
          ...structuredNotification,
          title: action.payload.title,
        };
        const notifications = state.system.filter((n) => n.tag !== tag);
        state.system = [...notifications, structuredNotification];
        return;
      }
      const _id = Date.now().toString();
      const createdAt = Date.now();
      structuredNotification = { ...action.payload, _id, createdAt };
      state.system.push(structuredNotification);
    },

    addUnreadMessage: (state, action: PayloadAction<string>) => {
      state.silent = false;
      if (!state.unreadMessages.includes(action.payload)) {
        state.unreadMessages.push(action.payload);
        state.unreadMessageStatus = true;
      }
    },

    removeUnreadMessage: (state, action: PayloadAction<string>) => {
      state.unreadMessages = state.unreadMessages.filter(
        (n) => n !== action.payload
      );
    },

    removeSystemNotification: (state, action: PayloadAction<string>) => {
      state.system = state.system.filter((n) => n._id !== action.payload);
    },
    removeSystemNotifications: (state) => {
      state.system = [];
    },

    removeOneNotification: (state, action: PayloadAction<string>) => {
      state.general = state.general.filter((n) => n._id !== action.payload);
    },

    silenceAllNotifications: (state) => {
      state.silent = true;
    },

    silenceUnreadMessageNotifications: (state) => {
      state.unreadMessageStatus = false;
      const hasActiveGeneral = state.general.length > 0;
      // console.log("silenceUnreadMessageNotification off");
      if (!hasActiveGeneral) {
        if (
          state.general.length > 0 &&
          state.general[state.general.length - 1].tag === "unreadMessages"
        )
          state.silent = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(
        fetchNotifications.fulfilled,
        (state, action: PayloadAction<INotification[]>) => {
          if (action.payload.length > 0) state.silent = false;
          state.general = action.payload;
        }
      )
      .addCase(
        addGeneralNotification.fulfilled,
        (state, action: PayloadAction<INotification[]>) => {
          state.general = action.payload;
          if (action.payload.length > 0) state.silent = false;
        }
      )
      .addCase(
        removeGeneralNotification.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.general = state.general.filter((n) => n._id !== action.payload);
        }
      )
      .addCase(
        clearAllNotifications.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.general = [];
        }
      );
  },
});

export const {
  addSystemNotification,
  removeSystemNotification,
  removeSystemNotifications,
  removeOneNotification,
  addUnreadMessage,
  removeUnreadMessage,
  silenceAllNotifications,
  silenceUnreadMessageNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
