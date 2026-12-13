import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { LayoutAnimation, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { directChannelId, groupChannelId } from '@/features/chat/channels';
import { useUnreadCounts } from '@/features/chat/chat-store';
import { FriendsSection } from '@/features/friends/friends-section';
import type { Friend } from '@/features/friends/types';
import { useFriends } from '@/features/friends/use-friends';
import { GroupsSection } from '@/features/groups/groups-section';
import { MOCK_GROUPS } from '@/features/groups/mock-groups';
import type { Group } from '@/features/groups/types';
import { LocationDeniedBanner } from '@/features/map/location-denied-banner';
import { SkiMap } from '@/features/map/ski-map';
import type { SkiMapRef } from '@/features/map/types';
import { useLocation } from '@/features/map/use-location';
import { useTabBarSpace } from '@/features/navigation/glass-tab-bar';
import { ResortSearchBar } from '@/features/resorts/resort-search-bar';
import { RESORT_SHEET_RATIO, ResortSheet } from '@/features/resorts/resort-sheet';
import type { Resort } from '@/features/resorts/types';
import { distanceKm } from '@/constants/geo';

/** Spazio occupato dalla barra di ricerca fissa (12 + 48 + 12). */
const SEARCH_BAR_SPACE = 72;
/** Altezza della mappa nella pagina, rispetto allo schermo. */
const COMPACT_MAP_RATIO = 0.5;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { height: windowHeight } = useWindowDimensions();
  const { status, location } = useLocation();
  const friends = useFriends();
  const unreadCounts = useUnreadCounts();
  const mapRef = useRef<SkiMapRef>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [selected, setSelected] = useState<Resort | null>(null);
  const [expanded, setExpanded] = useState(false);
  /* true mentre il dito è sulla mappa: blocca lo scorrimento della pagina. */
  const [touchingMap, setTouchingMap] = useState(false);

  const here: [number, number] | null = location ? [location.longitude, location.latitude] : null;
  const selectedDistance = selected && here ? distanceKm(here, selected.center) : null;
  const mapHeight = expanded ? windowHeight : Math.round(windowHeight * COMPACT_MAP_RATIO);
  const sheetHeight = Math.round(windowHeight * RESORT_SHEET_RATIO);

  /** Quanta parte della mappa (in basso) resta sotto il pannello del comprensorio, a pagina in cima. */
  function sheetCoverage(isExpanded: boolean): number {
    if (isExpanded) return sheetHeight;
    const mapBottom = insets.top + SEARCH_BAR_SPACE + Math.round(windowHeight * COMPACT_MAP_RATIO);
    return Math.max(0, mapBottom - (windowHeight - sheetHeight));
  }

  /** Dalla ricerca o dal tocco su un fiocco: apre il pannello e vola sul comprensorio (sopra il pannello). */
  function selectResort(resort: Resort) {
    setSelected(resort);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    mapRef.current?.flyToResort(resort, sheetCoverage(expanded));
  }

  function toggleExpanded() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setExpanded((e) => !e);
  }

  function focusFriend(friend: Friend) {
    if (!friend.position) return;
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    mapRef.current?.flyTo(friend.position);
  }

  function openChat(friend: Friend) {
    router.push({ pathname: '/chat/[channelId]', params: { channelId: directChannelId(friend) } });
  }

  function openGroupChat(group: Group) {
    router.push({ pathname: '/chat/[channelId]', params: { channelId: groupChannelId(group) } });
  }

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        scrollEnabled={!expanded && !touchingMap}
        contentContainerStyle={{
          paddingTop: expanded ? 0 : insets.top + SEARCH_BAR_SPACE,
          paddingBottom: tabBarSpace + 24,
        }}
      >
        <View
          style={[
            styles.mapCard,
            expanded && styles.mapCardExpanded,
            { height: mapHeight },
          ]}
          onTouchStart={() => setTouchingMap(true)}
          onTouchEnd={() => setTouchingMap(false)}
          onTouchCancel={() => setTouchingMap(false)}
        >
          <SkiMap
            ref={mapRef}
            location={location}
            onResortPress={selectResort}
            expanded={expanded}
            onToggleExpanded={toggleExpanded}
            bottomInset={selected ? sheetCoverage(expanded) : expanded ? tabBarSpace : 0}
            friends={friends}
            onFriendPress={focusFriend}
          />
        </View>

        {!expanded && (
          <FriendsSection
            friends={friends}
            here={here}
            unreadFor={(f) => unreadCounts[directChannelId(f)] ?? 0}
            onFocus={focusFriend}
            onOpenChat={openChat}
          />
        )}

        {!expanded && (
          <GroupsSection
            groups={MOCK_GROUPS}
            friends={friends}
            unreadFor={(g) => unreadCounts[groupChannelId(g)] ?? 0}
            onOpenChat={openGroupChat}
          />
        )}
      </ScrollView>

      {/* Elementi fissi sopra la pagina. */}
      <ResortSearchBar here={here} onSelect={selectResort} />
      {status === 'denied' && <LocationDeniedBanner />}
      <ResortSheet
        resort={selected}
        distanceKm={selectedDistance}
        bottomInset={tabBarSpace}
        onClose={() => setSelected(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  mapCard: { marginHorizontal: 16, borderRadius: 20, overflow: 'hidden', backgroundColor: colors.night },
  mapCardExpanded: { marginHorizontal: 0, borderRadius: 0 },
});
