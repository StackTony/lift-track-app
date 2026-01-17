import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步操作 - 获取轨迹分析数据
export const fetchTrajectoryAnalysis = createAsyncThunk(
  'analysis/fetchTrajectoryAnalysis',
  async (_, { rejectWithValue }) => {
    try {
      // 模拟API调用，实际项目中需要替换为真实API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            totalDistance: 125.5,
            totalDuration: '23:45:30',
            maxSpeed: 85.0,
            avgSpeed: 5.3,
            routes: [
              {
                id: 'route_1',
                distance: 45.2,
                duration: '8:30:00',
                startPoint: { latitude: 39.9042, longitude: 116.4074 },
                endPoint: { latitude: 31.2304, longitude: 121.4737 },
                points: [
                  { latitude: 39.9042, longitude: 116.4074 },
                  { latitude: 32.0603, longitude: 118.7969 },
                  { latitude: 31.2304, longitude: 121.4737 },
                ],
                date: '2026-01-10',
              },
              {
                id: 'route_2',
                distance: 80.3,
                duration: '15:15:30',
                startPoint: { latitude: 31.2304, longitude: 121.4737 },
                endPoint: { latitude: 23.1291, longitude: 113.2644 },
                points: [
                  { latitude: 31.2304, longitude: 121.4737 },
                  { latitude: 23.1291, longitude: 113.2644 },
                ],
                date: '2026-01-15',
              },
            ],
          });
        }, 1000);
      });
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取轨迹分析数据失败');
    }
  }
);

// 异步操作 - 获取事件统计数据
export const fetchEventStatistics = createAsyncThunk(
  'analysis/fetchEventStatistics',
  async (_, { rejectWithValue }) => {
    try {
      // 模拟API调用，实际项目中需要替换为真实API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            totalEvents: 25,
            totalMedia: 128,
            eventsByCategory: {
              '旅行': 8,
              '工作': 5,
              '聚会': 4,
              '运动': 3,
              '学习': 2,
              '其他': 3,
            },
            eventsByMonth: {
              '2026-01': 12,
              '2025-12': 8,
              '2025-11': 5,
            },
            topEvents: [
              { id: 'event_1', title: '北京之旅', mediaCount: 32, date: '2026-01-10' },
              { id: 'event_2', title: '上海会议', mediaCount: 24, date: '2026-01-12' },
              { id: 'event_3', title: '朋友聚会', mediaCount: 18, date: '2026-01-15' },
            ],
          });
        }, 800);
      });
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取事件统计数据失败');
    }
  }
);

// 异步操作 - 获取媒体分析数据
export const fetchMediaAnalysis = createAsyncThunk(
  'analysis/fetchMediaAnalysis',
  async (_, { rejectWithValue }) => {
    try {
      // 模拟API调用，实际项目中需要替换为真实API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            totalPhotos: 102,
            totalVideos: 26,
            totalSize: '2.4 GB',
            mediaByType: {
              'jpg': 78,
              'png': 24,
              'mp4': 20,
              'mov': 6,
            },
            mediaByLocation: [
              { city: '北京', count: 45 },
              { city: '上海', count: 38 },
              { city: '广州', count: 22 },
              { city: '深圳', count: 23 },
            ],
          });
        }, 600);
      });
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取媒体分析数据失败');
    }
  }
);

const analysisSlice = createSlice({
  name: 'analysis',
  initialState: {
    trajectoryAnalysis: null,
    eventStatistics: null,
    mediaAnalysis: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // 轨迹分析数据
      .addCase(fetchTrajectoryAnalysis.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTrajectoryAnalysis.fulfilled, (state, action) => {
        state.isLoading = false;
        state.trajectoryAnalysis = action.payload;
      })
      .addCase(fetchTrajectoryAnalysis.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // 事件统计数据
      .addCase(fetchEventStatistics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEventStatistics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.eventStatistics = action.payload;
      })
      .addCase(fetchEventStatistics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // 媒体分析数据
      .addCase(fetchMediaAnalysis.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMediaAnalysis.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mediaAnalysis = action.payload;
      })
      .addCase(fetchMediaAnalysis.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = analysisSlice.actions;
export default analysisSlice.reducer;
