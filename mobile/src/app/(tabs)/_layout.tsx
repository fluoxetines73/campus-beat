import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';

import { colors } from '../../components/screen';

function tabIcon(name: 'home' | 'bookmarks' | 'person-outline') {
  return function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    return <MaterialIcons name={name} color={focused ? colors.accent : colors.muted} size={size} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
    }}>
      <Tabs.Screen name="index" options={{
        title: 'Trang chủ',
        tabBarIcon: tabIcon('home'),
      }} />
      <Tabs.Screen name="library" options={{
        title: 'Thư viện',
        tabBarIcon: tabIcon('bookmarks'),
      }} />
      <Tabs.Screen name="account" options={{
        title: 'Tài khoản',
        tabBarIcon: tabIcon('person-outline'),
      }} />
    </Tabs>
  );
}
