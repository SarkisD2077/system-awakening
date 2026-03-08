import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  ScrollView,
  Alert,
  Linking,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useGame, Exercise } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";
import { getYouTubeLink } from "@/constants/youtubeLinks";

function TimerDisplay({ duration, onComplete }: { duration: number; onComplete: () => void }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const circleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onComplete();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  useEffect(() => {
    if (running) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [running]);

  const handleToggle = () => {
    if (timeLeft === 0) {
      setTimeLeft(duration);
    } else {
      setRunning((r) => !r);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const progress = timeLeft / duration;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <View style={timerStyles.container}>
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <View style={timerStyles.circle}>
          <LinearGradient
            colors={running ? [COLORS.neonGreen + "30", COLORS.neonBlue + "30"] : ["#111122", "#0D0D1A"]}
            style={timerStyles.circleBg}
          />
          <Text style={timerStyles.timerText}>
            {mins > 0 ? `${mins}:${secs.toString().padStart(2, "0")}` : `${timeLeft}s`}
          </Text>
          <Text style={timerStyles.timerLabel}>
            {running ? "EM PROGRESSO" : timeLeft === 0 ? "CONCLUÍDO" : "PAUSADO"}
          </Text>
        </View>
      </Animated.View>

      <Pressable
        style={({ pressed }) => [timerStyles.toggleBtn, pressed && { opacity: 0.8 }]}
        onPress={handleToggle}
      >
        <LinearGradient
          colors={running ? [COLORS.danger, "#FF6688"] : [COLORS.neonGreen, COLORS.neonBlue]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={timerStyles.toggleGradient}
        >
          <Ionicons name={running ? "pause" : timeLeft === 0 ? "refresh" : "play"} size={20} color="#000" />
          <Text style={timerStyles.toggleText}>
            {running ? "Pausar" : timeLeft === 0 ? "Repetir" : "Iniciar"}
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const timerStyles = StyleSheet.create({
  container: { alignItems: "center", gap: 16 },
  circle: { width: 140, height: 140, borderRadius: 70, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: COLORS.neonGreen + "60", overflow: "hidden" },
  circleBg: { ...StyleSheet.absoluteFillObject },
  timerText: { fontFamily: "Inter_700Bold", fontSize: 36, color: COLORS.textPrimary },
  timerLabel: { fontFamily: "Inter_500Medium", fontSize: 9, color: COLORS.textMuted, letterSpacing: 3, marginTop: 2 },
  toggleBtn: { borderRadius: 24, overflow: "hidden" },
  toggleGradient: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  toggleText: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#000" },
});

function ExerciseCard({
  exercise,
  index,
  total,
  completed,
  onComplete,
}: {
  exercise: Exercise;
  index: number;
  total: number;
  completed: boolean;
  onComplete: () => void;
}) {
  const [timerDone, setTimerDone] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleComplete = () => {
    if (exercise.unit === "seconds" && !timerDone) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onComplete();
  };

  const categoryColors: Record<string, string> = {
    strength: COLORS.neonGreen,
    core: COLORS.neonBlue,
    cardio: "#FF8C00",
    test: COLORS.gold,
  };
  const catColor = categoryColors[exercise.category] || COLORS.neonGreen;

  return (
    <Animated.View style={[exStyles.container, completed && exStyles.containerDone, { transform: [{ scale: scaleAnim }] }]}>
      <LinearGradient
        colors={completed ? ["#0D1A0D", "#0D1A0D"] : ["#0D0D22", "#111133"]}
        style={exStyles.gradient}
      >
        <View style={exStyles.header}>
          <View style={[exStyles.indexBadge, { borderColor: catColor + "66" }]}>
            <Text style={[exStyles.indexText, { color: catColor }]}>{index + 1}/{total}</Text>
          </View>
          {completed && (
            <View style={exStyles.completedIcon}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.neonGreen} />
              <Text style={exStyles.completedText}>CONCLUÍDO</Text>
            </View>
          )}
        </View>

        <View style={exStyles.nameRow}>
          <Text style={exStyles.name}>{exercise.name}</Text>
          {getYouTubeLink(exercise.name) && (
            <Pressable
              style={({ pressed }) => [exStyles.ytBtn, pressed && { opacity: 0.75 }]}
              onPress={() => {
                const url = getYouTubeLink(exercise.name);
                if (url) Linking.openURL(url);
              }}
            >
              <Ionicons name="logo-youtube" size={14} color="#FF0000" />
              <Text style={exStyles.ytBtnText}>Ver Tutorial</Text>
            </Pressable>
          )}
        </View>

        {exercise.unit === "reps" ? (
          <View style={exStyles.repsContainer}>
            <Text style={[exStyles.repsNumber, { color: catColor }]}>{exercise.reps}</Text>
            <Text style={exStyles.repsLabel}>REPS</Text>
          </View>
        ) : (
          <TimerDisplay
            duration={exercise.duration!}
            onComplete={() => setTimerDone(true)}
          />
        )}

        {!completed && (
          <Pressable
            style={({ pressed }) => [exStyles.doneBtn, (exercise.unit === "seconds" && !timerDone) && exStyles.doneBtnDisabled, pressed && { opacity: 0.8 }]}
            onPress={handleComplete}
            disabled={exercise.unit === "seconds" && !timerDone}
          >
            <LinearGradient
              colors={(exercise.unit === "seconds" && !timerDone) ? ["#333", "#222"] : [catColor, catColor + "AA"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={exStyles.doneBtnGradient}
            >
              <Ionicons name="checkmark" size={18} color={(exercise.unit === "seconds" && !timerDone) ? COLORS.textMuted : "#000"} />
              <Text style={[exStyles.doneBtnText, (exercise.unit === "seconds" && !timerDone) && { color: COLORS.textMuted }]}>
                {exercise.unit === "seconds" && !timerDone ? "Complete o timer primeiro" : "Concluir Exercício"}
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

const exStyles = StyleSheet.create({
  container: { borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 12 },
  containerDone: { borderColor: "#00FF8840" },
  gradient: { padding: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  indexBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4 },
  indexText: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1 },
  completedIcon: { flexDirection: "row", alignItems: "center", gap: 4 },
  completedText: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.neonGreen, letterSpacing: 1 },
  nameRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, gap: 10 },
  name: { fontFamily: "Inter_700Bold", fontSize: 22, color: COLORS.textPrimary, flex: 1 },
  ytBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#1A0000", borderRadius: 8, borderWidth: 1, borderColor: "#FF000044", paddingHorizontal: 10, paddingVertical: 6, marginTop: 2 },
  ytBtnText: { fontFamily: "Inter_500Medium", fontSize: 11, color: "#FF4444", letterSpacing: 0.5 },
  repsContainer: { alignItems: "center", marginVertical: 16 },
  repsNumber: { fontFamily: "Inter_700Bold", fontSize: 64 },
  repsLabel: { fontFamily: "Inter_500Medium", fontSize: 12, color: COLORS.textMuted, letterSpacing: 3, marginTop: -4 },
  doneBtn: { borderRadius: 8, overflow: "hidden", marginTop: 16 },
  doneBtnDisabled: { opacity: 0.7 },
  doneBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  doneBtnText: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#000" },
});

export default function WorkoutScreen() {
  const insets = useSafeAreaInsets();
  const { getCurrentWorkout, completeWorkout } = useGame();
  const workout = getCurrentWorkout();

  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [workoutDone, setWorkoutDone] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const successAnim = useRef(new Animated.Value(0)).current;

  if (!workout) {
    router.back();
    return null;
  }

  const allDone = completedExercises.size === workout.exercises.length;

  const handleExerciseComplete = (index: number) => {
    const newSet = new Set(completedExercises);
    newSet.add(index);
    setCompletedExercises(newSet);
    if (index + 1 < workout.exercises.length) {
      setCurrentIndex(index + 1);
    }
  };

  const handleFinishWorkout = async () => {
    if (!allDone) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setWorkoutDone(true);
    await completeWorkout(workout.day, workout.xpReward);
    Animated.timing(successAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    setTimeout(() => router.replace("/(tabs)"), 3000);
  };

  const handleExit = () => {
    Alert.alert(
      "Sair do Treino",
      "Tem certeza? Seu progresso não será salvo.",
      [
        { text: "Continuar Treinando", style: "cancel" },
        { text: "Sair", style: "destructive", onPress: () => router.back() },
      ]
    );
  };

  if (workoutDone) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <LinearGradient colors={["#050508", "#0A1A0A", "#050508"]} style={StyleSheet.absoluteFill} />
        <Animated.View style={[styles.successContainer, { opacity: successAnim }]}>
          <View style={styles.successGlow}>
            <LinearGradient colors={[COLORS.neonGreen + "30", "transparent"]} style={styles.successGlowInner} />
          </View>
          <Text style={styles.successSystem}>[ SISTEMA ]</Text>
          <Text style={styles.successTitle}>Treino Completo!</Text>
          <Text style={styles.successMessage}>Seu corpo respondeu ao treinamento.</Text>
          <View style={styles.xpEarned}>
            <Ionicons name="star" size={24} color={COLORS.gold} />
            <Text style={styles.xpEarnedText}>+{workout.xpReward} XP</Text>
          </View>
          <Text style={styles.successSub}>Disciplina detectada. Streak ativo.</Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient colors={["#050508", "#0A0A1A"]} style={StyleSheet.absoluteFill} />

      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={handleExit}>
          <Ionicons name="close" size={22} color={COLORS.textSecondary} />
        </Pressable>
        <View style={styles.workoutMeta}>
          <Text style={styles.workoutDay}>DIA {workout.day}</Text>
          <Text style={styles.workoutTitle}>{workout.title}</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={styles.progressBadgeText}>{completedExercises.size}/{workout.exercises.length}</Text>
        </View>
      </View>

      <View style={styles.overallProgress}>
        <View style={styles.overallTrack}>
          <View style={[styles.overallFill, { width: `${(completedExercises.size / workout.exercises.length) * 100}%` }]}>
            <LinearGradient colors={[COLORS.neonGreen, COLORS.neonBlue]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
      >
        {workout.description && (
          <View style={styles.descriptionCard}>
            <Ionicons name="information-circle-outline" size={16} color={COLORS.neonBlue} />
            <Text style={styles.descriptionText}>{workout.description}</Text>
          </View>
        )}

        {workout.exercises.map((ex, i) => (
          <ExerciseCard
            key={i}
            exercise={ex}
            index={i}
            total={workout.exercises.length}
            completed={completedExercises.has(i)}
            onComplete={() => handleExerciseComplete(i)}
          />
        ))}

        <Pressable
          style={({ pressed }) => [styles.finishBtn, !allDone && styles.finishBtnDisabled, pressed && allDone && { opacity: 0.85 }]}
          onPress={handleFinishWorkout}
          disabled={!allDone}
        >
          <LinearGradient
            colors={allDone ? [COLORS.neonGreen, COLORS.neonBlue] : ["#222", "#1A1A1A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.finishBtnGradient}
          >
            <Ionicons name="trophy" size={20} color={allDone ? "#000" : COLORS.textMuted} />
            <Text style={[styles.finishBtnText, !allDone && { color: COLORS.textMuted }]}>
              {allDone ? "CONCLUIR TREINO" : `${workout.exercises.length - completedExercises.size} EXERCÍCIOS RESTANTES`}
            </Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 12, gap: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  workoutMeta: { flex: 1 },
  workoutDay: { fontFamily: "Inter_500Medium", fontSize: 9, color: COLORS.neonGreen, letterSpacing: 3 },
  workoutTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: COLORS.textPrimary },
  progressBadge: { backgroundColor: COLORS.card, borderRadius: 8, borderWidth: 1, borderColor: COLORS.cardBorder, paddingHorizontal: 10, paddingVertical: 6 },
  progressBadgeText: { fontFamily: "Inter_700Bold", fontSize: 12, color: COLORS.neonGreen },
  overallProgress: { paddingHorizontal: 20, marginBottom: 16 },
  overallTrack: { height: 4, backgroundColor: COLORS.cardBorder, borderRadius: 2, overflow: "hidden" },
  overallFill: { height: "100%", borderRadius: 2, overflow: "hidden" },
  scrollContent: { paddingHorizontal: 20 },
  descriptionCard: { flexDirection: "row", gap: 10, backgroundColor: "#0D1433", borderRadius: 10, borderWidth: 1, borderColor: "#1E1E44", padding: 14, marginBottom: 16 },
  descriptionText: { fontFamily: "Inter_400Regular", fontSize: 14, color: COLORS.textSecondary, flex: 1, lineHeight: 20 },
  finishBtn: { borderRadius: 12, overflow: "hidden", marginTop: 8 },
  finishBtnDisabled: { opacity: 0.6 },
  finishBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18 },
  finishBtnText: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#000", letterSpacing: 1 },
  successContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 32 },
  successGlow: { position: "absolute", width: 250, height: 250 },
  successGlowInner: { flex: 1, borderRadius: 125 },
  successSystem: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.neonGreen, letterSpacing: 4 },
  successTitle: { fontFamily: "Inter_700Bold", fontSize: 36, color: COLORS.textPrimary },
  successMessage: { fontFamily: "Inter_400Regular", fontSize: 16, color: COLORS.textSecondary, textAlign: "center" },
  xpEarned: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#1A1400", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24 },
  xpEarnedText: { fontFamily: "Inter_700Bold", fontSize: 24, color: COLORS.gold },
  successSub: { fontFamily: "Inter_400Regular", fontSize: 14, color: COLORS.textMuted },
});
