import { Alert, DeviceEventEmitter } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from './api';

const clearLogin = async () => {
  await AsyncStorage.multiRemove(['token', 'user', 'profilePic']);
  DeviceEventEmitter.emit('auth:logout');
};

export const confirmLogout = () =>
  Alert.alert('Log out', 'Are you sure you want to log out?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Log out', style: 'destructive', onPress: clearLogin },
  ]);

/** Ends the login on every phone, including this one. */
export const logoutEverywhere = () =>
  Alert.alert('Log out from all devices?', 'Every phone signed in to your account will be logged out, including this one.', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Log out everywhere',
      style: 'destructive',
      onPress: async () => {
        const r = await apiRequest('/api/security/logout-all', { method: 'POST' });
        if (!r.ok) { Alert.alert(r.title, r.message); return; }
        await clearLogin();
      },
    },
  ]);
// END OF FILE