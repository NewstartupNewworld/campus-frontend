import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme/ThemeProvider';

const clock = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
};

/** Under a Buzz post: a "Public" mark, and for Food the place, how long it is valid, and a Maps button. */
export default function PostExtras({ post }: { post: any }) {
  const colors = useColors();
  const isPublic = post?.audience === 'public';
  const place: string | undefined = post?.placeName || undefined;
  if (!isPublic && !place) return null;

  const hasPin = post?.placeLat != null && post?.placeLng != null;
  const openMaps = () => {
    const query = hasPin ? `${post.placeLat},${post.placeLng}` : encodeURIComponent(place ?? '');
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  return (
    <View style={{ gap: 8, marginTop: 8 }}>
      {isPublic ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: colors.accent + '22', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Ionicons name="globe-outline" size={12} color={colors.accent} />
          <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>Public, all colleges can see this</Text>
        </View>
      ) : null}
      {place ? (
        <TouchableOpacity onPress={openMaps} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={`Open ${place} in Maps`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#22C55E1F', borderRadius: 12, padding: 10 }}>
          <Ionicons name="location" size={18} color="#22C55E" />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '700' }} numberOfLines={2}>{place}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 11.5 }}>{post?.placeUntil ? `Until ${clock(post.placeUntil)}` : ''}{hasPin ? '  |  Tap to open in Maps' : ''}</Text>
          </View>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
// END OF FILE