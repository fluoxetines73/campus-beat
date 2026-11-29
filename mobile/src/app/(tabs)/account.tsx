import { Text } from 'react-native';

import { colors, Screen } from '../../components/screen';

export default function AccountScreen() {
  return (
    <Screen title="Tài khoản">
      <Text style={{ color: colors.muted }}>Hiện bạn đang sử dụng ứng dụng với tư cách khách.</Text>
    </Screen>
  );
}
