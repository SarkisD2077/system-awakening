import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  ScrollView,
  Linking,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useGame, PORTAL_CHALLENGE } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";
import { getYouTubeLink } from "@/constants/youtubeLinks";

const PORTAL_REWARDS = ["Luvas de Batalha", "Faixa de Cabeça", "Aura Energética", "Capa do Guerreiro", "Armadura Leve"];

export default function PortalScreen() {
  const insets = useSafeAreaInsets();
  const { state, completePortal } = useGame();

  const [phase, setPhase] = useState<"intro" | "active" | "complete">("intro");
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [portalDone, setPortalDone] = useState(false);

  const glowAnim = useRef(new Animated.Value(0)).current;
  const entranceAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  const portalRank = state.rank;
  const rewardItem = PORTAL_REWARDS[state.completedPortals % PORTAL_REWARDS.length];

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    Animated.timing(entranceAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, []);

  const handleEnterPortal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPhase("active");
  };

  const handleExerciseComplete = (index: number) => {
    const newSet = new Set(completedExercises);
    newSet.add(index);
    setCompletedExercises(newSet);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleCompletePortal = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPhase("complete");
    await completePortal();
    Animated.timing(successAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    setTimeout(() => router.replace("/(tabs)"), 3500);
  };

  const allDone = completedExercises.size === PORTAL_CHALLENGE.length;
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.9] });

  if (phase === "intro") {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 40 }]}>
        <LinearGradient colors={["#0A0008", "#1A0A2E", "#0A0008"]} style={StyleSheet.absoluteFill} />

        <Animated.View style={[styles.portalVisual, { opacity: glowOpacity }]}>
          <LinearGradient
            colors={[COLORS.purple, "#FF00AA", COLORS.purple]}
            style={styles.portalRing}
          />
        </Animated.View>

        <Animated.View style={[styles.introContent, { opacity: entranceAnim, transform: [{ translateY: entranceAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}>
          <Text style={styles.systemTag}>[ ALERTA DO SISTEMA ]</Text>
          <Text style={styles.portalTitle}>Portal Dimensional</Text>
          <Text style={styles.portalRankText}>RANK {portalRank}</Text>
          <Text style={styles.portalDesc}>
            Um portal dimensional foi detectado. Complete o desafio para ganhar recompensas especiais.
          </Text>

          <View style={styles.rewardsCard}>
            <Text style={styles.rewardsTitle}>RECOMPENSAS</Text>
            <View style={styles.rewardItem}>
              <Ionicons name="star" size={14} color={COLORS.gold} />
              <Text style={styles.rewardText}>+100 XP</Text>
            </View>
            <View style={styles.rewardItem}>
              <Ionicons name="diamond" size={14} color={COLORS.purple} />
              <Text style={styles.rewardText}>{rewardItem}</Text>
            </View>
            <View style={styles.rewardItem}>
              <Ionicons name="medal" size={14} color="#FF8C00" />
              <Text style={styles.rewardText}>Medalha de Portal</Text>
            </View>
          </View>

          <View style={styles.challengePreview}>
            <Text style={styles.challengeTitle}>DESAFIO</Text>
            {PORTAL_CHALLENGE.map((ex, i) => (
              <Text key={i} style={styles.challengeItem}>
                {ex.unit === "reps" ? `${ex.reps}x` : `${ex.duration}s`} {ex.name}
              </Text>
            ))}
          </View>

          <Pressable
            style={({ pressed }) => [styles.enterBtn, pressed && { opacity: 0.85 }]}
            onPress={handleEnterPortal}
          >
            <LinearGradient
              colors={[COLORS.purple, "#FF00AA"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.enterBtnGradient}
            >
              <Ionicons name="flash" size={18} color="#fff" />
              <Text style={styles.enterBtnText}>ENTRAR NO PORTAL</Text>
            </LinearGradient>
          </Pressable>

          <Pressable style={styles.exitBtn} onPress={() => router.back()}>
            <Text style={styles.exitBtnText}>Recuar</Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  if (phase === "complete") {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <LinearGradient colors={["#0A0008", "#1A0A2E", "#0A0008"]} style={StyleSheet.absoluteFill} />
        <Animated.View style={[styles.successContainer, { opacity: successAnim }]}>
          <View style={styles.successGlow}>
            <LinearGradient colors={[COLORS.purple + "50", "transparent"]} style={{ flex: 1, borderRadius: 125 }} />
          </View>
          <Text style={styles.systemTag}>[ SISTEMA ]</Text>
          <Text style={[styles.portalTitle, { fontSize: 32 }]}>Portal Conquistado!</Text>
          <Text style={styles.portalDesc}>Seu potencial está despertando.</Text>

          <View style={styles.rewardsEarned}>
            <View style={styles.xpEarned}>
              <Ionicons name="star" size={22} color={COLORS.gold} />
              <Text style={styles.xpEarnedText}>+100 XP</Text>
            </View>
            <View style={[styles.xpEarned, { backgroundColor: "#1A0A2E" }]}>
              <Ionicons name="diamond" size={22} color={COLORS.purple} />
              <Text style={[styles.xpEarnedText, { color: COLORS.purple }]}>{rewardItem}</Text>
            </View>
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient colors={["#0A0008", "#100A1A"]} style={StyleSheet.absoluteFill} />

      <View style={styles.topBar}>
        <View style={styles.portalHeader}>
          <Text style={styles.portalHeaderTag}>PORTAL {portalRank}</Text>
          <Text style={styles.portalHeaderTitle}>Desafio Dimensional</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={styles.progressBadgeText}>{completedExercises.size}/{PORTAL_CHALLENGE.length}</Text>
        </View>
      </View>

      <View style={styles.overallProgress}>
        <View style={styles.overallTrack}>
          <View style={[styles.overallFill, { width: `${(completedExercises.size / PORTAL_CHALLENGE.length) * 100}%` }]}>
            <LinearGradient colors={[COLORS.purple, "#FF00AA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
      >
        {PORTAL_CHALLENGE.map((ex, i) => {
          const completed = completedExercises.has(i);
          return (
            <View key={i} style={[styles.exerciseCard, completed && styles.exerciseCardDone]}>
              <LinearGradient
                colors={completed ? ["#0D0A1A", "#0D0A1A"] : ["#110A22", "#1A0A33"]}
                style={styles.exerciseGradient}
              >
                <View style={styles.exHeader}>
                  <View style={[styles.exIndex, { borderColor: COLORS.purple + "66" }]}>
                    <Text style={[styles.exIndexText, { color: COLORS.purple }]}>{i + 1}/{PORTAL_CHALLENGE.length}</Text>
                  </View>
                  {completed && <Ionicons name="checkmark-circle" size={20} color={COLORS.neonGreen} />}
                </View>

                <View style={styles.exNameRow}>
                  <Text style={styles.exName}>{ex.name}</Text>
                  {getYouTubeLink(ex.name) && (
                    <Pressable
                      style={({ pressed }) => [styles.ytBtn, pressed && { opacity: 0.75 }]}
                      onPress={() => {
                        const url = getYouTubeLink(ex.name);
                        if (url) Linking.openURL(url);
                      }}
                    >
                      <Ionicons name="logo-youtube" size={14} color="#FF0000" />
                      <Text style={styles.ytBtnText}>Ver Tutorial</Text>
                    </Pressable>
                  )}
                </View>
                <Text style={[styles.exValue, { color: COLORS.purple }]}>
                  {ex.unit === "reps" ? `${ex.reps} REPS` : `${ex.duration}s`}
                </Text>

                {!completed && (
                  <Pressable
                    style={({ pressed }) => [styles.completeBtn, pressed && { opacity: 0.8 }]}
                    onPress={() => handleExerciseComplete(i)}
                  >
                    <LinearGradient
                      colors={[COLORS.purple, "#FF00AA"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.completeBtnGradient}
                    >
                      <Ionicons name="checkmark" size={16} color="#fff" />
                      <Text style={styles.completeBtnText}>Concluir</Text>
                    </LinearGradient>
                  </Pressable>
                )}
              </LinearGradient>
            </View>
          );
        })}

        <Pressable
          style={({ pressed }) => [styles.finishBtn, !allDone && styles.finishBtnDisabled, pressed && allDone && { opacity: 0.85 }]}
          onPress={handleCompletePortal}
          disabled={!allDone}
        >
          <LinearGradient
            colors={allDone ? [COLORS.purple, "#FF00AA"] : ["#222", "#1A1A1A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.finishBtnGradient}
          >
            <Ionicons name="flash" size={18} color={allDone ? "#fff" : COLORS.textMuted} />
            <Text style={[styles.finishBtnText, !allDone && { color: COLORS.textMuted }]}>
              {allDone ? "CONQUISTAR PORTAL" : `${PORTAL_CHALLENGE.length - completedExercises.size} RESTANTES`}
            </Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0008" },
  portalVisual: { position: "absolute", top: "15%", alignSelf: "center", width: 120, height: 120 },
  portalRing: { width: 120, height: 120, borderRadius: 60, opacity: 0.6 },
  introContent: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24, gap: 16 },
  systemTag: { fontFamily: "Inter_500Medium", fontSize: 10, color: COLORS.purple, letterSpacing: 4 },
  portalTitle: { fontFamily: "Inter_700Bold", fontSize: 28, color: COLORS.textPrimary },
  portalRankText: { fontFamily: "Inter_700Bold", fontSize: 13, color: COLORS.purple, letterSpacing: 3 },
  portalDesc: { fontFamily: "Inter_400Regular", fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },
  rewardsCard: { backgroundColor: "#110A22", borderRadius: 12, borderWidth: 1, borderColor: "#3D1A5E", padding: 14, gap: 8 },
  rewardsTitle: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.textMuted, letterSpacing: 3, marginBottom: 4 },
  rewardItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  rewardText: { fontFamily: "Inter_500Medium", fontSize: 13, color: COLORS.textSecondary },
  challengePreview: { backgroundColor: "#110A22", borderRadius: 12, borderWidth: 1, borderColor: "#3D1A5E", padding: 14, gap: 8 },
  challengeTitle: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: COLORS.textMuted, letterSpacing: 3, marginBottom: 4 },
  challengeItem: { fontFamily: "Inter_500Medium", fontSize: 14, color: COLORS.textSecondary },
  enterBtn: { borderRadius: 12, overflow: "hidden" },
  enterBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18 },
  enterBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff", letterSpacing: 1 },
  exitBtn: { alignItems: "center", paddingVertical: 12 },
  exitBtnText: { fontFamily: "Inter_400Regular", fontSize: 14, color: COLORS.textMuted },

  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 12, gap: 12 },
  portalHeader: { flex: 1 },
  portalHeaderTag: { fontFamily: "Inter_500Medium", fontSize: 9, color: COLORS.purple, letterSpacing: 3 },
  portalHeaderTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: COLORS.textPrimary },
  progressBadge: { backgroundColor: "#110A22", borderRadius: 8, borderWidth: 1, borderColor: "#3D1A5E", paddingHorizontal: 10, paddingVertical: 6 },
  progressBadgeText: { fontFamily: "Inter_700Bold", fontSize: 12, color: COLORS.purple },

  overallProgress: { paddingHorizontal: 20, marginBottom: 16 },
  overallTrack: { height: 4, backgroundColor: "#1A0A2E", borderRadius: 2, overflow: "hidden" },
  overallFill: { height: "100%", borderRadius: 2, overflow: "hidden" },

  scrollContent: { paddingHorizontal: 20 },
  exerciseCard: { borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: "#3D1A5E", marginBottom: 12 },
  exerciseCardDone: { borderColor: "#00FF8840" },
  exerciseGradient: { padding: 20 },
  exHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  exIndex: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4 },
  exIndexText: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1 },
  exNameRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 10 },
  exName: { fontFamily: "Inter_700Bold", fontSize: 22, color: COLORS.textPrimary, flex: 1 },
  ytBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#1A0000", borderRadius: 8, borderWidth: 1, borderColor: "#FF000044", paddingHorizontal: 10, paddingVertical: 6, marginTop: 2 },
  ytBtnText: { fontFamily: "Inter_500Medium", fontSize: 11, color: "#FF4444", letterSpacing: 0.5 },
  exValue: { fontFamily: "Inter_700Bold", fontSize: 36, marginBottom: 16 },
  completeBtn: { borderRadius: 8, overflow: "hidden" },
  completeBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12 },
  completeBtnText: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#fff" },

  finishBtn: { borderRadius: 12, overflow: "hidden", marginTop: 8 },
  finishBtnDisabled: { opacity: 0.6 },
  finishBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18 },
  finishBtnText: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#fff", letterSpacing: 1 },

  successContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 32 },
  successGlow: { position: "absolute", width: 250, height: 250 },
  rewardsEarned: { gap: 10, marginTop: 8 },
  xpEarned: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#1A1400", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24 },
  xpEarnedText: { fontFamily: "Inter_700Bold", fontSize: 22, color: COLORS.gold },
});
