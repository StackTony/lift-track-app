import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { 
  fetchTrajectoryAnalysis, 
  fetchEventStatistics, 
  fetchMediaAnalysis, 
  clearError 
} from '../redux/slices/analysisSlice';

const AnalysisScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { trajectoryAnalysis, eventStatistics, mediaAnalysis, isLoading, error } = useSelector(state => state.analysis);
  
  const [activeTab, setActiveTab] = useState('trajectory');

  useEffect(() => {
    // 加载分析数据
    dispatch(fetchTrajectoryAnalysis());
    dispatch(fetchEventStatistics());
    dispatch(fetchMediaAnalysis());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      Alert.alert('错误', error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // 渲染轨迹分析卡片
  const renderTrajectoryCard = () => {
    if (!trajectoryAnalysis) return null;
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="map-outline" size={24} color="#007AFF" />
          <Text style={styles.cardTitle}>轨迹分析</Text>
        </View>
        
        <View style={styles.trajectoryStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{trajectoryAnalysis.totalDistance}</Text>
            <Text style={styles.statLabel}>总距离 (km)</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{trajectoryAnalysis.totalDuration}</Text>
            <Text style={styles.statLabel}>总时长</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{trajectoryAnalysis.avgSpeed}</Text>
            <Text style={styles.statLabel}>平均速度 (km/h)</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{trajectoryAnalysis.maxSpeed}</Text>
            <Text style={styles.statLabel}>最高速度 (km/h)</Text>
          </View>
        </View>
        
        <View style={styles.routesList}>
          {trajectoryAnalysis.routes.map(route => (
            <View key={route.id} style={styles.routeItem}>
              <View style={styles.routeInfo}>
                <Text style={styles.routeDate}>{route.date}</Text>
                <Text style={styles.routeDistance}>{route.distance} km</Text>
              </View>
              <Text style={styles.routeDuration}>{route.duration}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // 渲染事件统计卡片
  const renderEventStatsCard = () => {
    if (!eventStatistics) return null;
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="calendar-outline" size={24} color="#007AFF" />
          <Text style={styles.cardTitle}>事件统计</Text>
        </View>
        
        <View style={styles.eventStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{eventStatistics.totalEvents}</Text>
            <Text style={styles.statLabel}>总事件数</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{eventStatistics.totalMedia}</Text>
            <Text style={styles.statLabel}>总媒体数</Text>
          </View>
        </View>
        
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>事件分类</Text>
          <View style={styles.categoryList}>
            {Object.entries(eventStatistics.eventsByCategory).map(([category, count]) => (
              <View key={category} style={styles.categoryItem}>
                <View style={styles.categoryBar}>
                  <View 
                    style={[
                      styles.categoryBarFill, 
                      { width: `${(count / eventStatistics.totalEvents) * 100}%` }
                    ]} 
                  />
                </View>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category}</Text>
                  <Text style={styles.categoryCount}>{count}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
        
        <View style={styles.topEvents}>
          <Text style={styles.chartTitle}>热门事件</Text>
          {eventStatistics.topEvents.map(event => (
            <View key={event.id} style={styles.topEventItem}>
              <Ionicons name="star-outline" size={20} color="#FFD700" />
              <View style={styles.topEventInfo}>
                <Text style={styles.topEventTitle}>{event.title}</Text>
                <Text style={styles.topEventDate}>{event.date}</Text>
              </View>
              <Text style={styles.topEventMedia}>{event.mediaCount} 张媒体</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // 渲染媒体分析卡片
  const renderMediaAnalysisCard = () => {
    if (!mediaAnalysis) return null;
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="images-outline" size={24} color="#007AFF" />
          <Text style={styles.cardTitle}>媒体分析</Text>
        </View>
        
        <View style={styles.mediaStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{mediaAnalysis.totalPhotos}</Text>
            <Text style={styles.statLabel}>照片</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{mediaAnalysis.totalVideos}</Text>
            <Text style={styles.statLabel}>视频</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{mediaAnalysis.totalSize}</Text>
            <Text style={styles.statLabel}>总大小</Text>
          </View>
        </View>
        
        <View style={styles.mediaTypeContainer}>
          <Text style={styles.chartTitle}>媒体类型分布</Text>
          <View style={styles.mediaTypeList}>
            {Object.entries(mediaAnalysis.mediaByType).map(([type, count]) => {
              const total = mediaAnalysis.totalPhotos + mediaAnalysis.totalVideos;
              return (
                <View key={type} style={styles.mediaTypeItem}>
                  <View style={styles.mediaTypeBar}>
                    <View 
                      style={[
                        styles.mediaTypeBarFill, 
                        { width: `${(count / total) * 100}%` }
                      ]} 
                    />
                  </View>
                  <View style={styles.mediaTypeInfo}>
                    <Text style={styles.mediaTypeName}>{type.toUpperCase()}</Text>
                    <Text style={styles.mediaTypeCount}>{count}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        
        <View style={styles.mediaLocationContainer}>
          <Text style={styles.chartTitle}>媒体位置分布</Text>
          <View style={styles.locationList}>
            {mediaAnalysis.mediaByLocation.map((location, index) => (
              <View key={index} style={styles.locationItem}>
                <View style={styles.locationRank}>
                  <Text style={styles.locationRankText}>{index + 1}</Text>
                </View>
                <Text style={styles.locationCity}>{location.city}</Text>
                <Text style={styles.locationCount}>{location.count} 张</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>数据统计</Text>
      </View>
      
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'trajectory' && styles.activeTab]} 
          onPress={() => setActiveTab('trajectory')}
        >
          <Text style={[styles.tabText, activeTab === 'trajectory' && styles.activeTabText]}>轨迹分析</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'events' && styles.activeTab]} 
          onPress={() => setActiveTab('events')}
        >
          <Text style={[styles.tabText, activeTab === 'events' && styles.activeTabText]}>事件统计</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'media' && styles.activeTab]} 
          onPress={() => setActiveTab('media')}
        >
          <Text style={[styles.tabText, activeTab === 'media' && styles.activeTabText]}>媒体分析</Text>
        </TouchableOpacity>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <ScrollView style={styles.content}>
          {activeTab === 'trajectory' && renderTrajectoryCard()}
          {activeTab === 'events' && renderEventStatsCard()}
          {activeTab === 'media' && renderMediaAnalysisCard()}
        </ScrollView>
      )}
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    paddingVertical: 15,
    paddingHorizontal: 10,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#007AFF',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  activeTabText: {
    color: '#007AFF',
    fontWeight: '600',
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
  trajectoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  routesList: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
  },
  routeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDate: {
    fontSize: 14,
    color: '#333',
    marginRight: 10,
  },
  routeDistance: {
    fontSize: 14,
    color: '#666',
  },
  routeDuration: {
    fontSize: 14,
    color: '#666',
  },
  eventStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  chartContainer: {
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  categoryList: {
    marginBottom: 10,
  },
  categoryItem: {
    marginBottom: 12,
  },
  categoryBar: {
    height: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
  },
  categoryBarFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 14,
    color: '#333',
  },
  categoryCount: {
    fontSize: 14,
    color: '#666',
  },
  topEvents: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
  },
  topEventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  topEventInfo: {
    flex: 1,
    marginLeft: 12,
  },
  topEventTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  topEventDate: {
    fontSize: 12,
    color: '#666',
  },
  topEventMedia: {
    fontSize: 14,
    color: '#666',
  },
  mediaStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  mediaTypeContainer: {
    marginBottom: 20,
  },
  mediaTypeList: {
    marginBottom: 10,
  },
  mediaTypeItem: {
    marginBottom: 12,
  },
  mediaTypeBar: {
    height: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
  },
  mediaTypeBarFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  mediaTypeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mediaTypeName: {
    fontSize: 14,
    color: '#333',
  },
  mediaTypeCount: {
    fontSize: 14,
    color: '#666',
  },
  mediaLocationContainer: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
  },
  locationList: {
    marginBottom: 10,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationRankText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  locationCity: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  locationCount: {
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AnalysisScreen;
