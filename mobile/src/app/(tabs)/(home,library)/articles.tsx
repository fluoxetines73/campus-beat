// S05 · Danh mục bản tin: tìm theo tiêu đề, lọc theo chuyên mục.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogList } from '../../../components/catalog-list';
import { ArticleHero, ArticleRow, useOpenItem } from '../../../components/cards';
import { spacing, StackScreen } from '../../../components/screen';
import { ChipRow, SearchField } from '../../../components/ui';
import { useCatalog } from '../../../lib/catalog';
import type { Category } from '../../../lib/database.types';
import { categories, categoryLabels } from '../../../lib/format';
import { useDebounced } from '../../../lib/hooks';

const filterOptions: { value: Category | null; label: string }[] = [
  { value: null, label: 'Tất cả' },
  ...categories.map((value) => ({ value, label: categoryLabels[value] })),
];

export default function ArticlesScreen() {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const query = useDebounced(text);
  const catalog = useCatalog('article', query, category);
  const openItem = useOpenItem();
  const filtered = query.trim() !== '' || category !== null;

  return (
    <StackScreen title="Bản tin">
      <CatalogList
        query={catalog}
        keyOf={(item) => item.id}
        header={
          <View style={styles.header}>
            <SearchField value={text} onChange={setText} placeholder="Tìm theo tiêu đề bản tin" />
            <ChipRow label="Chuyên mục" options={filterOptions} value={category} onChange={setCategory} />
          </View>
        }
        emptyMessage={filtered ? 'Không có bản tin phù hợp với bộ lọc.' : 'Chưa có bản tin.'}
        onClearSearch={query.trim() ? () => setText('') : undefined}
        renderRow={(item, index) =>
          index === 0 && !filtered
            ? <ArticleHero item={item} onPress={() => openItem('article', item.id)} />
            : <ArticleRow item={item} onPress={() => openItem('article', item.id)} />}
      />
    </StackScreen>
  );
}

const styles = StyleSheet.create({ header: { gap: spacing.md } });
