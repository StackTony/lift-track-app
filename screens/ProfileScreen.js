import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Switch } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../redux/slices/userSlice';
import { syncLocalData, checkNetworkConnection } from '../redux/slices/syncSlice';
import { getSyncManager } from '../services/SyncManager';

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const syncManager = getSyncManager(dispatch);
  
  const { user } = useSelector(state => state.user);
  const { isOnline, isSyncing, lastSyncTime, pendingSync, syncHistory } = useSelector(state => state.sync);
  
  const [isAutoSyncEnabled, setIsAutoSyncEnabled] = useState(true);
  const [isManualSyncing, setIsManualSyncing] = useState(false);

  useEffect(() => {
    // 初始化同步管理器
    syncManager.initialize();
    
    // 检查网络连接
    dispatch(checkNetworkConnection());
    
    return () => {
      // 清理同步管理器
      syncManager.cleanup();
    };
  }, [dispatch]);

  // 手动触发同步
  const handleManualSync = async () => {
    setIsManualSyncing(true);
    await syncManager.manualSync();
    setIsManualSyncing(false);
  };

  // 切换自动同步开关
  const toggleAutoSync = (value) => {
    setIsAutoSyncEnabled(value);
    if (value) {
      syncManager.resumeSync();
    } else {
      syncManager.pauseSync();
    }
  };

  // 退出登录
  const handleSignOut = () => {
    dispatch(signOut());
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  // 格式化日期时间
  const formatDateTime = (timestamp) => {
    if (!timestamp) return '从未同步';
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>个人中心</Text>
      </View>
      
      <ScrollView style={styles.content}>
        {/* 用户信息卡片 */}
        <View style={styles.card}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person-circle-outline" size={80} color="#007AFF" />
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{user?.name || '用户'}</Text>
              <Text style={styles.userEmail}>{user?.email || '未设置邮箱'}</Text>
              <Text style={styles.userPhone}>{user?.phone || '未设置手机号'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>编辑资料</Text>
          </TouchableOpacity>
        </View>

        {/* 同步设置卡片 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cloud-upload-outline" size={24} color="#007AFF" />
            <Text style={styles.cardTitle}>同步设置</Text>
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>自动同步</Text>
              <Text style={styles.settingDescription}>定期将本地数据同步到服务器</Text>
            </View>
            <Switch 
              value={isAutoSyncEnabled} 
              onValueChange={toggleAutoSync} 
              trackColor={{ false: "#767577", true: "#81b0ff" }}
              thumbColor={isAutoSyncEnabled ? "#007AFF" : "#f4f3f4"}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>网络状态</Text>
              <Text style={styles.settingDescription}>
                {isOnline ? '在线' : '离线（数据将在重新连接后同步）'}
              </Text>
            </View>
            <View style={[styles.networkStatusIndicator, isOnline ? styles.onlineIndicator : styles.offlineIndicator]}>
              <Text style={styles.networkStatusText}>{isOnline ? '在线' : '离线'}</Text>
            </View>
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>最后同步时间</Text>
              <Text style={styles.settingDescription}>{formatDateTime(lastSyncTime)}</Text>
            </View>
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>待同步数据</Text>
              <Text style={styles.settingDescription}>{pendingSync.length} 项数据等待同步</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.syncButton, (isSyncing || isManualSyncing) && styles.syncButtonDisabled]} 
            onPress={handleManualSync}
            disabled={isSyncing || isManualSyncing}
          >
            {isManualSyncing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="sync" size={20} color="#fff" style={styles.syncButtonIcon} />
                <Text style={styles.syncButtonText}>手动同步</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* 同步历史卡片 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="time-outline" size={24} color="#007AFF" />
            <Text style={styles.cardTitle}>同步历史</Text>
          </View>
          
          {syncHistory.length > 0 ? (
            <View style={styles.historyList}>
              {syncHistory.map((history, index) => (
                <View key={index} style={styles.historyItem}>
                  <View style={styles.historyLeft}>
                    <Ionicons 
                      name={history.status === 'success' ? 'checkmark-circle-outline' : 'alert-circle-outline'} 
                      size={24} 
                      color={history.status === 'success' ? '#4CAF50' : '#FF9800'} 
                    />
                    <View style={styles.historyInfo}>
                      <Text style={styles.historyStatus}>
                        {history.status === 'success' ? '同步成功' : '同步失败'}
                      </Text>
                      <Text style={styles.historyTime}>{formatDateTime(history.timestamp)}</Text>
                    </View>
                  </View>
                  {history.syncedCount && (
                    <Text style={styles.historyCount}>{history.syncedCount} 项</Text>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyHistory}>
              <Ionicons name="time-outline" size={48} color="#ccc" />
              <Text style={styles.emptyHistoryText}>暂无同步历史</Text>
            </View>
          )}
        </View>

        {/* 设置卡片 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="settings-outline" size={24} color="#007AFF" />
            <Text style={styles.cardTitle}>设置</Text>
          </View>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.settingIcon} />
              <Text style={styles.settingLabel}>隐私设置</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={20} color="#666" style={styles.settingIcon} />
              <Text style={styles.settingLabel}>通知设置</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="help-circle-outline" size={20} color="#666" style={styles.settingIcon} />
              <Text style={styles.settingLabel}>帮助与反馈</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="information-circle-outline" size={20} color="#666" style={styles.settingIcon} />
              <Text style={styles.settingLabel}>关于我们</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
        </View>

        {/* 退出登录按钮 */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color="#fff" style={styles.signOutIcon} />
          <Text style={styles.signOutText}>退出登录</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    marginRight: 15,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: '#666',
  },
  editButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#007AFF',
    borderRadius: 20,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
  },
  networkStatusIndicator: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  onlineIndicator: {
    backgroundColor: '#E8F5E9',
  },
  offlineIndicator: {
    backgroundColor: '#FFF8E1',
  },
  networkStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  syncButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  syncButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  syncButtonIcon: {
    marginRight: 8,
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  historyList: {
    marginTop: 10,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  historyInfo: {
    marginLeft: 12,
    flex: 1,
  },
  historyStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 12,
    color: '#666',
  },
  historyCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyHistoryText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
  signOutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    borderRadius: 8,
    marginBottom: 30,
  },
  signOutIcon: {
    marginRight: 8,
  },
  signOutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;
