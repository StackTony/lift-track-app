import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { 
  fetchEvents, 
  clearError 
} from '../redux/slices/eventSlice';
import { 
  setMapRegion, 
  generateTrajectory, 
  clearError as clearMapError 
} from '../redux/slices/mapSlice';

const MapScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { events, isLoading: eventsLoading, error: eventsError } = useSelector(state => state.events);
  const { mapRegion, markers, polylines, isGenerating, error: mapError } = useSelector(state => state.map);
  const [isSelectingEvents, setIsSelectingEvents] = useState(false);
  const [selectedEventIds, setSelectedEventIds] = useState([]);

  useEffect(() => {
    dispatch(fetchEvents());
  }, [dispatch]);

  useEffect(() => {
    if (eventsError) {
      Alert.alert('错误', eventsError);
      dispatch(clearError());
    }
    if (mapError) {
      Alert.alert('错误', mapError);
      dispatch(clearMapError());
    }
  }, [eventsError, mapError, dispatch]);

  const handleMapPress = (event) => {
    // 可以在这里实现点击地图添加标记的功能
  };

  const handleRegionChange = (region) => {
    dispatch(setMapRegion(region));
  };

  const handleToggleSelectMode = () => {
    setIsSelectingEvents(!isSelectingEvents);
    if (!isSelectingEvents) {
      setSelectedEventIds([]);
    }
  };

  const handleEventToggle = (eventId) => {
    if (selectedEventIds.includes(eventId)) {
      setSelectedEventIds(selectedEventIds.filter(id => id !== eventId));
    } else {
      setSelectedEventIds([...selectedEventIds, eventId]);
    }
  };

  const handleGenerateTrajectory = () => {
    if (selectedEventIds.length < 2) {
      Alert.alert('提示', '请至少选择两个事件来生成轨迹');
      return;
    }
    dispatch(generateTrajectory(selectedEventIds));
    setIsSelectingEvents(false);
    setSelectedEventIds([]);
  };

  const renderMarkers = () => {
    return events.map(event => {
      const isSelected = selectedEventIds.includes(event.id);
      return (
        <Marker
          key={event.id}
          coordinate={{ latitude: event.latitude, longitude: event.longitude }}
          title={event.title}
          description={event.description}
          pinColor={isSelected ? '#FF3B30' : '#007AFF'}
          onPress={() => {
            if (isSelectingEvents) {
              handleEventToggle(event.id);
            } else {
              navigation.navigate('EventDetail', { eventId: event.id });
            }
          }}
        />
      );
    });
  };

  const renderPolylines = () => {
    return polylines.map((polyline, index) => (
      <Polyline
        key={index}
        coordinates={polyline.coordinates}
        strokeColor="#007AFF"
        strokeWidth={3}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={mapRegion}
        onRegionChangeComplete={handleRegionChange}
        onPress={handleMapPress}
      >
        {renderMarkers()}
        {renderPolylines()}
      </MapView>

      <View style={styles.controls}>
        {!isSelectingEvents ? (
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={handleToggleSelectMode}
          >
            <Ionicons name="checkbox-outline" size={24} color="#fff" />
            <Text style={styles.buttonText}>选择事件</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.selectModeControls}>
            <TouchableOpacity 
              style={[styles.controlButton, { backgroundColor: '#FF3B30' }]}
              onPress={handleToggleSelectMode}
            >
              <Ionicons name="close" size={24} color="#fff" />
              <Text style={styles.buttonText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.controlButton, { backgroundColor: '#34C759' }]}
              onPress={handleGenerateTrajectory}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="navigate" size={24} color="#fff" />
                  <Text style={styles.buttonText}>生成轨迹</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity 
          style={styles.controlButton}
          onPress={() => navigation.navigate('CreateEvent')}
        >
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.buttonText}>添加事件</Text>
        </TouchableOpacity>
      </View>

      {isSelectingEvents && (
        <View style={styles.selectInfo}>
          <Text style={styles.selectInfoText}>
            已选择 {selectedEventIds.length} 个事件
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  map: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  selectModeControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '70%',
  },
  controlButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  selectInfo: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
  },
  selectInfoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default MapScreen;
