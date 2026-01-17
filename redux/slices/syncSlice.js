import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// 异步操作 - 检查网络连接
export const checkNetworkConnection = createAsyncThunk(
  'sync/checkNetworkConnection',
  async (_, { rejectWithValue }) => {
    try {
      // 模拟网络连接检查
      return new Promise((resolve) => {
        setTimeout(() => {
          // 随机返回在线或离线状态（80%概率在线）
          resolve(Math.random() > 0.2);
        }, 300);
      });
    } catch (error) {
      return false;
    }
  }
);

// 异步操作 - 同步本地数据到服务器
export const syncLocalData = createAsyncThunk(
  'sync/syncLocalData',
  async (_, { rejectWithValue, getState }) => {
    try {
      const { sync } = getState();
      const { pendingSync } = sync;
      
      if (pendingSync.length === 0) {
        return { syncedCount: 0 };
      }
      
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          // 清除已同步的数据
          AsyncStorage.removeItem('pendingSync');
          
          resolve({
            syncedCount: pendingSync.length,
            syncedData: pendingSync,
            serverResponse: { status: 'success', message: '数据同步成功' },
          });
        }, 1500);
      });
    } catch (error) {
      return rejectWithValue('数据同步失败');
    }
  }
);

// 异步操作 - 获取离线数据
export const getOfflineData = createAsyncThunk(
  'sync/getOfflineData',
  async (_, { rejectWithValue }) => {
    try {
      const offlineDataJson = await AsyncStorage.getItem('offlineData');
      return offlineDataJson ? JSON.parse(offlineDataJson) : {};
    } catch (error) {
      return rejectWithValue('获取离线数据失败');
    }
  }
);

// 异步操作 - 保存数据到离线存储
export const saveToOfflineStorage = createAsyncThunk(
  'sync/saveToOfflineStorage',
  async ({ type, data }, { rejectWithValue }) => {
    try {
      const offlineDataJson = await AsyncStorage.getItem('offlineData');
      const offlineData = offlineDataJson ? JSON.parse(offlineDataJson) : {};
      
      if (!offlineData[type]) {
        offlineData[type] = [];
      }
      
      offlineData[type].push(data);
      await AsyncStorage.setItem('offlineData', JSON.stringify(offlineData));
      
      return { type, data, offlineData };
    } catch (error) {
      return rejectWithValue('保存到离线存储失败');
    }
  }
);

const syncSlice = createSlice({
  name: 'sync',
  initialState: {
    isOnline: true,
    isSyncing: false,
    pendingSync: [],
    lastSyncTime: null,
    syncHistory: [],
    offlineData: {},
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setOnlineStatus: (state, action) => {
      state.isOnline = action.payload;
    },
    addToPendingSync: (state, action) => {
      state.pendingSync.push(action.payload);
    },
    clearPendingSync: (state) => {
      state.pendingSync = [];
    },
    updateLastSyncTime: (state) => {
      state.lastSyncTime = new Date().toISOString();
    },
    addToSyncHistory: (state, action) => {
      state.syncHistory.unshift(action.payload);
      // 只保留最近10条同步记录
      if (state.syncHistory.length > 10) {
        state.syncHistory.pop();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // 检查网络连接
      .addCase(checkNetworkConnection.fulfilled, (state, action) => {
        state.isOnline = action.payload;
      })
      // 同步本地数据到服务器
      .addCase(syncLocalData.pending, (state) => {
        state.isSyncing = true;
        state.error = null;
      })
      .addCase(syncLocalData.fulfilled, (state, action) => {
        state.isSyncing = false;
        state.pendingSync = [];
        state.lastSyncTime = new Date().toISOString();
        state.syncHistory.unshift({
          timestamp: new Date().toISOString(),
          syncedCount: action.payload.syncedCount,
          status: 'success',
        });
        if (state.syncHistory.length > 10) {
          state.syncHistory.pop();
        }
      })
      .addCase(syncLocalData.rejected, (state, action) => {
        state.isSyncing = false;
        state.error = action.payload;
        state.syncHistory.unshift({
          timestamp: new Date().toISOString(),
          status: 'failed',
          error: action.payload,
        });
        if (state.syncHistory.length > 10) {
          state.syncHistory.pop();
        }
      })
      // 获取离线数据
      .addCase(getOfflineData.fulfilled, (state, action) => {
        state.offlineData = action.payload;
      })
      // 保存数据到离线存储
      .addCase(saveToOfflineStorage.fulfilled, (state, action) => {
        state.offlineData = action.payload.offlineData;
      });
  },
});

export const {
  clearError,
  setOnlineStatus,
  addToPendingSync,
  clearPendingSync,
  updateLastSyncTime,
  addToSyncHistory,
} = syncSlice.actions;
export default syncSlice.reducer;
