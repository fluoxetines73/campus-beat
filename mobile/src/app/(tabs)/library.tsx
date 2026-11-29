import { Text } from 'react-native';

import { colors, Screen } from '../../components/screen';

export default function LibraryScreen() {
  return (
    <Screen title="Thư viện">
      <Text style={{ color: colors.muted }}>Nội dung đã lưu sẽ xuất hiện tại đây.</Text>
    </Screen>
  );
}
