import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { StackScreen, spacing } from '../components/screen';
import { Button, Loading } from '../components/ui';
import { offlineArticles, removeArticle } from '../lib/offline';

export default function Downloads() {
  const [id, select] = useState<string | null>(null);
  const client = useQueryClient();
  const list = useQuery({ queryKey: ['downloads'], queryFn: offlineArticles, networkMode: 'always', staleTime: 0 });
  const remove = useMutation({ mutationFn: removeArticle, networkMode: 'always', onSuccess: async () => {
    await client.invalidateQueries({ queryKey: ['downloads'] });
    select(null);
  } });
  const article = list.data?.find(item => item.id === id);
  return <StackScreen title={article?.title ?? 'Bản tin ngoại tuyến'} onBack={article ? () => select(null) : undefined}>
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      {list.isPending && <Loading />}
      {list.isError && <Button label="Thử tải lại" onPress={() => void list.refetch()} />}
      {article ? <View style={{ gap: spacing.md }}>
        <Text accessibilityRole="header">{article.title}</Text>
        <Text selectable>{article.article?.body}</Text>
        <Text>{article.article?.organization}</Text>
        <Button label="Xóa bản tải xuống" busy={remove.isPending} onPress={() => remove.mutate(article.id)} />
        {remove.isError && <Text>Xóa thất bại. Hãy thử lại.</Text>}
      </View> : list.data?.map(item => <Button key={item.id} label={item.title} onPress={() => select(item.id)} />)}
      {list.data?.length === 0 && <Text>Chưa có bản tin tải xuống trên thiết bị này.</Text>}
    </ScrollView>
  </StackScreen>;
}
