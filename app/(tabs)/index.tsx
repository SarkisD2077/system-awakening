import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Animated,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useGame, WORKOUT_PROGRAM } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";

function XPBar({ progress }: { progress: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: progress,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View style={xpStyles.track}>
      <Animated.View style={[xpStyles.fill, { width }]}>
        <LinearGradient
          colors={[COLORS.neonGreen, COLORS.neonBlue]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const xpStyles = StyleSheet.create({
  track: {
    height: 6,
    backgroundColor: COLORS.cardBorder,
    borderRadius: 3,
    overflow: "hidden",
    flex: 1,
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    overflow: "hidden",
  },
});

function RankBadge({ rank, color }: { rank: string; color: string }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1.0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.rankBadge, { borderColor: color, transform: [{ scale: pulse }] }]}>
      <Text style={[styles.rankText, { color }]}>RANK {rank}</Text>
    </Animated.View>
  );
}

function StreakCounter({ streak }: { streak: number }) {
  return (
    <View style={styles.streakContainer}>
      <LinearGradient
        colors={["#FF6600", "#FFD700"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.streakGradient}
      >
        <Ionicons name="flame" size={18} color="#fff" />
        <Text style={styles.streakNumber}>{streak}</Text>
      </LinearGradient>
      <Text style={styles.streakLabel}>dias</Text>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { state, getCurrentWorkout, getXpProgress, hasDailyWorkoutToday, getRankColor } = useGame();
  const workout = getCurrentWorkout();
  const xpProgress = getXpProgress();
  const doneToday = hasDailyWorkoutToday();
  const rankColor = getRankColor();

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(cardAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleStartWorkout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push("/workout");
  };

  const handlePortal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push("/portal");
  };

  const portalWeek = Math.floor(state.totalWorkouts / 7);
  const portalAvailable = state.lastPortalWeek !== portalWeek;

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <LinearGradient
        colors={["#0A0A1A", COLORS.bg]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        <Animated.View style={[styles.header, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }]}>
          <View>
            <Text style={styles.systemTag}>[ SYSTEM AWAKENING ]</Text>
            <Text style={styles.greeting}>Bem-vindo, {state.playerName}</Text>
          </View>
          <RankBadge rank={state.rank} color={rankColor} />
        </Animated.View>

        <Animated.View style={[styles.levelCard, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
          <LinearGradient
            colors={["#0D0D22", "#111133"]}
            style={styles.levelCardGradient}
          >
            <View style={styles.levelRow}>
              <View style={styles.levelLeft}>
                <Text style={styles.levelLabel}>NÍVEL</Text>
                <Text style={styles.levelNumber}>{state.level}</Text>
              </View>

              <View style={styles.xpSection}>
                <View style={styles.xpRow}>
                  <Text style={styles.xpLabel}>XP</Text>
                  <Text style={styles.xpNumbers}>{xpProgress.current} / {xpProgress.required}</Text>
                </View>
                <XPBar progress={xpProgress.progress} />
              </View>

              <StreakCounter streak={state.streak} />
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{state.totalWorkouts}</Text>
                <Text style={styles.statLabel}>Treinos</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{state.xp}</Text>
                <Text style={styles.statLabel}>XP Total</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{state.earnedBadges.length}</Text>
                <Text style={styles.statLabel}>Medalhas</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {workout && (
          <Animated.View style={[{ opacity: cardAnim }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>MISSÃO DO DIA</Text>
              {doneToday && (
                <View style={styles.completedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.neonGreen} />
                  <Text style={styles.completedText}>Concluída</Text>
                </View>
              )}
            </View>

            <Pressable
              style={({ pressed }) => [styles.missionCard, pressed && styles.pressed, doneToday && styles.missionCardDone]}
              onPress={doneToday ? undefined : handleStartWorkout}
              disabled={doneToday}
            >
              <LinearGradient
                colors={doneToday ? ["#0D1A0D", "#0D1A0D"] : ["#0D1433", "#111844"]}
                style={styles.missionCardGradient}
              >
                <View style={styles.missionHeader}>
                  <View style={[styles.dayBadge, { borderColor: doneToday ? COLORS.neonGreen : rankColor }]}>
                    <Text style={[styles.dayBadgeText, { color: doneToday ? COLORS.neonGreen : rankColor }]}>DIA {workout.day}</Text>
                  </View>
                  <View style={[styles.typeBadge, { backgroundColor: doneToday ? "#001800" : "#001433" }]}>
                    <Text style={[styles.typeBadgeText, { color: doneToday ? COLORS.neonGreen : COLORS.neonBlue }]}>
                      {workout.type === "training" ? "TREINO" : workout.type === "rest" ? "DESCANSO" : workout.type === "cardio" ? "CARDIO" : "TESTE"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.missionTitle}>{workout.title}</Text>

                {workout.description ? (
                  <Text style={styles.missionDesc}>{workout.description}</Text>
                ) : (
                  <View style={styles.exerciseList}>
                    {workout.exercises.slice(0, 3).map((ex, i) => (
                      <Text key={i} style={styles.exerciseItem}>
                        {ex.unit === "reps" ? `${ex.reps}x ` : `${ex.duration}s `}{ex.name}
                      </Text>
                    ))}
                    {workout.exercises.length > 3 && (
                      <Text style={styles.moreExercises}>+{workout.exercises.length - 3} exercícios</Text>
                    )}
                  </View>
                )}

                <View style={styles.missionFooter}>
                  <View style={styles.xpRewardBadge}>
                    <Ionicons name="star" size={12} color={COLORS.gold} />
                    <Text style={styles.xpRewardText}>+{workout.xpReward} XP</Text>
                  </View>

                  {!doneToday && (
                    <View style={styles.startHint}>
                      <Text style={styles.startHintText}>Iniciar</Text>
                      <Ionicons name="arrow-forward" size={14} color={COLORS.neonBlue} />
                    </View>
                  )}
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        )}

        {portalAvailable && (
          <Animated.View style={[{ opacity: cardAnim }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>PORTAL DIMENSIONAL</Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.portalCard, pressed && styles.pressed]}
              onPress={handlePortal}
            >
              <LinearGradient
                colors={["#1A0A2E", "#2E0A2E"]}
                style={styles.portalCardGradient}
              >
                <View style={styles.portalRow}>
                  <LinearGradient
                    colors={[COLORS.purple, "#FF00AA"]}
                    style={styles.portalIcon}
                  >
                    <Ionicons name="flash" size={22} color="#fff" />
                  </LinearGradient>
                  <View style={styles.portalInfo}>
                    <Text style={styles.portalTitle}>Portal Detectado</Text>
                    <Text style={styles.portalDesc}>Um portal dimensional apareceu. Deseja entrar no desafio?</Text>
                  </View>
                  <View style={styles.portalXp}>
                    <Text style={styles.portalXpText}>+100</Text>
                    <Text style={styles.portalXpLabel}>XP</Text>
                  </View>
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>FEEDBACK DO SISTEMA</Text>
        </View>

        <View style={styles.systemFeedback}>
          {doneToday ? (
            <FeedbackLine icon="checkmark-circle" color={COLORS.neonGreen} text="Disciplina detectada. Streak ativo." />
          ) : (
            <FeedbackLine icon="alert-circle" color={COLORS.neonBlue} text="Treino diário aguardando execução." />
          )}
          {state.streak >= 7 && (
            <FeedbackLine icon="flame" color="#FF6600" text={`${state.streak} dias consecutivos. Potencial crescendo.`} />
          )}
          {state.level > 1 && (
            <FeedbackLine icon="trending-up" color={COLORS.gold} text={`Seu corpo respondeu ao treinamento. Nível ${state.level} alcançado.`} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function FeedbackLine({ icon, color, text }: { icon: any; color: string; text: string }) {
  return (
    <View style={styles.feedbackLine}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={styles.feedbackText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingHorizontal: 20 },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginTop: 12, marginBottom: 20 },
  systemTag: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.neonGreen, letterSpacing: 3, marginBottom: 4 },
  greeting: { fontFamily: "Inter_700Bold", fontSize: 24, color: COLORS.textPrimary },

  rankBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  rankText: { fontFamily: "Inter_700Bold", fontSize: 11, letterSpacing: 2 },

  levelCard: { marginBottom: 24, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: COLORS.cardBorder },
  levelCardGradient: { padding: 20 },
  levelRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 16 },
  levelLeft: { alignItems: "center" },
  levelLabel: { fontFamily: "Inter_500Medium", fontSize: 9, color: COLORS.textMuted, letterSpacing: 3 },
  levelNumber: { fontFamily: "Inter_700Bold", fontSize: 48, color: COLORS.textPrimary, lineHeight: 52 },
  xpSection: { flex: 1, gap: 8 },
  xpRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  xpLabel: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.textMuted, letterSpacing: 2 },
  xpNumbers: { fontFamily: "Inter_500Medium", fontSize: 11, color: COLORS.textSecondary },
  streakContainer: { alignItems: "center", gap: 4 },
  streakGradient: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 20 },
  streakNumber: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  streakLabel: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.textMuted },

  statsRow: { flexDirection: "row", justifyContent: "space-around", paddingTop: 16, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  statItem: { alignItems: "center", gap: 2 },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: COLORS.textPrimary },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
  statDivider: { width: 1, backgroundColor: COLORS.cardBorder },

  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: COLORS.textMuted, letterSpacing: 3 },

  missionCard: { borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: "#1E1E44", marginBottom: 20 },
  missionCardDone: { borderColor: "#00FF8840" },
  missionCardGradient: { padding: 16 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },

  missionHeader: { flexDirection: "row", gap: 8, marginBottom: 12 },
  dayBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  dayBadgeText: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1 },
  typeBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  typeBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1 },

  missionTitle: { fontFamily: "Inter_700Bold", fontSize: 18, color: COLORS.textPrimary, marginBottom: 8 },
  missionDesc: { fontFamily: "Inter_400Regular", fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 12 },
  exerciseList: { gap: 4, marginBottom: 12 },
  exerciseItem: { fontFamily: "Inter_400Regular", fontSize: 13, color: COLORS.textSecondary },
  moreExercises: { fontFamily: "Inter_400Regular", fontSize: 12, color: COLORS.textMuted, fontStyle: "italic" },

  missionFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  xpRewardBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#1A1400", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  xpRewardText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: COLORS.gold },
  startHint: { flexDirection: "row", alignItems: "center", gap: 4 },
  startHintText: { fontFamily: "Inter_500Medium", fontSize: 13, color: COLORS.neonBlue },

  completedBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  completedText: { fontFamily: "Inter_500Medium", fontSize: 11, color: COLORS.neonGreen },

  portalCard: { borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: "#3D1A5E", marginBottom: 20 },
  portalCardGradient: { padding: 16 },
  portalRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  portalIcon: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  portalInfo: { flex: 1 },
  portalTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: COLORS.textPrimary, marginBottom: 4 },
  portalDesc: { fontFamily: "Inter_400Regular", fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  portalXp: { alignItems: "center" },
  portalXpText: { fontFamily: "Inter_700Bold", fontSize: 20, color: COLORS.purple },
  portalXpLabel: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.textMuted, letterSpacing: 2 },

  systemFeedback: { borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, backgroundColor: COLORS.card, padding: 16, gap: 10 },
  feedbackLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  feedbackText: { fontFamily: "Inter_400Regular", fontSize: 13, color: COLORS.textSecondary, flex: 1, lineHeight: 18 },
});
