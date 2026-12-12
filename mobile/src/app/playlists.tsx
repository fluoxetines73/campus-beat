import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { StackScreen, spacing } from '../components/screen';
import { Button, Field } from '../components/ui';
import { useItem } from '../lib/catalog';
import type { Card } from '../lib/database.types';
import { useAuth } from '../providers/auth';
import { usePlayer } from '../providers/player';

type Playlist = { id: string; name: string; tracks: Card[] };
function Editor({ owner }: { owner: string }) {
  const { trackId } = useLocalSearchParams<{ trackId?: string }>();
  const track = useItem(trackId ?? '');
  const { playQueue } = usePlayer();
  const [name, setName] = useState('');
  const key = 'playlists.' + owner;
  const read = (): Playlist[] => JSON.parse(Storage.getItemSync(key) ?? '[]');
  const [lists, setLists] = useState(read);
  const edit = (update: (old: Playlist[]) => Playlist[]) => {
    try {
      const next = update(read());
      Storage.setItemSync(key, JSON.stringify(next));
      setLists(next);
    } catch { Alert.alert('Không ghi được playlist trên máy.'); }
  };
  const item = track.data;
  const changeTracks = (id: string, update: (tracks: Card[]) => Card[]) =>
    edit(old => old.map(list => list.id === id ? { ...list, tracks: update(list.tracks) } : list));
  return <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
    <Field label="Tên playlist mới" value={name} onChangeText={setName} maxLength={100} />
    <Button label="Tạo playlist" disabled={!name.trim()} onPress={() => {
      edit(old => [...old, { id: randomUUID(), name: name.trim(), tracks: [] }]);
      setName('');
    }} />
    {trackId && track.isError && <Button label="Thử tải lại bài hát" onPress={() => void track.refetch()} />}
    {lists.map(list => <View key={list.id} style={{ gap: spacing.sm }}>
      <Text accessibilityRole="header">{list.name} · {list.tracks.length} bài</Text>
      {item?.kind === 'track' && <Button label={'Thêm ' + item.title} disabled={list.tracks.some(t => t.id === item.id)}
        onPress={() => changeTracks(list.id, tracks => tracks.some(t => t.id === item.id) ? tracks : [...tracks, item])} />}
      {list.tracks.map((t, i) => <View key={t.id}>
        <Button label={'Phát ' + t.title} onPress={() => playQueue(list.tracks, i)} />
        <Button label={'Bỏ ' + t.title} variant="text" onPress={() => changeTracks(list.id, tracks => tracks.filter(row => row.id !== t.id))} />
      </View>)}
      <Button label="Xóa playlist" variant="text" onPress={() => edit(old => old.filter(row => row.id !== list.id))} />
    </View>)}
  </ScrollView>;
}
export default function Playlists() {
  const { userId } = useAuth();
  return <StackScreen title="Playlist của tôi">{userId ? <Editor key={userId} owner={userId} /> : <Text>Đăng nhập để tạo playlist.</Text>}</StackScreen>;
}
