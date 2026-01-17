import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, Image, Modal } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'react-native-image-picker';
import { 
  fetchEvents, 
  clearError as clearEventError 
} from '../redux/slices/eventSlice';
import { 
  uploadMedia, 
  fetchEventMedia, 
  deleteMedia, 
  clearError as clearMediaError,
  addLocalMedia
} from '../redux/slices/mediaSlice';

const MediaScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { events, isLoading: eventsLoading, error: eventError } = useSelector(state => state.events);
  const { mediaByEvent, uploadProgress, isUploading, error: mediaError } = useSelector(state => state.media);
  
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [showEventPicker, setShowEventPicker] = useState(false);
  const [isSelectingMedia, setIsSelectingMedia] = useState(false);
  const [selectedMediaIds, setSelectedMediaIds] = useState([]);

  // 合并所有事件的媒体文件
  const allMedia = Object.values(mediaByEvent).flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  useEffect(() => {
    dispatch(fetchEvents());
  }, [dispatch]);

  useEffect(() => {
    // 加载所有事件的媒体文件
    events.forEach(event => {
      dispatch(fetchEventMedia(event.id));
    });
  }, [events, dispatch]);

  useEffect(() => {
    if (eventError) {
      Alert.alert('错误', eventError);
      dispatch(clearEventError());
    }
    if (mediaError) {
      Alert.alert('错误', mediaError);
      dispatch(clearMediaError());
    }
  }, [eventError, mediaError, dispatch]);

  const handlePickMedia = () => {
    if (!events.length) {
      Alert.alert('提示', '请先创建一个事件，然后再上传媒体文件');
      return;
    }

    setShowEventPicker(true);
    route.params = { ...route.params, source: 'gallery' };
  };

  const handleEventSelect = (eventId) => {
    setSelectedEventId(eventId);
    setShowEventPicker(false);
    
    // 配置图片选择器
    const options = {
      mediaType: 'mixed',
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: 5,
    };

    ImagePicker.launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('用户取消了选择');
      } else if (response.errorCode) {
        Alert.alert('错误', response.errorMessage);
      } else {
        // 处理选择的媒体文件
        response.assets?.forEach(asset => {
          if (asset) {
            uploadMediaFile(asset, eventId);
          }
        });
      }
    });
  };

  const handleTakePhoto = () => {
    if (!events.length) {
      Alert.alert('提示', '请先创建一个事件，然后再上传媒体文件');
      return;
    }

    setShowEventPicker(true);
    route.params = { ...route.params, source: 'camera' };
  };

  const handleCameraSelect = (eventId) => {
    setSelectedEventId(eventId);
    setShowEventPicker(false);
    
    // 配置相机
    const options = {
      mediaType: 'photo',
      quality: 0.8,
    };

    ImagePicker.launchCamera(options, (response) => {
      if (response.didCancel) {
        console.log('用户取消了拍照');
      } else if (response.errorCode) {
        Alert.alert('错误', response.errorMessage);
      } else if (response.assets?.[0]) {
        // 处理拍摄的照片
        uploadMediaFile(response.assets[0], eventId);
      }
    });
  };

  const uploadMediaFile = (asset, eventId) => {
    const file = {
      uri: asset.uri,
      type: asset.type,
      name: asset.fileName || `media_${Date.now()}.${asset.uri.split('.').pop()}`,
    };

    // 先添加到本地状态（乐观更新）
    const tempMedia = {
      id: `temp_${Date.now()}`,
      uri: asset.uri,
      type: asset.type,
      eventId: eventId,
      createdAt: new Date().toISOString(),
      isUploading: true,
    };

    dispatch(addLocalMedia({ eventId, media: tempMedia }));

    // 上传到服务器
    dispatch(uploadMedia({ file, eventId }))
      .then(result => {
        if (result.error) {
          Alert.alert('上传失败', result.error.message);
        }
      })
      .catch(error => {
        Alert.alert('上传失败', error.message);
      });
  };

  const handleDeleteMedia = (mediaId, eventId) => {
    Alert.alert(
      '确认删除',
      '确定要删除这个媒体文件吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '删除', 
          style: 'destructive',
          onPress: () => dispatch(deleteMedia({ mediaId, eventId }))
        },
      ]
    );
  };

  const handleToggleSelectMode = () => {
    setIsSelectingMedia(!isSelectingMedia);
    if (!isSelectingMedia) {
      setSelectedMediaIds([]);
    }
  };

  const handleMediaToggle = (mediaId) => {
    if (selectedMediaIds.includes(mediaId)) {
      setSelectedMediaIds(selectedMediaIds.filter(id => id !== mediaId));
    } else {
      setSelectedMediaIds([...selectedMediaIds, mediaId]);
    }
  };

  const renderMediaItem = ({ item }) => {
    const isSelected = selectedMediaIds.includes(item.id);
    const progress = uploadProgress[item.uri] || 0;
    const isMediaUploading = item.isUploading || progress > 0 && progress < 100;

    return (
      <TouchableOpacity 
        style={styles.mediaItem}
        onPress={() => {
          if (isSelectingMedia) {
            handleMediaToggle(item.id);
          } else {
            // 查看媒体详情
            Alert.alert('提示', '媒体详情功能开发中');
          }
        }}
      >
        <Image 
          source={{ uri: item.uri }} 
          style={styles.mediaImage} 
          resizeMode="cover"
        />
        
        {isMediaUploading && (
          <View style={styles.uploadProgressContainer}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.uploadProgressText}>{progress}%</Text>
          </View>
        )}

        {isSelectingMedia && (
          <View style={[styles.selectionIndicator, isSelected && styles.selectionIndicatorSelected]}>
            {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
          </View>
        )}

        {!isSelectingMedia && !isMediaUploading && (
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeleteMedia(item.id, item.eventId)}
          >
            <Ionicons name="trash-outline" size={20} color="#fff" />
          </TouchableOpacity>
        )}

        <View style={styles.mediaInfo}>
          <Text style={styles.mediaDate}>
            {new Date(item.createdAt).toLocaleDateString('zh-CN')}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>我的媒体</Text>
        <View style={styles.headerButtons}>
          {!isSelectingMedia ? (
            <>
              <TouchableOpacity onPress={handleTakePhoto} style={styles.headerButton}>
                <Ionicons name="camera-outline" size={24} color="#007AFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handlePickMedia} style={styles.headerButton}>
                <Ionicons name="add" size={24} color="#007AFF" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity onPress={handleToggleSelectMode} style={styles.headerButton}>
              <Ionicons name="close" size={24} color="#007AFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {allMedia.length > 0 ? (
        <FlatList
          data={allMedia}
          renderItem={renderMediaItem}
          keyExtractor={item => item.id}
          numColumns={3}
          contentContainerStyle={styles.mediaGrid}
          ListHeaderComponent={
            isSelectingMedia ? (
              <View style={styles.selectionHeader}>
                <Text style={styles.selectionText}>已选择 {selectedMediaIds.length} 个媒体</Text>
              </View>
            ) : null
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="images-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>还没有媒体文件</Text>
          <Text style={styles.emptySubtext}>点击右上角添加按钮上传照片或视频</Text>
          <TouchableOpacity 
            style={styles.uploadFirstButton}
            onPress={handlePickMedia}
          >
            <Text style={styles.uploadFirstButtonText}>上传第一张照片</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 事件选择弹窗 */}
      <Modal
        visible={showEventPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEventPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>选择事件</Text>
            <Text style={styles.modalSubtitle}>请为媒体文件选择一个关联事件</Text>
            
            <FlatList
              data={events}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.eventOption}
                  onPress={() => {
                    if (route.params?.source === 'camera') {
                      handleCameraSelect(item.id);
                    } else {
                      handleEventSelect(item.id);
                    }
                  }}
                >
                  <Text style={styles.eventOptionTitle}>{item.title}</Text>
                  <Text style={styles.eventOptionDate}>
                    {new Date(item.date).toLocaleDateString('zh-CN')}
                  </Text>
                </TouchableOpacity>
              )}
            />
            
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowEventPicker(false)}
            >
              <Text style={styles.modalCloseButtonText}>取消</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: 20,
  },
  mediaGrid: {
    padding: 5,
  },
  mediaItem: {
    width: '32%',
    height: 120,
    margin: '0.66%',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  uploadProgressContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadProgressText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  selectionIndicator: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionIndicatorSelected: {
    backgroundColor: '#007AFF',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 4,
  },
  mediaDate: {
    color: '#fff',
    fontSize: 10,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
  },
  uploadFirstButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  uploadFirstButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  selectionHeader: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  selectionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  eventOption: {
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  eventOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  eventOptionDate: {
    fontSize: 12,
    color: '#666',
  },
  modalCloseButton: {
    marginTop: 20,
    paddingVertical: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default MediaScreen;
