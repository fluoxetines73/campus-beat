// S02 · Danh mục video.
import { useState } from 'react';

import { CatalogList } from '../../../components/catalog-list';
import { VideoCard, useOpenItem } from '../../../components/cards';
import { StackScreen } from '../../../components/screen';
import { SearchField } from '../../../components/ui';
import { useCatalog } from '../../../lib/catalog';
import { useDebounced } from '../../../lib/hooks';

export default function VideosScreen() {
  const [text, setText] = useState('');
  const query = useDebounced(text);
  const catalog = useCatalog('video', query);
  const openItem = useOpenItem();

  return (
    <StackScreen title="Video">
      <CatalogList
        query={catalog}
        keyOf={(item) => item.id}
        separated={false}
        header={<SearchField value={text} onChange={setText} placeholder="Tìm theo tiêu đề hoặc tên kênh" />}
        emptyMessage={query.trim() ? `Không có video phù hợp với “${query.trim()}”.` : 'Chưa có video.'}
        onClearSearch={query.trim() ? () => setText('') : undefined}
        renderRow={(item) => <VideoCard item={item} onPress={() => openItem('video', item.id)} />}
      />
    </StackScreen>
  );
}
