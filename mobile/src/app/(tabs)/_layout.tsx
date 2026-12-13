import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { colors } from '@/constants/theme';
import { useUnreadCounts } from '@/features/chat/chat-store';
import { GlassTabBar } from '@/features/navigation/glass-tab-bar';

/** Expo Router: la tab iniziale (l'app si apre sulla Home). */
export const unstable_settings = { initialRouteName: 'home' };

type IconName = ComponentProps<typeof Ionicons>['name'];

function icon(active: IconName, inactive: IconName) {
  return ({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) => (
    <Ionicons name={focused ? active : inactive} size={size} color={color as string} />
  );
}

export default function TabsLayout() {
  const unreadCounts = useUnreadCounts();
  const unread = Object.values(unreadCounts).reduce((sum, n) => sum + n, 0);

  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.night } }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: icon('map', 'map-outline'),
          tabBarBadge: unread > 0 ? (unread > 99 ? '99+' : unread) : undefined,
        }}
      />
      <Tabs.Screen name="feed" options={{ title: 'Feed', tabBarIcon: icon('images', 'images-outline') }} />
      <Tabs.Screen name="groups" options={{ title: 'Gruppi', tabBarIcon: icon('people', 'people-outline') }} />
      <Tabs.Screen name="you" options={{ title: 'You', tabBarIcon: icon('person-circle', 'person-circle-outline') }} />
    </Tabs>
  );
}
