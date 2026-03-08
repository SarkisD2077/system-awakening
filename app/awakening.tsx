import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useGame } from "@/context/GameContext";
import { COLORS } from "@/constants/colors";

const NARRATIVE_LINES = [
  "Sistema detectando potencial...",
  "Análise concluída.",
  "Nível atual: Humano Comum.",
  "Deseja iniciar o protocolo de evolução?",
];

export default function AwakeningScreen() {
  const insets = useSafeAreaInsets();
  const { completeAwakening } = useGame();
  const [phase, setPhase] = useState<"narrative" | "name" | "confirmed">("narrative");
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [playerName, setPlayerName] = useState("");
  const [nameError, setNameError] = useState("");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const lineAnims = useRef(NARRATIVE_LINES.map(() => new Animated.Value(0))).current;
  const confirmedAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.3, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    let delay = 1000;
    NARRATIVE_LINES.forEach((_, i) => {
      setTimeout(() => {
        setVisibleLines((v) => v + 1);
        Animated.timing(lineAnims[i], {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }, delay);
      delay += i === 0 ? 800 : i === 1 ? 600 : 900;
    });
  }, []);

  const handleAccept = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPhase("name");
  };

  const handleNameSubmit = async () => {
    const trimmed = playerName.trim();
    if (!trimmed || trimmed.length < 2) {
      setNameError("Digite um nome válido para o Jogador.");
      return;
    }
    setNameError("");
    setPhase("confirmed");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Animated.timing(confirmedAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    await completeAwakening(trimmed);
    setTimeout(() => {
      router.replace("/(tabs)");
    }, 2500);
  };

  const handleCancel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#050508", "#0A0A1A", "#050508"]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.centerGlow, { opacity: glowOpacity }]}>
        <LinearGradient
          colors={["transparent", "#00FF8820", "transparent"]}
          style={styles.glowCircle}
        />
      </Animated.View>

      <Animated.View style={[styles.crystalContainer, { transform: [{ scale: pulseAnim }] }]}>
        <View style={styles.crystal}>
          <LinearGradient
            colors={["#00FF88", "#00CFFF", "#00FF88"]}
            style={styles.crystalInner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}
      >
        {phase === "narrative" && (
          <Animated.View style={[styles.narrativeContainer, { opacity: fadeAnim }]}>
            <Text style={styles.systemLabel}>[ SISTEMA ]</Text>

            <View style={styles.linesContainer}>
              {NARRATIVE_LINES.map((line, i) => (
                <Animated.Text
                  key={i}
                  style={[
                    styles.narrativeLine,
                    i === NARRATIVE_LINES.length - 1 && styles.narrativeLineHighlight,
                    { opacity: lineAnims[i], transform: [{ translateY: lineAnims[i].interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] },
                  ]}
                >
                  {line}
                </Animated.Text>
              ))}
            </View>

            {visibleLines >= NARRATIVE_LINES.length && (
              <Animated.View style={[styles.buttonsRow, { opacity: lineAnims[NARRATIVE_LINES.length - 1] }]}>
                <Pressable
                  style={({ pressed }) => [styles.acceptButton, pressed && styles.buttonPressed]}
                  onPress={handleAccept}
                >
                  <LinearGradient
                    colors={["#00FF88", "#00CFFF"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.acceptGradient}
                  >
                    <Text style={styles.acceptText}>INICIAR DESPERTAR</Text>
                  </LinearGradient>
                </Pressable>

                <Pressable style={({ pressed }) => [styles.cancelButton, pressed && { opacity: 0.6 }]} onPress={handleCancel}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>
        )}

        {phase === "name" && (
          <Animated.View style={[styles.narrativeContainer, { opacity: fadeAnim }]}>
            <Text style={styles.systemLabel}>[ REGISTRO DE JOGADOR ]</Text>
            <Text style={styles.narrativeLineHighlight}>Como deseja ser chamado, Guerreiro?</Text>

            <TextInput
              style={styles.nameInput}
              placeholder="Seu nome de batalha..."
              placeholderTextColor={COLORS.textMuted}
              value={playerName}
              onChangeText={setPlayerName}
              autoFocus
              maxLength={20}
              returnKeyType="done"
              onSubmitEditing={handleNameSubmit}
              selectionColor={COLORS.neonGreen}
            />
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.acceptButton, pressed && styles.buttonPressed]}
              onPress={handleNameSubmit}
            >
              <LinearGradient
                colors={["#00FF88", "#00CFFF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.acceptGradient}
              >
                <Text style={styles.acceptText}>CONFIRMAR</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        )}

        {phase === "confirmed" && (
          <Animated.View style={[styles.narrativeContainer, { opacity: confirmedAnim }]}>
            <Text style={styles.systemLabel}>[ REGISTRO COMPLETO ]</Text>
            <Text style={[styles.narrativeLineHighlight, { color: COLORS.neonGreen, fontSize: 22 }]}>
              Parabéns, {playerName}.
            </Text>
            <Text style={styles.narrativeLine}>Você foi registrado como Jogador.</Text>
            <Text style={[styles.narrativeLine, { color: COLORS.neonBlue, marginTop: 8 }]}>
              Seu potencial está despertando.
            </Text>
          </Animated.View>
        )}
      </KeyboardAvoidingView>

      <View style={[styles.scanLine, { bottom: insets.bottom + 20 }]}>
        {[...Array(3)].map((_, i) => (
          <View key={i} style={styles.scanDot} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  centerGlow: {
    position: "absolute",
    top: "30%",
    alignSelf: "center",
    width: 300,
    height: 300,
  },
  glowCircle: {
    flex: 1,
    borderRadius: 150,
  },
  crystalContainer: {
    position: "absolute",
    top: "20%",
    alignSelf: "center",
  },
  crystal: {
    width: 60,
    height: 60,
    transform: [{ rotate: "45deg" }],
    borderRadius: 8,
    overflow: "hidden",
    shadowColor: COLORS.neonGreen,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 20,
  },
  crystalInner: {
    flex: 1,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
    paddingHorizontal: 32,
  },
  narrativeContainer: {
    gap: 16,
  },
  systemLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: COLORS.neonGreen,
    letterSpacing: 4,
    marginBottom: 8,
  },
  linesContainer: {
    gap: 12,
  },
  narrativeLine: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  narrativeLineHighlight: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: COLORS.textPrimary,
    lineHeight: 26,
  },
  buttonsRow: {
    gap: 12,
    marginTop: 24,
  },
  acceptButton: {
    borderRadius: 8,
    overflow: "hidden",
  },
  acceptGradient: {
    paddingVertical: 16,
    alignItems: "center",
    borderRadius: 8,
  },
  acceptText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#000",
    letterSpacing: 2,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  cancelText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: COLORS.textMuted,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: COLORS.textPrimary,
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    backgroundColor: COLORS.card,
    marginTop: 8,
  },
  errorText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: COLORS.danger,
  },
  scanLine: {
    position: "absolute",
    flexDirection: "row",
    gap: 6,
  },
  scanDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.neonGreen,
    opacity: 0.4,
  },
});
