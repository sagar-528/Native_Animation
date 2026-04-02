import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  StatusBar,
  Pressable,
} from "react-native";
import { Ionicons, FontAwesome, Feather } from "@expo/vector-icons";
import Svg, { Defs, LinearGradient, Stop, Rect, Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  withDelay,
  withRepeat,
  withSequence,
  interpolate,
  useDerivedValue,
  Easing,
  FadeInDown,
  FadeInUp,
  FadeIn,
  runOnJS,
} from "react-native-reanimated";
import { useEffect, useState } from "react";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const { width, height } = Dimensions.get("window");
const PROFILE_SIZE = width * 0.7;
const RING_RADIUS = (PROFILE_SIZE + 20) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const MATCH_PERCENT = 95;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function BounceButton({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withSpring(0.85, { damping: 10, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 6, stiffness: 300 });
      }}
      onPress={onPress}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}

export default function HomeScreen() {
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.25);
  const scanProgress = useSharedValue(0);
  const [displayPercent, setDisplayPercent] = useState(0);

  useDerivedValue(() => {
    const val = Math.round(interpolate(scanProgress.value, [0, 1], [0, MATCH_PERCENT]));
    runOnJS(setDisplayPercent)(val);
  });

  useEffect(() => {
    // Pulse ring
    ringScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    ringOpacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.2, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Progress arc fills up
    scanProgress.value = withDelay(
      400,
      withTiming(1, { duration: 2200, easing: Easing.out(Easing.cubic) })
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - scanProgress.value),
  }));

  const badgeScale = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(scanProgress.value, [0, 0.8, 1], [0.6, 1.15, 1]) },
    ],
    opacity: interpolate(scanProgress.value, [0, 0.2], [0, 1]),
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Blurred background image */}
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=600&fit=crop&crop=face",
        }}
        style={StyleSheet.absoluteFillObject}
        blurRadius={50}
      />

      {/* Gradient overlay */}
      <Svg style={StyleSheet.absoluteFillObject} width={width} height={height}>
        <Defs>
          <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1a4a4a" stopOpacity="0.35" />
            <Stop offset="0.3" stopColor="#2d5a5a" stopOpacity="0.2" />
            <Stop offset="0.6" stopColor="#6b4a4a" stopOpacity="0.2" />
            <Stop offset="0.85" stopColor="#c25a5a" stopOpacity="0.25" />
            <Stop offset="1" stopColor="#e87070" stopOpacity="0.35" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#bg)" />
      </Svg>

      {/* Header */}
      <Animated.View
        entering={FadeInUp.duration(600).delay(100)}
        style={styles.header}
      >
        <BounceButton style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </BounceButton>
      </Animated.View>

      {/* Profile Card */}
      <View style={styles.profileSection}>
        <Animated.View entering={FadeIn.duration(800).delay(200)}>
          <View style={styles.profileWrapper}>
            {/* Pulsing outer ring */}
            <Animated.View style={[styles.pulseRing, pulseStyle]} />

            {/* Progress arc */}
            <Svg
              width={PROFILE_SIZE + 44}
              height={PROFILE_SIZE + 44}
              style={styles.progressRingSvg}
            >
              <Circle
                cx={(PROFILE_SIZE + 44) / 2}
                cy={(PROFILE_SIZE + 44) / 2}
                r={RING_RADIUS}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth={4}
                fill="none"
              />
              <AnimatedCircle
                cx={(PROFILE_SIZE + 44) / 2}
                cy={(PROFILE_SIZE + 44) / 2}
                r={RING_RADIUS}
                stroke="#ff4458"
                strokeWidth={4}
                fill="none"
                strokeDasharray={RING_CIRCUMFERENCE}
                animatedProps={arcProps}
                strokeLinecap="round"
                rotation="-90"
                origin={`${(PROFILE_SIZE + 44) / 2}, ${(PROFILE_SIZE + 44) / 2}`}
              />
            </Svg>

            <View style={styles.profileCircleOuter}>
              <View style={styles.profileCircleInner}>
                <Image
                  source={{
                    uri: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=600&fit=crop&crop=face",
                  }}
                  style={styles.profileImage}
                />
              </View>
            </View>

            {/* Match percentage badge */}
            <Animated.View style={[styles.matchBadge, badgeScale]}>
              <Text style={styles.matchPercent}>{displayPercent}%</Text>
              <Text style={styles.matchLabel}>Match</Text>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Name */}
        <Animated.Text
          entering={FadeInDown.duration(600).delay(500)}
          style={styles.profileName}
        >
          Jennifer Lawrence
        </Animated.Text>

        {/* Location */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(650)}
          style={styles.locationRow}
        >
          <View style={styles.locationPill}>
            <Ionicons name="location-sharp" size={14} color="#ff4458" />
            <Text style={styles.locationText}>Bardstown, Kentucky</Text>
          </View>
        </Animated.View>
      </View>

      {/* Action Buttons */}
      <Animated.View
        entering={FadeInDown.duration(500).delay(800)}
        style={styles.actionRow}
      >
        <BounceButton style={[styles.actionBtn, styles.actionBtnSmall]}>
          <Feather name="x" size={28} color="#ff4458" />
        </BounceButton>
        <BounceButton style={[styles.actionBtn, styles.actionBtnLarge]}>
          <FontAwesome name="star" size={32} color="#f5c518" />
        </BounceButton>
        <BounceButton style={[styles.actionBtn, styles.actionBtnSmall]}>
          <Ionicons name="heart" size={28} color="#ff4458" />
        </BounceButton>
      </Animated.View>

      {/* Bottom Tab Bar */}
      <Animated.View
        entering={FadeInDown.duration(400).delay(1000)}
        style={styles.bottomBar}
      >
        <BounceButton style={styles.tabItem}>
          <Ionicons name="home" size={24} color="#ff4458" />
        </BounceButton>
        <BounceButton style={styles.tabItem}>
          <Ionicons name="chatbubble-ellipses-outline" size={24} color="rgba(255,255,255,0.5)" />
        </BounceButton>
        <BounceButton style={styles.tabItem}>
          <Ionicons name="compass-outline" size={26} color="rgba(255,255,255,0.5)" />
        </BounceButton>
        <BounceButton style={styles.tabItem}>
          <Ionicons name="person-outline" size={24} color="rgba(255,255,255,0.5)" />
        </BounceButton>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  profileSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -20,
  },
  profileWrapper: {
    width: PROFILE_SIZE + 40,
    height: PROFILE_SIZE + 40,
    justifyContent: "center",
    alignItems: "center",
  },
  pulseRing: {
    position: "absolute",
    width: PROFILE_SIZE + 30,
    height: PROFILE_SIZE + 30,
    borderRadius: (PROFILE_SIZE + 30) / 2,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  progressRingSvg: {
    position: "absolute",
  },
  matchBadge: {
    position: "absolute",
    bottom: -5,
    alignItems: "center",
    backgroundColor: "#ff4458",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: "#ff4458",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  matchPercent: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
  matchLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  profileCircleOuter: {
    width: PROFILE_SIZE + 16,
    height: PROFILE_SIZE + 16,
    borderRadius: (PROFILE_SIZE + 16) / 2,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  profileCircleInner: {
    width: PROFILE_SIZE,
    height: PROFILE_SIZE,
    borderRadius: PROFILE_SIZE / 2,
    overflow: "hidden",
    borderWidth: 4,
    borderColor: "#fff",
  },
  profileImage: {
    width: "100%",
    height: "100%",
  },
  profileName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginTop: 20,
    textAlign: "center",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 8,
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  locationText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    paddingBottom: 24,
  },
  actionBtn: {
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  actionBtnSmall: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  actionBtnLarge: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    paddingBottom: 30,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.15)",
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
});
