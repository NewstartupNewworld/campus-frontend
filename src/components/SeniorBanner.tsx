import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme/ThemeProvider';

/** A card on the AI Senior Guide that opens the answers real seniors have shared. */
export default function SeniorBanner() {
  const colors = useColors();
  const navigation = useNavigation<any>();
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('SeniorAnswers')}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel="Answers from real seniors"
      style={{ marginHorizontal: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, backgroundColor: '#EF444418' }}
    >
      <Ionicons name="people" size={20} color="#EF4444" />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '700' }}>Answers from real seniors</Text>
        <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 1 }}>Read them, or share what you know. Helpful answers raise your trust score.</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </TouchableOpacity>
  );
}
// END OF FILE