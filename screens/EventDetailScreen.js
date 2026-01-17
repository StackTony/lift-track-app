import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { 
  fetchEventDetail, 
  clearSelectedEvent, 
  clearError 
} from '../redux/slices/eventSlice';
import { 
  fetchEventMedia, 
  deleteMedia, 
  clearError as clearMediaError 
} from '../redux/slices/mediaSlice';

const EventDetailScreen = ({ navigation, route }) => {
  const { eventId } = route.params;
  const dispatch = useDispatch();
  
  const { selectedEvent, isLoading: eventLoading, error: eventError } = useSelector(state => state.events);
  const { mediaByEvent, isLoading: mediaLoading, error: mediaError } = useSelector(state => state.media);
  const [isDeleting, setIsDeleting] = useState(false);

  const eventMedia = mediaByEvent[eventId] || [];

  useEffect(() => {
    dispatch(fetchEventDetail(eventId));
    dispatch(fetchEventMedia(eventId));

    return () => {
      dispatch(clearSelectedEvent());
    };
  }, [eventId, dispatch]);

  useEffect(() => {
    if (eventError) {
      Alert.alert('错误', eventError);
      dispatch(clearError());
    }
    if (mediaError) {
      Alert.alert('错误', mediaError);
      dispatch(clearMediaError());
    }
  }, [eventError, mediaError, dispatch]);

  const handleDeleteMedia = (mediaId) => {
    Alert.alert(
      '确认删除',
      '确定要删除这个媒体文件吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '删除', 
          style: 'destructive',
          onPress: () => {
            setIsDeleting(true);
            dispatch(deleteMedia({ mediaId, eventId }))
              .then(() => setIsDeleting(false))
              .catch(() => setIsDeleting(false));
          }
        },
      ]
    );
  };

  const handleAddMedia = () => {
    // 实现添加媒体文件的功能
    Alert.alert('提示', '添加媒体功能开发中');
  };

  if (eventLoading || !selectedEvent) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const formattedDate = new Date(selectedEvent.date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.title}>事件详情</Text>
          <TouchableOpacity onPress={handleAddMedia}>
            <Ionicons name="add-circle-outline" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.eventTitle}>{selectedEvent.title}</Text>
          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.metaText}>{formattedDate}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.metaText}>{selectedEvent.location}</Text>
            </View>
          </View>

          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionTitle}>事件描述</Text>
            <Text style={styles.description}>{selectedEvent.description}</Text>
          </View>

          <View style={styles.mediaSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>媒体文件</Text>
              <Text style={styles.mediaCount}>{eventMedia.length} 个文件</Text>
            </View>
            
            {mediaLoading ? (
              <ActivityIndicator size="small" color="#007AFF" style={styles.mediaLoading} />
            ) : eventMedia.length > 0 ? (
              <View style={styles.mediaGrid}>
                {eventMedia.map((media) => (
                  <View key={media.id} style={styles.mediaItem}>
                    <Image 
                      source={{ uri: media.url }} 
                      style={styles.mediaImage} 
                      resizeMode="cover"
                    />
                    <TouchableOpacity 
                      style={styles.deleteMediaButton}
                      onPress={() => handleDeleteMedia(media.id)}
                      disabled={isDeleting}
                    >
                      <Ionicons name="trash-outline" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.noMediaContainer}>
                <Ionicons name="images-outline" size={64} color="#ccc" />
                <Text style={styles.noMediaText}>暂无媒体文件</Text>
                <TouchableOpacity 
                  style={styles.addMediaButton}
                  onPress={handleAddMedia}
                >
                  <Text style={styles.addMediaButtonText}>添加媒体文件</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    padding: 20,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  descriptionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  mediaSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mediaCount: {
    fontSize: 14,
    color: '#666',
  },
  mediaLoading: {
    marginVertical: 20,
    alignSelf: 'center',
  },
  mediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  mediaItem: {
    width: '48%',
    height: 150,
    marginBottom: 15,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  deleteMediaButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noMediaContainer: {
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  noMediaText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 20,
  },
  addMediaButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  addMediaButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default EventDetailScreen;
