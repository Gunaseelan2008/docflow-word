import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TemplatePickerModal } from '@/components/home/TemplatePickerModal';
import { useAppTheme } from '@/theme';

export default function HomeTabsLayout() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 8);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.tabBarActive,
          tabBarInactiveTintColor: colors.tabBarInactive,
          tabBarStyle: {
            backgroundColor: colors.tabBarBackground,
            borderTopColor: colors.tabBarBorder,
            borderTopWidth: StyleSheet.hairlineWidth,
            height: 56 + bottomPadding,
            paddingTop: 6,
            paddingBottom: bottomPadding,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
            marginTop: 2,
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Recent',
            tabBarAccessibilityLabel: 'Recent documents tab',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'time' : 'time-outline'}
                size={22}
                color={focused ? colors.tabBarActive : colors.tabBarInactive}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="shared"
          options={{
            title: 'Shared',
            tabBarAccessibilityLabel: 'Shared documents tab',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'people' : 'people-outline'}
                size={22}
                color={focused ? colors.tabBarActive : colors.tabBarInactive}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="open"
          options={{
            title: 'Open',
            tabBarAccessibilityLabel: 'Open documents tab',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'folder-open' : 'folder-open-outline'}
                size={22}
                color={focused ? colors.tabBarActive : colors.tabBarInactive}
              />
            ),
          }}
        />
      </Tabs>

      <TemplatePickerModal />
    </>
  );
}
