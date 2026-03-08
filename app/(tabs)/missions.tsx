import React, { useRef, useEffect } from "react";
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
import { useGame, OPTIONAL_MISSIONS } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";

function OptionalMissionCard({
  mission,
  completed,
  onComplete,
}: {
  mission: typeof OPTIONAL_MISSIONS[0];
  completed: boolean;
  onComplete: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(completed ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(checkAnim, {
      toValue: completed ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [completed]);

  const handlePress = () => {
    if (completed) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onComplete();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        style={[styles.optionalCard, completed && styles.optionalCardDone]}
        onPress={handlePress}
      >
        <View style={[styles.missionIconContainer, completed && styles.missionIconDone]}>
          <Ionicons
            name={mission.icon as any}
            size={22}
            color={completed ? COLORS.neonGreen : COLORS.neonBlue}
          />
        </View>
        <View style={styles.missionInfo}>
          <Text style={[styles.missionTitle, completed && styles.missionTitleDone]}>
            {mission.title}
          </Text>
          <Text style={styles.missionDesc}>{mission.description}</Text>
        </View>
        <View style={styles.missionRight}>
          <View style={styles.xpBadge}>
            <Text style={[styles.xpText, completed && { color: COLORS.textMuted }]}>
              +{mission.xpReward}
            </Text>
            <Text style={styles.xpLabel}>XP</Text>
          </View>
          <Animated.View style={{ opacity: checkAnim }}>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.neonGreen} />
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function MissionsScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    getCurrentWorkout,
    hasDailyWorkoutToday,
    getTodayMissions,
    isMissionCompleted,
    completeOptionalMission,
    getRankColor,
  } = useGame();

  const workout = getCurrentWorkout();
  const missions = getTodayMissions();
  const doneToday = hasDailyWorkoutToday();
  const rankColor = getRankColor();
  const completedCount = missions.filter((m) => isMissionCompleted(m.id)).length;

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const handleStartWorkout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push("/workout");
  };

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
          <Text style={styles.systemTag}>[ MISSÕES ]</Text>
          <Text style={styles.screenTitle}>Protocolo Diário</Text>

          <View style={styles.progressSummary}>
            <View style={styles.progressItem}>
              <Text style={styles.progressValue}>{doneToday ? "1" : "0"}</Text>
              <Text style={styles.progressLabel}>Principal</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <Text style={styles.progressValue}>{completedCount}</Text>
              <Text style={styles.progressLabel}>Opcionais</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <Text style={[styles.progressValue, { color: COLORS.gold }]}>
                {(doneToday ? (workout?.xpReward || 0) : 0) + missions.filter((m) => isMissionCompleted(m.id)).reduce((s, m) => s + m.xpReward, 0)}
              </Text>
              <Text style={styles.progressLabel}>XP Ganho</Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>MISSÃO OBRIGATÓRIA</Text>

          {workout && (
            <Pressable
              style={({ pressed }) => [
                styles.mainMissionCard,
                doneToday && styles.mainMissionCardDone,
                pressed && !doneToday && styles.pressed,
              ]}
              onPress={doneToday ? undefined : handleStartWorkout}
              disabled={doneToday}
            >
              <LinearGradient
                colors={doneToday ? ["#0D1A0D", "#0D1A0D"] : ["#0D1433", "#111844"]}
                style={styles.mainMissionGradient}
              >
                <View style={styles.mainMissionHeader}>
                  <View style={[styles.dayTag, { borderColor: doneToday ? COLORS.neonGreen : rankColor }]}>
                    <Text style={[styles.dayTagText, { color: doneToday ? COLORS.neonGreen : rankColor }]}>
                      DIA {workout.day}
                    </Text>
                  </View>
                  {doneToday && (
                    <View style={styles.completedTag}>
                      <Ionicons name="checkmark-circle" size={14} color={COLORS.neonGreen} />
                      <Text style={styles.completedTagText}>CONCLUÍDA</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.mainMissionTitle}>{workout.title}</Text>

                {workout.exercises.length > 0 && (
                  <View style={styles.exerciseGrid}>
                    {workout.exercises.map((ex, i) => (
                      <View key={i} style={styles.exerciseChip}>
                        <Text style={styles.exerciseChipText}>
                          {ex.unit === "reps" ? `${ex.reps}x` : `${ex.duration}s`} {ex.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.mainMissionFooter}>
                  <View style={styles.xpReward}>
                    <Ionicons name="star" size={14} color={COLORS.gold} />
                    <Text style={styles.xpRewardText}>+{workout.xpReward} XP</Text>
                  </View>
                  {!doneToday && (
                    <LinearGradient
                      colors={[COLORS.neonGreen, COLORS.neonBlue]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.startButton}
                    >
                      <Text style={styles.startButtonText}>INICIAR</Text>
                      <Ionicons name="arrow-forward" size={14} color="#000" />
                    </LinearGradient>
                  )}
                </View>
              </LinearGradient>
            </Pressable>
          )}

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>MISSÕES OPCIONAIS</Text>
            <Text style={styles.sectionCount}>{completedCount}/{missions.length}</Text>
          </View>

          <View style={styles.optionalList}>
            {missions.map((m) => (
              <OptionalMissionCard
                key={m.id}
                mission={m}
                completed={isMissionCompleted(m.id)}
                onComplete={() => completeOptionalMission(m.id, m.xpReward)}
              />
            ))}
          </View>

          <View style={styles.systemMessage}>
            <Ionicons name="information-circle-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.systemMessageText}>
              Missões opcionais resetam diariamente. Mantenha a consistência para maximizar seu potencial.
            </Text>
          </View>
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

  progressSummary: { flexDirection: "row", backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 16, marginBottom: 24, justifyContent: "space-around" },
  progressItem: { alignItems: "center", gap: 4 },
  progressValue: { fontFamily: "Inter_700Bold", fontSize: 24, color: COLORS.textPrimary },
  progressLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
  progressDivider: { width: 1, backgroundColor: COLORS.cardBorder },

  sectionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.textMuted, letterSpacing: 3, marginBottom: 12 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24, marginBottom: 12 },
  sectionCount: { fontFamily: "Inter_500Medium", fontSize: 12, color: COLORS.neonGreen },

  mainMissionCard: { borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: "#1E1E44", marginBottom: 8 },
  mainMissionCardDone: { borderColor: "#00FF8830" },
  mainMissionGradient: { padding: 16 },
  pressed: { opacity: 0.85 },
  mainMissionHeader: { flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 12 },
  dayTag: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4 },
  dayTagText: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1 },
  completedTag: { flexDirection: "row", alignItems: "center", gap: 4 },
  completedTagText: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.neonGreen, letterSpacing: 1 },
  mainMissionTitle: { fontFamily: "Inter_700Bold", fontSize: 20, color: COLORS.textPrimary, marginBottom: 12 },
  exerciseGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  exerciseChip: { backgroundColor: "#111133", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: COLORS.cardBorder },
  exerciseChipText: { fontFamily: "Inter_500Medium", fontSize: 12, color: COLORS.textSecondary },
  mainMissionFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  xpReward: { flexDirection: "row", alignItems: "center", gap: 6 },
  xpRewardText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: COLORS.gold },
  startButton: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  startButtonText: { fontFamily: "Inter_700Bold", fontSize: 12, color: "#000", letterSpacing: 1 },

  optionalList: { gap: 10 },
  optionalCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 14 },
  optionalCardDone: { borderColor: "#00FF8830", backgroundColor: "#0D1A0D" },
  missionIconContainer: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#0D1433", alignItems: "center", justifyContent: "center" },
  missionIconDone: { backgroundColor: "#0D1A0D" },
  missionInfo: { flex: 1 },
  missionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: COLORS.textPrimary, marginBottom: 2 },
  missionTitleDone: { color: COLORS.textSecondary },
  missionDesc: { fontFamily: "Inter_400Regular", fontSize: 12, color: COLORS.textMuted },
  missionRight: { alignItems: "flex-end", gap: 4 },
  xpBadge: { flexDirection: "row", alignItems: "baseline", gap: 2 },
  xpText: { fontFamily: "Inter_700Bold", fontSize: 14, color: COLORS.gold },
  xpLabel: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.textMuted },

  systemMessage: { flexDirection: "row", gap: 8, marginTop: 20, padding: 14, backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: COLORS.cardBorder },
  systemMessageText: { fontFamily: "Inter_400Regular", fontSize: 12, color: COLORS.textMuted, flex: 1, lineHeight: 18 },
});
