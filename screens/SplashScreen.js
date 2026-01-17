import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUser } from '../redux/slices/userSlice';

const SplashScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading } = useSelector(state => state.user);

  useEffect(() => {
    // 检查用户认证状态
    const checkAuthStatus = async () => {
      await dispatch(getCurrentUser());
    };

    checkAuthStatus();

    // 延迟导航，确保用户看到闪屏
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigation.replace('Main');
      } else {
        navigation.replace('Login');
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [isAuthenticated, dispatch, navigation]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>人生轨迹</Text>
      <Text style={styles.subtitle}>记录你的人生旅程</Text>
      {isLoading && <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
  },
  loader: {
    marginTop: 20,
  },
});

export default SplashScreen;
