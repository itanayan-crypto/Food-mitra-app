import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  Pressable,
} from 'react-native';
import {
  Home,
  Gamepad2,
  Compass,
  ClipboardList,
  Coins,
  ShoppingBag,
  ArrowLeft,
  User,
  Sparkles,
  Sun,
  Moon,
  Coffee,
  ChevronRight,
  RotateCw,
} from 'lucide-react';

export interface StackRoute {
  id: string;
  title: string;
  subtitle?: string;
  tabKey?: string;
}

interface NativeNavigationStackProps {
  currentTab: string;
  onTabChange: (tabKey: string) => void;
  stackHistory: StackRoute[];
  onPopScreen: () => void;
  cartCount: number;
  onOpenCart: () => void;
  rewardPoints: number;
  activeOrdersCount: number;
  theme: 'light' | 'dark' | 'warm';
  onThemeChange: (theme: 'light' | 'dark' | 'warm') => void;
  user: { name: string; email: string } | null;
  onOpenLogin: () => void;
  onOpenSidebar: () => void;
  isFooterVisible?: boolean;
}

const TAB_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'arcade', label: 'Spin & Win', icon: Gamepad2, badge: 'HOT' },
  { id: 'services', label: 'Services', icon: Compass },
  { id: 'tracker', label: 'Orders', icon: ClipboardList, badgeKey: 'orders' },
  { id: 'loyalty', label: 'Rewards', icon: Coins },
  { id: 'checkout', label: 'Cart', icon: ShoppingBag, badgeKey: 'cart' },
];

export default function NativeNavigationStack({
  currentTab,
  onTabChange,
  stackHistory,
  onPopScreen,
  cartCount,
  onOpenCart,
  rewardPoints,
  activeOrdersCount,
  theme,
  onThemeChange,
  onOpenSidebar,
  user,
  onOpenLogin,
  isFooterVisible = false,
}: NativeNavigationStackProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const canGoBack = stackHistory.length > 1;
  const currentRoute = stackHistory[stackHistory.length - 1] || {
    id: currentTab,
    title: currentTab.toUpperCase(),
  };

  const getThemeNext = () => {
    if (theme === 'light') return 'dark';
    if (theme === 'dark') return 'warm';
    return 'light';
  };

  if (isFooterVisible) {
    return null;
  }

  return (
    <View style={[styles.wrapper, isDark ? styles.bgDark : isWarm ? styles.bgWarm : styles.bgLight]}>
      {/* React Native Bottom Tab Navigation Bar - Rigid fixed bar matching top bar */}
      <View
        style={[
          styles.tabBarContainer,
          isDark ? styles.tabBarDark : isWarm ? styles.tabBarWarm : styles.tabBarLight,
        ]}
      >
        {TAB_ITEMS.map((tab) => {
          const isActive = currentTab === tab.id;
          const IconComp = tab.icon;

          let badgeCount = 0;
          if (tab.badgeKey === 'cart') badgeCount = cartCount;
          if (tab.badgeKey === 'orders') badgeCount = activeOrdersCount;

          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.75}
              onPress={() => onTabChange(tab.id)}
              style={styles.tabItem}
            >
              <View style={[styles.iconWrapper, isActive && styles.iconWrapperActive]}>
                <IconComp
                  size={19}
                  color={
                    isActive
                      ? '#ffffff'
                      : isDark
                      ? '#94a3b8'
                      : '#64748b'
                  }
                />
                {badgeCount > 0 ? (
                  <View style={styles.tabBadgeCounter}>
                    <Text style={styles.tabBadgeCounterText}>
                      {badgeCount > 9 ? '9+' : badgeCount}
                    </Text>
                  </View>
                ) : tab.badge ? (
                  <View style={styles.tabBadgeHot}>
                    <Text style={styles.tabBadgeHotText}>{tab.badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  isActive
                    ? styles.tabLabelActive
                    : isDark
                    ? styles.tabLabelDark
                    : styles.tabLabelLight,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    position: 'sticky' as any,
    bottom: 0,
    zIndex: 100,
  },
  bgLight: {
    backgroundColor: '#ffffff',
  },
  bgDark: {
    backgroundColor: '#0f172a',
  },
  bgWarm: {
    backgroundColor: '#fffbeb',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerLight: {
    backgroundColor: '#ffffff',
    borderColor: '#f1f5f9',
  },
  headerDark: {
    backgroundColor: '#0f172a',
    borderColor: '#1e293b',
  },
  headerWarm: {
    backgroundColor: '#fef3c7',
    borderColor: '#fde68a',
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rnBadge: {
    backgroundColor: '#f97316',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  rnBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  titleColumn: {
    flex: 1,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  breadcrumbText: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  },
  breadcrumbActive: {
    fontSize: 10,
    color: '#ea580c',
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  textWhite: {
    color: '#f8fafc',
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircleButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinsCounterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  coinsText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#d97706',
  },
  userProfileButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ea580c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    position: 'sticky' as any,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 20,
  },
  tabBarHidden: {
    transform: [{ translateY: 100 }],
    opacity: 0,
    pointerEvents: 'none' as any,
  },
  tabBarLight: {
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
  },
  tabBarDark: {
    backgroundColor: '#0f172a',
    borderColor: '#1e293b',
  },
  tabBarWarm: {
    backgroundColor: '#fffbeb',
    borderColor: '#fef3c7',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconWrapperActive: {
    backgroundColor: '#f97316',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  tabLabelLight: {
    color: '#64748b',
  },
  tabLabelDark: {
    color: '#94a3b8',
  },
  tabLabelActive: {
    color: '#f97316',
    fontWeight: '800',
  },
  tabBadgeCounter: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#ef4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeCounterText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '900',
  },
  tabBadgeHot: {
    position: 'absolute',
    top: -4,
    right: -6,
    backgroundColor: '#f59e0b',
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  tabBadgeHotText: {
    color: '#0f172a',
    fontSize: 7,
    fontWeight: '900',
  },
});
