import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步操作 - 生成轨迹
export const generateTrajectory = createAsyncThunk(
  'map/generateTrajectory',
  async (eventIds, { rejectWithValue }) => {
    try {
      const response = await axios.post('https://api.lifetrack.com/map/generate-trajectory', { eventIds });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '生成轨迹失败');
    }
  }
);

// 异步操作 - 获取轨迹详情
export const fetchTrajectoryDetail = createAsyncThunk(
  'map/fetchTrajectoryDetail',
  async (trajectoryId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`https://api.lifetrack.com/map/trajectory/${trajectoryId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取轨迹详情失败');
    }
  }
);

// 异步操作 - 保存轨迹
export const saveTrajectory = createAsyncThunk(
  'map/saveTrajectory',
  async (trajectoryData, { rejectWithValue }) => {
    try {
      const response = await axios.post('https://api.lifetrack.com/map/trajectory', trajectoryData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '保存轨迹失败');
    }
  }
);

// 异步操作 - 获取用户保存的轨迹列表
export const fetchUserTrajectories = createAsyncThunk(
  'map/fetchUserTrajectories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('https://api.lifetrack.com/map/trajectories');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取轨迹列表失败');
    }
  }
);

const mapSlice = createSlice({
  name: 'map',
  initialState: {
    markers: [],
    polylines: [],
    generatedTrajectories: [],
    savedTrajectories: [],
    selectedTrajectory: null,
    mapRegion: {
      latitude: 39.9042,
      longitude: 116.4074,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    },
    isGenerating: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setMapRegion: (state, action) => {
      state.mapRegion = action.payload;
    },
    addMarker: (state, action) => {
      state.markers.push(action.payload);
    },
    removeMarker: (state, action) => {
      state.markers = state.markers.filter(marker => marker.id !== action.payload);
    },
    updateMarker: (state, action) => {
      const index = state.markers.findIndex(marker => marker.id === action.payload.id);
      if (index !== -1) {
        state.markers[index] = action.payload;
      }
    },
    clearMarkers: (state) => {
      state.markers = [];
    },
    addPolyline: (state, action) => {
      state.polylines.push(action.payload);
    },
    removePolyline: (state, action) => {
      state.polylines = state.polylines.filter(polyline => polyline.id !== action.payload);
    },
    clearPolylines: (state) => {
      state.polylines = [];
    },
    setSelectedTrajectory: (state, action) => {
      state.selectedTrajectory = action.payload;
    },
    clearSelectedTrajectory: (state) => {
      state.selectedTrajectory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // 生成轨迹
      .addCase(generateTrajectory.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateTrajectory.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.generatedTrajectories.push(action.payload);
        state.polylines = action.payload.polylines;
        state.markers = action.payload.markers;
      })
      .addCase(generateTrajectory.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload;
      })
      // 获取轨迹详情
      .addCase(fetchTrajectoryDetail.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchTrajectoryDetail.fulfilled, (state, action) => {
        state.selectedTrajectory = action.payload;
        state.polylines = action.payload.polylines;
        state.markers = action.payload.markers;
      })
      .addCase(fetchTrajectoryDetail.rejected, (state, action) => {
        state.error = action.payload;
      })
      // 保存轨迹
      .addCase(saveTrajectory.pending, (state) => {
        state.error = null;
      })
      .addCase(saveTrajectory.fulfilled, (state, action) => {
        state.savedTrajectories.push(action.payload);
      })
      .addCase(saveTrajectory.rejected, (state, action) => {
        state.error = action.payload;
      })
      // 获取用户保存的轨迹列表
      .addCase(fetchUserTrajectories.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchUserTrajectories.fulfilled, (state, action) => {
        state.savedTrajectories = action.payload;
      })
      .addCase(fetchUserTrajectories.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  setMapRegion,
  addMarker,
  removeMarker,
  updateMarker,
  clearMarkers,
  addPolyline,
  removePolyline,
  clearPolylines,
  setSelectedTrajectory,
  clearSelectedTrajectory,
} = mapSlice.actions;
export default mapSlice.reducer;
