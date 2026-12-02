import React, { useEffect, useState } from 'react';
import { Modal, View, Text, Switch, TouchableOpacity, ActivityIndicator, Linking, DeviceEventEmitter } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors } from '../theme/ThemeProvider';
import { apiRequest } from '../utils/api';

// Change this to the address of your hosted privacy policy page
const PRIVACY_URL = 'https://newstartupnewworld.github.io/campusconnect-legal/';

/** Asks every student once to confirm that they are 18 or older. It cannot be closed without an answer. */
export default function AdultGate() {
  const colors = useColors();
  const [needed, setNeeded] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    apiRequest<{ confirmed: boolean }>('/api/privacy/adult').then((r) => {
      if (alive && r.ok && !r.data.confirmed) setNeeded(true);
    });
    return () => { alive = false; };
  }, []);

  const confirm = async () => {
    if (!agree || busy) return;
    setBusy(true);
    setError('');
    const r = await apiRequest('/api/privacy/adult', { method: 'POST', body: { confirmed: true } });
    setBusy(false);
    if (r.ok) setNeeded(false);
    else setError(r.message);
  };

  const notAdult = async () => {
    await AsyncStorage.multiRemove(['token', 'user', 'profilePic']);
    DeviceEventEmitter.emit('auth:logout');
  };

  return (
    <Modal visible={needed} transparent animationType="fade" onRequestClose={() => {}}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ width: '100%', backgroundColor: colors.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800' }}>Before you continue</Text>
          <Text style={{ color: colors.textMuted, fontSize: 13.5, lineHeight: 20, marginTop: 8 }}>
            CampusConnect is for students who are 18 years or older. Your name, photo and college are shown to students of your college, unless you choose to post anonymously.
          </Text>
          <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} accessibilityRole="link" style={{ marginTop: 10, minHeight: 36, justifyContent: 'center' }}>
            <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>Read the Privacy Policy</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <Switch
              value={agree}
              onValueChange={setAgree}
              trackColor={{ false: colors.border, true: colors.accent + '88' }}
              thumbColor={agree ? colors.accent : colors.textMuted}
              accessibilityLabel="I am 18 or older and I accept the Privacy Policy"
            />
            <Text style={{ flex: 1, color: colors.text, fontSize: 13.5, lineHeight: 19 }}>I am 18 years or older and I accept the Privacy Policy.</Text>
          </View>
          {error ? <Text style={{ color: colors.danger, fontSize: 12.5, marginTop: 8 }}>{error}</Text> : null}
          <TouchableOpacity
            onPress={confirm}
            disabled={!agree || busy}
            accessibilityRole="button"
            accessibilityLabel="Continue"
            style={{ marginTop: 16, minHeight: 50, borderRadius: 14, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', opacity: !agree || busy ? 0.5 : 1 }}
          >
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Continue</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={notAdult} accessibilityRole="button" accessibilityLabel="I am under 18" style={{ marginTop: 8, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600' }}>I am under 18</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
// END OF FILE