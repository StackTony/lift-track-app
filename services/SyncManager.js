import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkNetworkConnection, syncLocalData, saveToOfflineStorage } from '../redux/slices/syncSlice';

// 同步管理器类 - 管理应用的数据同步和离线功能
class SyncManager {
  constructor(dispatch) {
    this.dispatch = dispatch;
    this.syncInterval = null;
    this.networkCheckInterval = null;
    this.isInitialized = false;
  }

  // 初始化同步管理器
  async initialize() {
    if (this.isInitialized) return;

    // 检查网络连接
    await this.dispatch(checkNetworkConnection());

    // 设置定期同步和网络检查
    this.setupSyncIntervals();

    this.isInitialized = true;
  }

  // 设置定期同步和网络检查
  setupSyncIntervals() {
    // 每30分钟检查一次网络连接
    this.networkCheckInterval = setInterval(() => {
      this.dispatch(checkNetworkConnection());
    }, 30 * 60 * 1000);

    // 每15分钟尝试同步一次数据
    this.syncInterval = setInterval(() => {
      this.dispatch(syncLocalData());
    }, 15 * 60 * 1000);
  }

  // 手动触发数据同步
  async manualSync() {
    return await this.dispatch(syncLocalData());
  }

  // 保存数据到离线存储
  async saveToOffline(type, data) {
    return await this.dispatch(saveToOfflineStorage({ type, data }));
  }

  // 检查网络连接
  async checkConnection() {
    return await this.dispatch(checkNetworkConnection());
  }

  // 暂停定期同步
  pauseSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  // 恢复定期同步
  resumeSync() {
    if (!this.syncInterval) {
      this.setupSyncIntervals();
    }
  }

  // 清理资源
  cleanup() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.networkCheckInterval) {
      clearInterval(this.networkCheckInterval);
      this.networkCheckInterval = null;
    }

    this.isInitialized = false;
  }

  // 获取未同步的数据计数
  getPendingSyncCount(state) {
    return state.sync?.pendingSync?.length || 0;
  }

  // 获取最后同步时间
  getLastSyncTime(state) {
    return state.sync?.lastSyncTime;
  }

  // 判断是否正在同步
  isSyncing(state) {
    return state.sync?.isSyncing || false;
  }

  // 判断是否在线
  isOnline(state) {
    return state.sync?.isOnline || false;
  }
}

// 导出同步管理器实例
let syncManagerInstance = null;

export const getSyncManager = (dispatch) => {
  if (!syncManagerInstance) {
    syncManagerInstance = new SyncManager(dispatch);
  }
  return syncManagerInstance;
};

export default SyncManager;
