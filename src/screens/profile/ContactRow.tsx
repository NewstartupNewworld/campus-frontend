import React from 'react';
import { Text, TouchableOpacity, View, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../theme/ThemeProvider';
import { SUPPORT_EMAIL, GRIEVANCE_OFFICER, isPlaceholder } from '../../config/legal';

/** Where a student sends a complaint: about content, safety or their account. */
export default function ContactRow() {
  const colors = useColors();
  const open = () => {
    if (isPlaceholder(SUPPORT_EMAIL)) {
      Alert.alert('Not set up yet', 'The complaints email has not been added to the app yet.');
      return;
    }
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('CampusConnect complaint')}`).catch(() => Alert.alert('Could not open email', SUPPORT_EMAIL));
  };
  return (
    <TouchableOpacity onPress={open} activeOpacity={0.75} accessibilityRole="button" accessibilityLabel="Report a problem" style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 0.5, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#EF444422', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="mail-outline" size={20} color="#EF4444" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>Report a problem</Text>
        <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
          Complaints about content, safety or your account. We reply within 24 hours.{isPlaceholder(GRIEVANCE_OFFICER) ? '' : ` Grievance officer: ${GRIEVANCE_OFFICER}.`}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}
// END OF FILE