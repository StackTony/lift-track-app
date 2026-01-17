import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步操作 - 上传媒体文件
export const uploadMedia = createAsyncThunk(
    'media/uploadMedia',
    async ({ file, eventId }, { rejectWithValue, dispatch }) => {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('eventId', eventId);
        
        // 模拟API调用，实际项目中需要替换为真实API
        return new Promise((resolve) => {
          // 模拟上传进度
          let progress = 0;
          const interval = setInterval(() => {
            progress += 10;
            dispatch(updateUploadProgress({ file: file.uri, progress }));
            if (progress >= 100) {
              clearInterval(interval);
              dispatch(clearUploadProgress(file.uri));
              resolve({ 
                media: { 
                  id: `media_${Date.now()}`, 
                  uri: file.uri, 
                  type: file.type, 
                  eventId, 
                  createdAt: new Date().toISOString() 
                } 
              });
            }
          }, 500);
        });
      } catch (error) {
        return rejectWithValue(error.response?.data || '上传媒体失败');
      }
    }
  );

// 异步操作 - 获取事件媒体列表
export const fetchEventMedia = createAsyncThunk(
  'media/fetchEventMedia',
  async (eventId, { rejectWithValue }) => {
    try {
      // 模拟API调用，实际项目中需要替换为真实API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ eventId, mediaList: [] });
        }, 500);
      });
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取媒体列表失败');
    }
  }
);

// 异步操作 - 删除媒体文件
export const deleteMedia = createAsyncThunk(
  'media/deleteMedia',
  async ({ mediaId, eventId }, { rejectWithValue }) => {
    try {
      // 模拟API调用，实际项目中需要替换为真实API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ mediaId, eventId });
        }, 300);
      });
    } catch (error) {
      return rejectWithValue(error.response?.data || '删除媒体失败');
    }
  }
);

const mediaSlice = createSlice({
  name: 'media',
  initialState: {
    mediaByEvent: {},
    uploadProgress: {},
    isUploading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateUploadProgress: (state, action) => {
      const { file, progress } = action.payload;
      state.uploadProgress[file] = progress;
      state.isUploading = true;
    },
    clearUploadProgress: (state, action) => {
      delete state.uploadProgress[action.payload];
      state.isUploading = Object.keys(state.uploadProgress).length > 0;
    },
    addLocalMedia: (state, action) => {
      const { eventId, media } = action.payload;
      if (!state.mediaByEvent[eventId]) {
        state.mediaByEvent[eventId] = [];
      }
      state.mediaByEvent[eventId].push(media);
    },
    deleteLocalMedia: (state, action) => {
      const { mediaId, eventId } = action.payload;
      if (state.mediaByEvent[eventId]) {
        state.mediaByEvent[eventId] = state.mediaByEvent[eventId].filter(
          media => media.id !== mediaId
        );
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // 上传媒体文件
      .addCase(uploadMedia.pending, (state) => {
        state.error = null;
      })
      .addCase(uploadMedia.fulfilled, (state, action) => {
        const { eventId, media } = action.payload;
        if (!state.mediaByEvent[eventId]) {
          state.mediaByEvent[eventId] = [];
        }
        state.mediaByEvent[eventId].push(media);
      })
      .addCase(uploadMedia.rejected, (state, action) => {
        state.error = action.payload;
      })
      // 获取事件媒体列表
      .addCase(fetchEventMedia.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchEventMedia.fulfilled, (state, action) => {
        const { eventId, mediaList } = action.payload;
        state.mediaByEvent[eventId] = mediaList;
      })
      .addCase(fetchEventMedia.rejected, (state, action) => {
        state.error = action.payload;
      })
      // 删除媒体文件
      .addCase(deleteMedia.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteMedia.fulfilled, (state, action) => {
        const { mediaId, eventId } = action.payload;
        if (state.mediaByEvent[eventId]) {
          state.mediaByEvent[eventId] = state.mediaByEvent[eventId].filter(
            media => media.id !== mediaId
          );
        }
      })
      .addCase(deleteMedia.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  updateUploadProgress, 
  clearUploadProgress, 
  addLocalMedia, 
  deleteLocalMedia 
} = mediaSlice.actions;
export default mediaSlice.reducer;
