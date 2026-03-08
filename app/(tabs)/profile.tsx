import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useGame } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";

const RANK_COLORS: Record<string, string> = {
  E: "#888899",
  D: "#22CC66",
  C: "#0099FF",
  B: "#9955FF",
  A: "#FFD700",
  S: "#FF6600",
  "S+": "#FF00AA",
};

const RANKS = ["E", "D", "C", "B", "A", "S", "S+"];

const AVATAR_STAGES = ["Iniciante", "Aprendiz", "Combatente", "Elite", "Protagonista"];

const BADGE_LABELS: Record<string, { icon: any; label: string; color: string }> = {
  streak_7: { icon: "flame", label: "7 dias de disciplina", color: "#FF6600" },
  streak_14: { icon: "flame-sharp", label: "14 dias imparáveis", color: "#FF3300" },
  streak_30: { icon: "trophy", label: "30 dias lendários", color: COLORS.gold },
  streak_60: { icon: "medal", label: "60 dias de elite", color: "#00CFFF" },
  streak_100: { icon: "diamond", label: "100 dias — Conquista Lendária", color: "#FF00AA" },
};

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value / 100,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View style={statStyles.container}>
      <View style={statStyles.labelRow}>
        <Text style={statStyles.label}>{label}</Text>
        <Text style={[statStyles.value, { color }]}>{value}</Text>
      </View>
      <View style={statStyles.track}>
        <Animated.View style={[statStyles.fill, { width }]}>
          <LinearGradient
            colors={[color, color + "AA"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const statStyles = StyleSheet.create({
  container: { gap: 6 },
  labelRow: { flexDirection: "row", justifyContent: "space-between" },
  label: { fontFamily: "Inter_500Medium", fontSize: 12, color: COLORS.textSecondary, letterSpacing: 2 },
  value: { fontFamily: "Inter_700Bold", fontSize: 13 },
  track: { height: 8, backgroundColor: COLORS.cardBorder, borderRadius: 4, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4, overflow: "hidden" },
});

function RankJourney({ currentRank }: { currentRank: string }) {
  const currentIndex = RANKS.indexOf(currentRank);

  return (
    <View style={rankStyles.container}>
      {RANKS.map((rank, i) => {
        const unlocked = i <= currentIndex;
        const active = rank === currentRank;
        const color = RANK_COLORS[rank];

        return (
          <View key={rank} style={rankStyles.rankItem}>
            <View
              style={[
                rankStyles.rankCircle,
                { borderColor: unlocked ? color : "#333" },
                active && { backgroundColor: color + "22" },
              ]}
            >
              <Text style={[rankStyles.rankLetter, { color: unlocked ? color : "#444" }]}>
                {rank}
              </Text>
            </View>
            {i < RANKS.length - 1 && (
              <View style={[rankStyles.connector, { backgroundColor: unlocked ? color + "60" : "#222" }]} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const rankStyles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  rankItem: { flexDirection: "row", alignItems: "center", flex: 1 },
  rankCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  rankLetter: { fontFamily: "Inter_700Bold", fontSize: 13 },
  connector: { flex: 1, height: 2 },
});

function AvatarDisplay({ stage, rank, streak }: { stage: string; rank: string; streak: number }) {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rankColor = RANK_COLORS[rank] || COLORS.neonGreen;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.4, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  const stageIndex = AVATAR_STAGES.indexOf(stage);

  return (
    <View style={avatarStyles.container}>
      <Animated.View style={[avatarStyles.glow, { opacity, borderColor: rankColor }]} />
      <LinearGradient
        colors={["#0D0D22", "#1A1A44"]}
        style={avatarStyles.avatarBg}
      >
        <LinearGradient
          colors={[rankColor, rankColor + "88"]}
          style={avatarStyles.crystalShape}
        >
          <Text style={avatarStyles.rankSymbol}>{rank}</Text>
        </LinearGradient>
        <Text style={[avatarStyles.stageName, { color: rankColor }]}>{stage}</Text>
        <View style={avatarStyles.stageProgress}>
          {AVATAR_STAGES.map((s, i) => (
            <View
              key={s}
              style={[
                avatarStyles.stageDot,
                { backgroundColor: i <= stageIndex ? rankColor : "#333" },
              ]}
            />
          ))}
        </View>
      </LinearGradient>
    </View>
  );
}

const avatarStyles = StyleSheet.create({
  container: { alignItems: "center", position: "relative" },
  glow: { position: "absolute", width: 130, height: 130, borderRadius: 65, borderWidth: 1, zIndex: 0 },
  avatarBg: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center", gap: 6 },
  crystalShape: { width: 50, height: 50, transform: [{ rotate: "45deg" }], borderRadius: 8, alignItems: "center", justifyContent: "center" },
  rankSymbol: { fontFamily: "Inter_700Bold", fontSize: 20, color: "#000", transform: [{ rotate: "-45deg" }] },
  stageName: { fontFamily: "Inter_700Bold", fontSize: 11, letterSpacing: 1 },
  stageProgress: { flexDirection: "row", gap: 4 },
  stageDot: { width: 6, height: 6, borderRadius: 3 },
});

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { state, getAvatarStage, getRankColor } = useGame();
  const avatarStage = getAvatarStage();
  const rankColor = getRankColor();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <LinearGradient colors={["#0A0A1A", COLORS.bg]} style={StyleSheet.absoluteFill} />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.systemTag}>[ PERFIL DO HERÓI ]</Text>
          <Text style={styles.screenTitle}>{state.playerName}</Text>

          <View style={styles.heroCard}>
            <LinearGradient colors={["#0D0D22", "#111133"]} style={styles.heroCardGradient}>
              <View style={styles.heroRow}>
                <AvatarDisplay stage={avatarStage} rank={state.rank} streak={state.streak} />
                <View style={styles.heroInfo}>
                  <View style={[styles.rankBadge, { borderColor: rankColor }]}>
                    <Text style={[styles.rankBadgeText, { color: rankColor }]}>RANK {state.rank}</Text>
                  </View>
                  <View style={styles.heroStats}>
                    <View style={styles.heroStat}>
                      <Text style={styles.heroStatValue}>{state.level}</Text>
                      <Text style={styles.heroStatLabel}>Nível</Text>
                    </View>
                    <View style={styles.heroStat}>
                      <Text style={styles.heroStatValue}>{state.xp}</Text>
                      <Text style={styles.heroStatLabel}>XP</Text>
                    </View>
                  </View>
                  <View style={styles.streakBadge}>
                    <Ionicons name="flame" size={14} color="#FF6600" />
                    <Text style={styles.streakText}>{state.streak} dias</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>

          <Text style={styles.sectionTitle}>ATRIBUTOS</Text>
          <View style={styles.attributesCard}>
            <StatBar label="STR  Força" value={state.attributes.str} color={COLORS.danger} />
            <StatBar label="AGI  Agilidade" value={state.attributes.agi} color={COLORS.neonGreen} />
            <StatBar label="VIT  Resistência" value={state.attributes.vit} color={COLORS.neonBlue} />
            <StatBar label="DIS  Disciplina" value={state.attributes.dis} color={COLORS.gold} />
          </View>

          <Text style={styles.sectionTitle}>JORNADA DE RANK</Text>
          <View style={styles.rankCard}>
            <RankJourney currentRank={state.rank} />
            <View style={styles.rankInfo}>
              <View style={styles.rankInfoItem}>
                <Text style={styles.rankInfoLabel}>Rank Atual</Text>
                <Text style={[styles.rankInfoValue, { color: rankColor }]}>{state.rank}</Text>
              </View>
              <View style={styles.rankInfoItem}>
                <Text style={styles.rankInfoLabel}>Treinos até Rank {state.rank === "S+" ? "MAX" : RANKS[RANKS.indexOf(state.rank) + 1] || "MAX"}</Text>
                <Text style={styles.rankInfoValue}>
                  {state.rank === "E" ? Math.max(0, 28 - state.totalWorkouts) :
                   state.rank === "D" ? Math.max(0, 56 - state.totalWorkouts) :
                   state.rank === "C" ? Math.max(0, 84 - state.totalWorkouts) :
                   state.rank === "B" ? Math.max(0, 112 - state.totalWorkouts) :
                   state.rank === "A" ? Math.max(0, 140 - state.totalWorkouts) :
                   state.rank === "S" ? Math.max(0, 168 - state.totalWorkouts) : "MAX"}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>CONQUISTAS</Text>
          {state.earnedBadges.length === 0 ? (
            <View style={styles.emptyBadges}>
              <Ionicons name="ribbon-outline" size={32} color={COLORS.textMuted} />
              <Text style={styles.emptyBadgesText}>Complete 7 dias seguidos para ganhar sua primeira medalha</Text>
            </View>
          ) : (
            <View style={styles.badgeGrid}>
              {state.earnedBadges.map((badge) => {
                const badgeInfo = BADGE_LABELS[badge];
                if (!badgeInfo) return null;
                return (
                  <View key={badge} style={[styles.badgeItem, { borderColor: badgeInfo.color + "44" }]}>
                    <View style={[styles.badgeIcon, { backgroundColor: badgeInfo.color + "22" }]}>
                      <Ionicons name={badgeInfo.icon} size={22} color={badgeInfo.color} />
                    </View>
                    <Text style={styles.badgeLabel}>{badgeInfo.label}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {state.completedPortals > 0 && (
            <View style={styles.portalBadge}>
              <LinearGradient colors={["#1A0A2E", "#2E0A2E"]} style={styles.portalBadgeGradient}>
                <Ionicons name="flash" size={18} color={COLORS.purple} />
                <Text style={styles.portalBadgeText}>{state.completedPortals} Portais Conquistados</Text>
              </LinearGradient>
            </View>
          )}

          {state.shields > 0 && (
            <View style={styles.shieldBadge}>
              <Ionicons name="shield-checkmark" size={16} color={COLORS.neonBlue} />
              <Text style={styles.shieldText}>{state.shields} Escudo(s) de Disciplina</Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingHorizontal: 20 },
  systemTag: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.neonGreen, letterSpacing: 3, marginTop: 12, marginBottom: 4 },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 28, color: COLORS.textPrimary, marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.textMuted, letterSpacing: 3, marginBottom: 12, marginTop: 24 },

  heroCard: { borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 4 },
  heroCardGradient: { padding: 20 },
  heroRow: { flexDirection: "row", gap: 20, alignItems: "center" },
  heroInfo: { flex: 1, gap: 10 },
  rankBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "flex-start" },
  rankBadgeText: { fontFamily: "Inter_700Bold", fontSize: 12, letterSpacing: 2 },
  heroStats: { flexDirection: "row", gap: 16 },
  heroStat: { alignItems: "center" },
  heroStatValue: { fontFamily: "Inter_700Bold", fontSize: 22, color: COLORS.textPrimary },
  heroStatLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  streakText: { fontFamily: "Inter_500Medium", fontSize: 13, color: "#FF6600" },

  attributesCard: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 16, gap: 16 },

  rankCard: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 16 },
  rankInfo: { flexDirection: "row", justifyContent: "space-around", marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  rankInfoItem: { alignItems: "center", gap: 4 },
  rankInfoLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
  rankInfoValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: COLORS.textPrimary },

  emptyBadges: { alignItems: "center", gap: 8, backgroundColor: COLORS.card, borderRadius: 12, padding: 24, borderWidth: 1, borderColor: COLORS.cardBorder },
  emptyBadgesText: { fontFamily: "Inter_400Regular", fontSize: 13, color: COLORS.textMuted, textAlign: "center", maxWidth: 240 },
  badgeGrid: { gap: 10 },
  badgeItem: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, padding: 12 },
  badgeIcon: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  badgeLabel: { fontFamily: "Inter_500Medium", fontSize: 14, color: COLORS.textPrimary, flex: 1 },

  portalBadge: { marginTop: 12, borderRadius: 10, overflow: "hidden", borderWidth: 1, borderColor: "#3D1A5E" },
  portalBadgeGradient: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14 },
  portalBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: COLORS.purple },

  shieldBadge: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10, backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 14 },
  shieldText: { fontFamily: "Inter_500Medium", fontSize: 14, color: COLORS.neonBlue },
});
