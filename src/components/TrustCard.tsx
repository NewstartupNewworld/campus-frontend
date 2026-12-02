import React, { useCallback, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useColors } from '../theme/ThemeProvider';
import { apiRequest } from '../utils/api';

export type TrustPart = { key: string; label: string; points: number; max: number; hint: string };
export type TrustInfo = { score: number; parts: TrustPart[]; failed?: boolean };

/** The trust score of a student ("me" or a student id). It reloads every time the screen opens. */
export function useTrust(userId: string): TrustInfo | null {
  const [data, setData] = useState<TrustInfo | null>(null);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      apiRequest<{ score: number; parts: TrustPart[] }>(`/api/trust/${userId}`).then((r) => {
        if (!alive) return;
        if (r.ok) setData({ score: r.data.score, parts: r.data.parts });
        else setData((prev) => prev ?? { score: 0, parts: [], failed: true });
      });
      return () => { alive = false; };
    }, [userId])
  );
  return data;
}

const levelOf = (score: number, c: any) =>
  score >= 90 ? { label: 'Legend', color: '#EAB308' }
  : score >= 75 ? { label: 'Trusted', color: c.success }
  : score >= 50 ? { label: 'Good', color: c.accent }
  : score > 0 ? { label: 'Building', color: c.warn }
  : { label: 'New', color: c.textMuted };

/** The score with the five things it is made of, so anyone who visits a profile sees why. */
export default function TrustCard({ data, title, color, label }: { data: TrustInfo | null; title: string; color?: string; label?: string }) {
  const c = useColors();
  const level = levelOf(data?.score ?? 0, c);
  const ring = color ?? level.color;
  const chip = label ?? level.label;

  return (
    <View style={{ backgroundColor: c.card, borderRadius: 18, borderWidth: 1, borderColor: c.border, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 5, borderColor: ring, backgroundColor: ring + '14', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: ring, fontSize: 24, fontWeight: '900' }}>{data?.failed ? '-' : data?.score ?? '...'}</Text>
          <Text style={{ color: c.textMuted, fontSize: 9.5 }}>/100</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>{title}</Text>
            <View style={{ backgroundColor: ring + '2E', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ color: ring, fontSize: 11, fontWeight: '700' }}>{chip}</Text>
            </View>
          </View>
          <Text style={{ color: c.textMuted, fontSize: 12.5, lineHeight: 17, marginTop: 4 }}>
            {data?.failed ? 'Could not load the score. Try again in a moment.' : 'Five things, each worth up to 20 points.'}
          </Text>
        </View>
      </View>

      {data && !data.failed ? (
        <View style={{ marginTop: 14, gap: 12 }}>
          {data.parts.map((p) => (
            <View key={p.key}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: c.text, fontSize: 13, fontWeight: '700' }}>{p.label}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12.5, fontWeight: '700' }}>{p.points}/{p.max}</Text>
              </View>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, marginTop: 5, overflow: 'hidden' }}>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: ring, width: `${Math.round((p.points / p.max) * 100)}%` as any }} />
              </View>
              <Text style={{ color: c.textMuted, fontSize: 11.5, marginTop: 4 }}>{p.hint}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
// END OF FILE