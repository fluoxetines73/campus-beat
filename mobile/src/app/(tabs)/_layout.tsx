import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { BottomTabBar, Tabs } from 'expo-router/tabs';
import { View } from 'react-native';

import { MiniPlayer } from '../../components/mini-player';
import { colors } from '../../components/screen';

function tabIcon(name: 'home' | 'playlist-play' | 'person-outline') {
  return function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    return <MaterialIcons name={name} color={focused ? colors.accent : colors.muted} size={size} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs
      // Thanh phát thu gọn nằm ngay trên thanh tab, nội dung các màn tự chừa chỗ.
      tabBar={(props) => (
        <View style={{ backgroundColor: colors.background }}>
          <MiniPlayer />
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="(home)" options={{ title: 'Trang chủ', tabBarAccessibilityLabel: 'Trang chủ', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="(library)" options={{ title: 'Thư viện', tabBarAccessibilityLabel: 'Thư viện', tabBarIcon: tabIcon('playlist-play') }} />
      <Tabs.Screen name="account" options={{ title: 'Tài khoản', tabBarAccessibilityLabel: 'Tài khoản', tabBarIcon: tabIcon('person-outline') }} />
    </Tabs>
  );
}
