import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme/ThemeProvider';
import { apiRequest, alertApiError } from '../utils/api';

export type ReportTarget = 'buzz_post' | 'buzz_comment' | 'confession' | 'listing' | 'lost_found' | 'event' | 'club_post' | 'user' | 'message';
const REASONS = ['Nudity or sexual content', 'Hate or abuse', 'Threat or harassment', 'Scam or spam', 'Something else'];

/** A flag button. It opens a short list of reasons and sends the report. */
export default function ReportButton({ targetType, targetId, size = 18 }: { targetType: ReportTarget; targetId: string; size?: number }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const send = async (reason: string) => {
    setBusy(true);
    const r = await apiRequest('/api/reports', { method: 'POST', body: { targetType, targetId, reason } });
    setBusy(false);
    setOpen(false);
    if (!r.ok) return alertApiError(r);
    Alert.alert('Thank you', 'We will look at it. If several students report it, it is hidden.');
  };

  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel="Report this" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ minWidth: 36, minHeight: 36, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="flag-outline" size={size} color={colors.textMuted} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>Report this</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12.5, marginTop: 4, marginBottom: 8 }}>Why are you reporting it?</Text>
            {REASONS.map((reason) => (
              <TouchableOpacity key={reason} disabled={busy} onPress={() => send(reason)} accessibilityRole="button" style={{ minHeight: 46, justifyContent: 'center', borderTopWidth: 0.5, borderTopColor: colors.border }}>
                <Text style={{ color: colors.text, fontSize: 14.5 }}>{reason}</Text>
              </TouchableOpacity>
            ))}
            {busy ? <ActivityIndicator color={colors.accent} style={{ marginTop: 6 }} /> : null}
            <TouchableOpacity onPress={() => setOpen(false)} accessibilityRole="button" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
              <Text style={{ color: colors.textMuted, fontWeight: '700' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
// END OF FILE