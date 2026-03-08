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
import { useGame, WORKOUT_PROGRAM } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";

function WeekBlock({ weekIndex, totalWorkouts }: { weekIndex: number; totalWorkouts: number }) {
  const weekStart = weekIndex * 7;
  const days = WORKOUT_PROGRAM.slice(weekStart, weekStart + 7);
  const completedInWeek = Math.max(0, Math.min(7, totalWorkouts - weekStart));

  return (
    <View style={weekStyles.container}>
      <Text style={weekStyles.label}>Semana {weekIndex + 1}</Text>
      <View style={weekStyles.dots}>
        {days.map((_, i) => {
          const completed = i < completedInWeek;
          const day = days[i];
          const color =
            day?.type === "rest" ? COLORS.neonBlue :
            day?.type === "cardio" ? "#FF8C00" :
            day?.type === "test" ? COLORS.gold :
            COLORS.neonGreen;

          return (
            <View
              key={i}
              style={[
                weekStyles.dot,
                {
                  backgroundColor: completed ? color : "#1A1A2E",
                  borderColor: completed ? color : "#333",
                },
              ]}
            />
          );
        })}
      </View>
      <Text style={weekStyles.count}>{completedInWeek}/7</Text>
    </View>
  );
}

const weekStyles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: { fontFamily: "Inter_500Medium", fontSize: 11, color: COLORS.textMuted, width: 68 },
  dots: { flexDirection: "row", gap: 6, flex: 1 },
  dot: { width: 22, height: 22, borderRadius: 4, borderWidth: 1 },
  count: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: COLORS.textSecondary, width: 26, textAlign: "right" },
});

function WorkoutHistoryItem({ item, index }: { item: any; index: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      delay: index * 60,
      useNativeDriver: true,
    }).start();
  }, []);

  const date = new Date(item.completedAt);
  const dateStr = date.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
  const timeStr = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  return (
    <Animated.View style={[historyStyles.container, { opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }] }]}>
      <View style={historyStyles.dayBadge}>
        <Text style={historyStyles.dayNum}>{item.dayNumber}</Text>
        <Text style={historyStyles.dayLabel}>DIA</Text>
      </View>
      <View style={historyStyles.info}>
        <Text style={historyStyles.title}>{item.title}</Text>
        <Text style={historyStyles.date}>{dateStr}  {timeStr}</Text>
      </View>
      <View style={historyStyles.xp}>
        <Ionicons name="star" size={12} color={COLORS.gold} />
        <Text style={historyStyles.xpText}>+{item.xpEarned}</Text>
      </View>
    </Animated.View>
  );
}

const historyStyles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  dayBadge: { width: 40, height: 40, borderRadius: 8, backgroundColor: "#0D1433", borderWidth: 1, borderColor: "#1E1E44", alignItems: "center", justifyContent: "center" },
  dayNum: { fontFamily: "Inter_700Bold", fontSize: 14, color: COLORS.neonBlue, lineHeight: 16 },
  dayLabel: { fontFamily: "Inter_500Medium", fontSize: 8, color: COLORS.textMuted, letterSpacing: 1 },
  info: { flex: 1 },
  title: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: COLORS.textPrimary, marginBottom: 2 },
  date: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
  xp: { flexDirection: "row", alignItems: "center", gap: 3 },
  xpText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: COLORS.gold },
});

function ConsistencyGrid({ workoutHistory }: { workoutHistory: any[] }) {
  const today = new Date();
  const days: { date: string; completed: boolean }[] = [];

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toDateString();
    const completed = workoutHistory.some((w) => {
      const wDate = new Date(w.completedAt);
      return wDate.toDateString() === dateStr;
    });
    days.push({ date: dateStr, completed });
  }

  return (
    <View style={gridStyles.container}>
      <View style={gridStyles.grid}>
        {days.map((d, i) => (
          <View
            key={i}
            style={[
              gridStyles.cell,
              { backgroundColor: d.completed ? COLORS.neonGreen : "#111122" },
              d.completed && { shadowColor: COLORS.neonGreen, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 4, elevation: 4 },
            ]}
          />
        ))}
      </View>
      <View style={gridStyles.legend}>
        <View style={gridStyles.legendItem}>
          <View style={[gridStyles.legendDot, { backgroundColor: "#111122" }]} />
          <Text style={gridStyles.legendText}>Sem treino</Text>
        </View>
        <View style={gridStyles.legendItem}>
          <View style={[gridStyles.legendDot, { backgroundColor: COLORS.neonGreen }]} />
          <Text style={gridStyles.legendText}>Treino concluído</Text>
        </View>
      </View>
    </View>
  );
}

const gridStyles = StyleSheet.create({
  container: { gap: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  cell: { width: 18, height: 18, borderRadius: 3 },
  legend: { flexDirection: "row", gap: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 2 },
  legendText: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
});

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { state, getXpProgress } = useGame();
  const xpProgress = getXpProgress();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const totalPossibleXp = state.workoutHistory.reduce((sum, w) => sum + w.xpEarned, 0);
  const avgXp = state.workoutHistory.length > 0 ? Math.round(totalPossibleXp / state.workoutHistory.length) : 0;
  const totalWeeks = 4;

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
          <Text style={styles.systemTag}>[ EVOLUÇÃO ]</Text>
          <Text style={styles.screenTitle}>Seu Progresso</Text>

          <View style={styles.statsGrid}>
            <StatCard icon="barbell-outline" label="Treinos" value={`${state.totalWorkouts}`} color={COLORS.neonGreen} />
            <StatCard icon="star-outline" label="XP Total" value={`${state.xp}`} color={COLORS.gold} />
            <StatCard icon="flame-outline" label="Melhor Streak" value={`${state.bestStreak}d`} color="#FF6600" />
            <StatCard icon="flash-outline" label="Portais" value={`${state.completedPortals}`} color={COLORS.purple} />
          </View>

          <Text style={styles.sectionTitle}>NÍVEL {state.level} → {Math.min(state.level + 1, 10)}</Text>
          <View style={styles.xpCard}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>XP Atual</Text>
              <Text style={styles.xpValue}>{xpProgress.current} / {xpProgress.required}</Text>
            </View>
            <View style={styles.xpTrack}>
              <Animated.View
                style={[
                  styles.xpFill,
                  { width: `${Math.min(100, xpProgress.progress * 100)}%` },
                ]}
              >
                <LinearGradient
                  colors={[COLORS.neonGreen, COLORS.neonBlue]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>
            <View style={styles.xpMeta}>
              <Text style={styles.xpMetaText}>XP médio por treino: {avgXp}</Text>
              <Text style={styles.xpMetaText}>{Math.round(xpProgress.progress * 100)}% completo</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>CONSISTÊNCIA — 30 DIAS</Text>
          <View style={styles.card}>
            <ConsistencyGrid workoutHistory={state.workoutHistory} />
          </View>

          <Text style={styles.sectionTitle}>PROGRESSO DO PROGRAMA</Text>
          <View style={styles.card}>
            {[0, 1, 2, 3].map((w) => (
              <WeekBlock key={w} weekIndex={w} totalWorkouts={state.totalWorkouts} />
            ))}
            <View style={styles.progressLegend}>
              {[
                { color: COLORS.neonGreen, label: "Treino" },
                { color: COLORS.neonBlue, label: "Descanso" },
                { color: "#FF8C00", label: "Cardio" },
                { color: COLORS.gold, label: "Teste" },
              ].map((item) => (
                <View key={item.label} style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={styles.sectionTitle}>HISTÓRICO DE TREINOS</Text>
          {state.workoutHistory.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Ionicons name="barbell-outline" size={32} color={COLORS.textMuted} />
              <Text style={styles.emptyHistoryText}>Nenhum treino registrado ainda. Comece hoje!</Text>
            </View>
          ) : (
            <View style={styles.historyList}>
              {state.workoutHistory.slice(0, 20).map((item, i) => (
                <WorkoutHistoryItem key={item.id} item={item} index={i} />
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <View style={[statCardStyles.container, { borderColor: color + "33" }]}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[statCardStyles.value, { color }]}>{value}</Text>
      <Text style={statCardStyles.label}>{label}</Text>
    </View>
  );
}

const statCardStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: "center", gap: 4, minWidth: "45%" },
  value: { fontFamily: "Inter_700Bold", fontSize: 22 },
  label: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingHorizontal: 20 },
  systemTag: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.neonGreen, letterSpacing: 3, marginTop: 12, marginBottom: 4 },
  screenTitle: { fontFamily: "Inter_700Bold", fontSize: 28, color: COLORS.textPrimary, marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.textMuted, letterSpacing: 3, marginBottom: 12, marginTop: 24 },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 8 },

  xpCard: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 16, gap: 10 },
  xpRow: { flexDirection: "row", justifyContent: "space-between" },
  xpLabel: { fontFamily: "Inter_500Medium", fontSize: 12, color: COLORS.textMuted },
  xpValue: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: COLORS.textSecondary },
  xpTrack: { height: 8, backgroundColor: COLORS.cardBorder, borderRadius: 4, overflow: "hidden" },
  xpFill: { height: "100%", borderRadius: 4, overflow: "hidden" },
  xpMeta: { flexDirection: "row", justifyContent: "space-between" },
  xpMetaText: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },

  card: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, padding: 16, gap: 12 },
  progressLegend: { flexDirection: "row", flexWrap: "wrap", gap: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.cardBorder },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 2 },
  legendLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: COLORS.textMuted },

  historyList: { backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 1, borderColor: COLORS.cardBorder, paddingHorizontal: 16 },
  emptyHistory: { alignItems: "center", gap: 8, backgroundColor: COLORS.card, borderRadius: 12, padding: 32, borderWidth: 1, borderColor: COLORS.cardBorder },
  emptyHistoryText: { fontFamily: "Inter_400Regular", fontSize: 13, color: COLORS.textMuted, textAlign: "center" },
});
