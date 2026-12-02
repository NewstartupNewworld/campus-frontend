import React, { useCallback, useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../theme/ThemeProvider';
import { apiRequest, alertApiError } from '../../utils/api';
import { Page, Header, Label, Card, Chips, Button, Note, inputBox, useField } from '../../components/AiBits';

type Item = {
  id: string; question: string; answer: string; subject: string | null; helpful_count: number;
  created_at: string; author: string; mine: boolean; voted: boolean;
};
const RED = '#EF4444';

const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (isNaN(d) || d < 1) return 'today';
  return d < 7 ? `${d}d ago` : `${Math.floor(d / 7)}w ago`;
};

export default function SeniorAnswersScreen() {
  const colors = useColors();
  const f = useField();
  const [tab, setTab] = useState<'read' | 'share'>('read');
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [subject, setSubject] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [posting, setPosting] = useState(false);

  const load = useCallback(async () => {
    const r = await apiRequest<{ answers: Item[] }>('/api/senior-knowledge/answers');
    if (r.ok) { setItems(r.data.answers); setError(''); } else { setError(r.message); }
    setLoading(false);
    setRefreshing(false);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const helpful = async (item: Item) => {
    if (item.mine || item.voted) return;
    setItems((list) => list.map((x) => (x.id === item.id ? { ...x, voted: true, helpful_count: x.helpful_count + 1 } : x)));
    const r = await apiRequest(`/api/senior-knowledge/answers/${item.id}/helpful`, { method: 'POST' });
    if (!r.ok) {
      setItems((list) => list.map((x) => (x.id === item.id ? { ...x, voted: false, helpful_count: Math.max(0, x.helpful_count - 1) } : x)));
      alertApiError(r);
    }
  };

  const remove = (item: Item) =>
    Alert.alert('Delete your answer?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          const r = await apiRequest(`/api/senior-knowledge/answers/${item.id}`, { method: 'DELETE' });
          if (!r.ok) return alertApiError(r);
          setItems((list) => list.filter((x) => x.id !== item.id));
        },
      },
    ]);

  const share = async () => {
    if (posting) return;
    if (question.trim().length < 10) { Alert.alert('Question too short', 'Write the question in at least 10 characters.'); return; }
    if (answer.trim().length < 40) { Alert.alert('Answer too short', 'Write a useful answer, at least 40 characters.'); return; }
    setPosting(true);
    const r = await apiRequest<{ message: string }>('/api/senior-knowledge/answer', {
      method: 'POST', body: { question: question.trim(), answer: answer.trim(), subject },
    });
    setPosting(false);
    if (!r.ok) return alertApiError(r);
    setQuestion(''); setAnswer(''); setSubject('');
    Alert.alert('Shared', r.data.message);
    setTab('read');
    setLoading(true);
    load();
  };

  const tabBtn = (key: 'read' | 'share', label: string) => (
    <TouchableOpacity
      key={key}
      onPress={() => setTab(key)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === key ? RED : 'transparent' }}
    >
      <Text style={{ color: tab === key ? '#fff' : colors.textMuted, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Page>
      <Header title="Senior answers" subtitle={`Students of ${f.label}`} />
      <View style={{ flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 4 }}>
        {tabBtn('read', 'Answers')}
        {tabBtn('share', 'Share what you know')}
      </View>

      {tab === 'read' ? (
        loading ? (
          <ActivityIndicator color={RED} style={{ marginTop: 40 }} />
        ) : (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 12 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={RED} />}
          >
            {error ? (
              <Card><Text style={{ color: colors.text, fontWeight: '700' }}>Could not load the answers</Text><Text style={{ color: colors.textMuted, fontSize: 12.5, marginTop: 3 }}>{error}</Text></Card>
            ) : items.length === 0 ? (
              <Card tint={RED}>
                <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>No answers yet</Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, lineHeight: 19, marginTop: 4 }}>Be the first. Tap "Share what you know" and help a junior of your field.</Text>
              </Card>
            ) : (
              items.map((it) => (
                <Card key={it.id}>
                  {it.subject ? (
                    <View style={{ alignSelf: 'flex-start', backgroundColor: RED + '22', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 6 }}>
                      <Text style={{ color: RED, fontSize: 11, fontWeight: '700' }}>{it.subject}</Text>
                    </View>
                  ) : null}
                  <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '700', lineHeight: 21 }}>{it.question}</Text>
                  <Text selectable style={{ color: colors.textMuted, fontSize: 13.5, lineHeight: 21, marginTop: 6 }}>{it.answer}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                    <Text style={{ color: colors.textDim, fontSize: 12, flexShrink: 1 }} numberOfLines={1}>{it.mine ? 'You' : it.author} · {ago(it.created_at)}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {it.mine ? (
                        <TouchableOpacity onPress={() => remove(it)} accessibilityRole="button" accessibilityLabel="Delete your answer" style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 }}>
                          <Text style={{ color: colors.danger, fontSize: 12.5, fontWeight: '700' }}>Delete</Text>
                        </TouchableOpacity>
                      ) : null}
                      <TouchableOpacity
                        onPress={() => helpful(it)}
                        disabled={it.mine || it.voted}
                        accessibilityRole="button"
                        accessibilityLabel={it.voted ? 'You marked this helpful' : 'Mark as helpful'}
                        style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, borderRadius: 12, backgroundColor: it.voted ? RED + '26' : colors.bg, opacity: it.mine ? 0.6 : 1 }}
                      >
                        <Ionicons name={it.voted ? 'thumbs-up' : 'thumbs-up-outline'} size={15} color={it.voted ? RED : colors.textMuted} />
                        <Text style={{ color: it.voted ? RED : colors.textMuted, fontSize: 12.5, fontWeight: '700' }}>{it.helpful_count}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
            <Note />
          </ScrollView>
        )
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
          <Card tint={RED}>
            <Text style={{ color: colors.textMuted, fontSize: 12.5, lineHeight: 19 }}>
              Share a question a junior may ask and your honest answer from experience. Your name shows on it. Each helpful vote from a verified student raises your trust score.
            </Text>
          </Card>
          <Label>Subject (optional)</Label>
          <Chips options={f.subjects} value={subject} onChange={setSubject} color={RED} onAdd={f.addYours} />
          <Label>The question</Label>
          <TextInput value={question} onChangeText={setQuestion} placeholder="e.g. How should I prepare for the first internship?" placeholderTextColor={colors.textDim} maxLength={300} multiline style={{ ...inputBox(colors), minHeight: 70, textAlignVertical: 'top' }} />
          <Label>Your answer</Label>
          <TextInput value={answer} onChangeText={setAnswer} placeholder="Write a useful, honest answer (at least 40 characters)" placeholderTextColor={colors.textDim} maxLength={2000} multiline style={{ ...inputBox(colors), minHeight: 140, textAlignVertical: 'top' }} />
          <Text style={{ color: colors.textDim, fontSize: 11, marginTop: 6 }}>{answer.length}/2000</Text>
          <Button label="Share my answer" onPress={share} busy={posting} color={RED} />
        </ScrollView>
      )}
    </Page>
  );
}
// END OF FILE