import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { useOpenItem } from '../components/cards';
import { StackScreen, spacing } from '../components/screen';
import { Button } from '../components/ui';
import type { Card } from '../lib/database.types';
import { clearHistory, readHistory } from '../lib/history';
import { usePlayer } from '../providers/player';
import { useAuth } from '../providers/auth';

function Entries({ owner }: { owner: string }) {
  const [rows, setRows] = useState<Card[]>([]);
  const open = useOpenItem();
  const { playQueue } = usePlayer();
  useFocusEffect(useCallback(() => { setRows(readHistory(owner)); }, [owner]));
  return <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}>
    {rows.length ? <Button label="Xóa lịch sử" onPress={() => {
      try { clearHistory(owner); setRows([]); } catch { Alert.alert('Không xóa được lịch sử.'); }
    }} /> : <Text>Chưa có lịch sử phát trên máy.</Text>}
    {rows.map(item => <Button key={item.id} label={item.title} onPress={() => {
      if (item.kind === 'track') playQueue([item], 0);
      else open('video', item.id);
    }} />)}
  </ScrollView>;
}
export default function History() {
  const { userId } = useAuth();
  return <StackScreen title="Lịch sử nghe và xem">{userId && <Entries owner={userId} key={userId} />}</StackScreen>;
}
