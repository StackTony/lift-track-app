import React, { lazy, Suspense } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// 延迟加载主应用屏幕组件
const MapScreen = lazy(() => import('../screens/MapScreen'));
const EventsScreen = lazy(() => import('../screens/EventsScreen'));
const MediaScreen = lazy(() => import('../screens/MediaScreen'));
const AnalysisScreen = lazy(() => import('../screens/AnalysisScreen'));
const ProfileScreen = lazy(() => import('../screens/ProfileScreen'));

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Suspense fallback={
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    }>
      <Tab.Navigator
        initialRouteName="Map"
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Map') {
              iconName = focused ? 'map' : 'map-outline';
            } else if (route.name === 'Events') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'Media') {
              iconName = focused ? 'images' : 'images-outline';
            } else if (route.name === 'Analysis') {
              iconName = focused ? 'analytics' : 'analytics-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'person' : 'person-outline';
            }

            // You can return any component that you like here! We usually use an icon component from @expo/vector-icons
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#e0e0e0',
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            marginBottom: 5,
          },
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        })}
      >
        <Tab.Screen 
          name="Map" 
          component={MapScreen} 
          options={{ 
            title: '地图轨迹',
            headerTitle: '人生轨迹',
          }}
        />
        <Tab.Screen 
          name="Events" 
          component={EventsScreen} 
          options={{ 
            title: '事件记录',
            headerTitle: '我的事件',
          }}
        />
        <Tab.Screen 
          name="Media" 
          component={MediaScreen} 
          options={{ 
            title: '媒体库',
            headerTitle: '我的媒体',
          }}
        />
        <Tab.Screen 
          name="Analysis" 
          component={AnalysisScreen} 
          options={{ 
            title: '数据分析',
            headerTitle: '人生分析',
          }}
        />
        <Tab.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ 
            title: '个人中心',
            headerTitle: '个人信息',
          }}
        />
      </Tab.Navigator>
    </Suspense>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
});

export default MainTabNavigator;
