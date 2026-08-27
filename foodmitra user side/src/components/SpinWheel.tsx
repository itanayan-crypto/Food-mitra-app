import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Pressable,
} from 'react-native';
import { Sparkles, RotateCw, Trophy, Coins, Gift } from 'lucide-react';

const AnimatedView = Animated.View as any;

export interface SpinSlice {
  id: string;
  text: string;
  reward: number;
  type: 'coins' | 'coupon' | 'freebie';
  color: string;
  code?: string;
}

const DEFAULT_SLICES: SpinSlice[] = [
  { id: '1', text: '₹50 Flat Off', reward: 50, type: 'coupon', color: '#f97316', code: 'NAGPUR50' },
  { id: '2', text: 'Free Delivery', reward: 25, type: 'freebie', color: '#f59e0b', code: 'FREEDEL' },
  { id: '3', text: '+100 Coins', reward: 100, type: 'coins', color: '#10b981' },
  { id: '4', text: 'Try Again', reward: 0, type: 'coins', color: '#374151' },
  { id: '5', text: 'Free Dessert', reward: 40, type: 'freebie', color: '#ea580c', code: 'SWEETMITRA' },
  { id: '6', text: '+50 Coins', reward: 50, type: 'coins', color: '#eab308' },
  { id: '7', text: '20% Super Off', reward: 30, type: 'coupon', color: '#f43f5e', code: 'SUPER20' },
  { id: '8', text: '+200 GOLD', reward: 200, type: 'coins', color: '#4f46e5' },
];

interface SpinWheelProps {
  onSpinComplete?: (slice: SpinSlice) => void;
  userCoins?: number;
  costPerSpin?: number;
  theme?: 'light' | 'dark' | 'warm';
}

export default function SpinWheel({
  onSpinComplete,
  userCoins = 100,
  costPerSpin = 50,
  theme = 'light',
}: SpinWheelProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const [isSpinning, setIsSpinning] = useState(false);
  const [winningSlice, setWinningSlice] = useState<SpinSlice | null>(null);
  const [currentCoins, setCurrentCoins] = useState(userCoins);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);

  const handleSpin = () => {
    if (isSpinning) return;
    if (currentCoins < costPerSpin) {
      setErrorMsg(`You need at least ${costPerSpin} Mitra Coins to spin! Order food to earn coins.`);
      setTimeout(() => setErrorMsg(null), 4000);
      return;
    }

    setErrorMsg(null);
    setIsSpinning(true);
    setWinningSlice(null);
    setCurrentCoins((prev) => prev - costPerSpin);

    // Random segment index (0 to 7)
    const randomIndex = Math.floor(Math.random() * DEFAULT_SLICES.length);
    const chosenSlice = DEFAULT_SLICES[randomIndex];

    // Each wedge is 45deg
    const wedgeAngle = 360 / DEFAULT_SLICES.length;
    // Calculate rotation angle so pointer (top center) lands on selected slice
    const sliceCenterAngle = randomIndex * wedgeAngle + wedgeAngle / 2;
    // Total spin: previous rotation + 5 full loops + alignment offset
    const totalExtraRotation = 360 * 5 + (360 - sliceCenterAngle);
    const targetRotation = currentRotation.current + totalExtraRotation;

    Animated.timing(spinAnim, {
      toValue: targetRotation,
      duration: 3800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      currentRotation.current = targetRotation;
      setIsSpinning(false);
      setWinningSlice(chosenSlice);

      if (chosenSlice.type === 'coins' && chosenSlice.reward > 0) {
        setCurrentCoins((prev) => prev + chosenSlice.reward);
      }

      if (onSpinComplete) {
        onSpinComplete(chosenSlice);
      }
    });
  };

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View
      style={[
        styles.container,
        isDark ? styles.containerDark : isWarm ? styles.containerWarm : styles.containerLight,
      ]}
    >
      <View style={styles.headerBox}>
        <View style={styles.tagBadge}>
          <Text style={styles.tagBadgeText}>REACT NATIVE SPIN WHEEL</Text>
        </View>
        <Text style={[styles.titleText, isDark && styles.textWhite]}>
          Flavor Wheel of Fortune
        </Text>
        <Text style={styles.subtitleText}>
          Spin to win instant discount coupons, free desserts, and bonus Mitra Coins!
        </Text>
      </View>

      {/* Balance Indicator */}
      <View style={styles.coinBalanceBar}>
        <Coins size={16} color="#f59e0b" />
        <Text style={styles.coinBalanceText}>
          Balance: <Text style={{ fontWeight: 'bold', color: '#f59e0b' }}>{currentCoins} Coins</Text>
        </Text>
        <Text style={styles.costBadge}>Cost: {costPerSpin} Coins</Text>
      </View>

      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      {/* Spin Wheel Disc Wrapper */}
      <View style={styles.wheelOuterFrame}>
        {/* Pointer Arrow */}
        <View style={styles.pointerArrowContainer}>
          <View style={styles.pointerTriangle} />
          <View style={styles.pointerDot} />
        </View>

        {/* Animated Disc */}
        <AnimatedView
          style={[
            styles.wheelDisc,
            {
              transform: [{ rotate: spinInterpolate }],
            },
          ]}
        >
          {DEFAULT_SLICES.map((slice, index) => {
            const angle = index * (360 / DEFAULT_SLICES.length) + 22.5;
            return (
              <View
                key={slice.id}
                style={[
                  styles.sliceSegment,
                  {
                    transform: [
                      { rotate: `${angle}deg` },
                      { translateY: -85 },
                    ],
                  },
                ]}
              >
                <Text style={styles.sliceText} numberOfLines={1}>
                  {slice.text}
                </Text>
              </View>
            );
          })}
        </AnimatedView>

        {/* Center Spin Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleSpin}
          disabled={isSpinning}
          style={[
            styles.centerButton,
            isSpinning && styles.centerButtonDisabled,
          ]}
        >
          {isSpinning ? (
            <RotateCw size={18} color="#ffffff" style={{ marginBottom: 2 }} />
          ) : (
            <Sparkles size={18} color="#ffffff" style={{ marginBottom: 2 }} />
          )}
          <Text style={styles.centerButtonText}>
            {isSpinning ? 'SPINNING...' : 'SPIN'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Prize Result Banner */}
      {winningSlice ? (
        <View style={styles.prizeCard}>
          <Trophy size={20} color="#f59e0b" />
          <View style={styles.prizeDetails}>
            <Text style={styles.prizeHeading}>Congratulations!</Text>
            <Text style={styles.prizeTitle}>
              You won: {winningSlice.text}
            </Text>
            {winningSlice.code ? (
              <Text style={styles.prizeCode}>Use code: {winningSlice.code}</Text>
            ) : null}
          </View>
        </View>
      ) : null}

      {/* Action Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleSpin}
        disabled={isSpinning}
        style={[
          styles.actionButton,
          isSpinning && styles.actionButtonDisabled,
        ]}
      >
        <Text style={styles.actionButtonText}>
          {isSpinning ? 'CALIBRATING LUCKY WHEEL...' : `SPIN NOW (-${costPerSpin} COINS)`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 24,
    alignItems: 'center',
    marginVertical: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  containerLight: {
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
  },
  containerDark: {
    backgroundColor: '#0f172a',
    borderColor: '#1e293b',
  },
  containerWarm: {
    backgroundColor: '#fffbeb',
    borderColor: '#fef3c7',
  },
  headerBox: {
    alignItems: 'center',
    marginBottom: 12,
  },
  tagBadge: {
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  tagBadgeText: {
    color: '#f97316',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  titleText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
  },
  textWhite: {
    color: '#f8fafc',
  },
  subtitleText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 280,
  },
  coinBalanceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
    gap: 6,
  },
  coinBalanceText: {
    fontSize: 12,
    color: '#334155',
  },
  costBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#f97316',
    backgroundColor: '#ffffff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 6,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  wheelOuterFrame: {
    width: 250,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: 12,
  },
  pointerArrowContainer: {
    position: 'absolute',
    top: -8,
    zIndex: 20,
    alignItems: 'center',
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#f97316',
  },
  pointerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ea580c',
    marginTop: -2,
  },
  wheelDisc: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 4,
    borderColor: '#f97316',
    backgroundColor: '#1e293b',
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliceSegment: {
    position: 'absolute',
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliceText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#ffffff',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    textAlign: 'center',
  },
  centerButton: {
    position: 'absolute',
    zIndex: 10,
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#f97316',
    borderWidth: 3,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  centerButtonDisabled: {
    backgroundColor: '#64748b',
    opacity: 0.8,
  },
  centerButtonText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  prizeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    padding: 12,
    borderRadius: 16,
    width: '100%',
    marginVertical: 12,
    gap: 10,
  },
  prizeDetails: {
    flex: 1,
  },
  prizeHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#d97706',
    textTransform: 'uppercase',
  },
  prizeTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#b45309',
  },
  prizeCode: {
    fontSize: 11,
    fontWeight: '700',
    color: '#d97706',
    marginTop: 2,
  },
  actionButton: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#f97316',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  actionButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
