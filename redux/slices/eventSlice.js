import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步操作 - 获取所有事件
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('https://api.lifetrack.com/events');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取事件列表失败');
    }
  }
);

// 异步操作 - 创建新事件
export const createEvent = createAsyncThunk(
  'events/createEvent',
  async (eventData, { rejectWithValue }) => {
    try {
      const response = await axios.post('https://api.lifetrack.com/events', eventData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '创建事件失败');
    }
  }
);

// 异步操作 - 更新事件
export const updateEvent = createAsyncThunk(
  'events/updateEvent',
  async ({ id, eventData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`https://api.lifetrack.com/events/${id}`, eventData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '更新事件失败');
    }
  }
);

// 异步操作 - 删除事件
export const deleteEvent = createAsyncThunk(
  'events/deleteEvent',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`https://api.lifetrack.com/events/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || '删除事件失败');
    }
  }
);

// 异步操作 - 获取事件详情
export const fetchEventDetail = createAsyncThunk(
  'events/fetchEventDetail',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`https://api.lifetrack.com/events/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取事件详情失败');
    }
  }
);

const eventSlice = createSlice({
  name: 'events',
  initialState: {
    events: [],
    selectedEvent: null,
    isLoading: false,
    error: null,
    total: 0,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedEvent: (state) => {
      state.selectedEvent = null;
    },
    addLocalEvent: (state, action) => {
      state.events.unshift(action.payload);
    },
    updateLocalEvent: (state, action) => {
      const index = state.events.findIndex(event => event.id === action.payload.id);
      if (index !== -1) {
        state.events[index] = action.payload;
      }
      if (state.selectedEvent && state.selectedEvent.id === action.payload.id) {
        state.selectedEvent = action.payload;
      }
    },
    deleteLocalEvent: (state, action) => {
      state.events = state.events.filter(event => event.id !== action.payload);
      if (state.selectedEvent && state.selectedEvent.id === action.payload) {
        state.selectedEvent = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // 获取所有事件
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload.data;
        state.total = action.payload.total;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // 创建事件
      .addCase(createEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // 更新事件
      .addCase(updateEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.events.findIndex(event => event.id === action.payload.id);
        if (index !== -1) {
          state.events[index] = action.payload;
        }
        if (state.selectedEvent && state.selectedEvent.id === action.payload.id) {
          state.selectedEvent = action.payload;
        }
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // 删除事件
      .addCase(deleteEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = state.events.filter(event => event.id !== action.payload);
        state.total -= 1;
        if (state.selectedEvent && state.selectedEvent.id === action.payload) {
          state.selectedEvent = null;
        }
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // 获取事件详情
      .addCase(fetchEventDetail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEventDetail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedEvent = action.payload;
      })
      .addCase(fetchEventDetail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  clearSelectedEvent, 
  addLocalEvent, 
  updateLocalEvent, 
  deleteLocalEvent 
} = eventSlice.actions;
export default eventSlice.reducer;
