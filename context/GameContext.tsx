import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Exercise {
  name: string;
  reps?: number;
  duration?: number;
  unit: "reps" | "seconds";
  category: "strength" | "cardio" | "core" | "test";
}

export interface WorkoutDay {
  day: number;
  type: "training" | "rest" | "cardio" | "test";
  title: string;
  description?: string;
  exercises: Exercise[];
  xpReward: number;
}

export interface CompletedWorkout {
  id: string;
  date: string;
  dayNumber: number;
  title: string;
  xpEarned: number;
  completedAt: string;
}

export interface OptionalMission {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
}

export interface Attributes {
  str: number;
  agi: number;
  vit: number;
  dis: number;
}

export interface GameState {
  hasAwakened: boolean;
  playerName: string;
  level: number;
  xp: number;
  rank: "E" | "D" | "C" | "B" | "A" | "S" | "S+";
  streak: number;
  bestStreak: number;
  lastWorkoutDate: string | null;
  workoutHistory: CompletedWorkout[];
  completedMissionsToday: string[];
  lastMissionResetDate: string | null;
  attributes: Attributes;
  totalWorkouts: number;
  earnedBadges: string[];
  shields: number;
  weeklyPortalCompleted: boolean;
  lastPortalWeek: number | null;
  completedPortals: number;
}

interface GameContextValue {
  state: GameState;
  isLoaded: boolean;
  completeAwakening: (name: string) => Promise<void>;
  completeWorkout: (dayNumber: number, xpEarned: number) => Promise<void>;
  completeOptionalMission: (missionId: string, xp: number) => Promise<void>;
  completePortal: () => Promise<void>;
  getCurrentWorkout: () => WorkoutDay | null;
  getXpForLevel: (level: number) => number;
  getXpProgress: () => { current: number; required: number; progress: number };
  getTodayMissions: () => OptionalMission[];
  isMissionCompleted: (id: string) => boolean;
  hasDailyWorkoutToday: () => boolean;
  getAvatarStage: () => string;
  getRankColor: () => string;
}

const XP_TABLE = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
const MAX_LEVEL = 10;

const RANKS: GameState["rank"][] = ["E", "D", "C", "B", "A", "S", "S+"];
const RANK_LEVEL_THRESHOLDS: Record<GameState["rank"], number> = {
  E: 0,
  D: 3,
  C: 5,
  B: 6,
  A: 7,
  S: 8,
  "S+": 10,
};

const RANK_COLORS: Record<GameState["rank"], string> = {
  E: "#888899",
  D: "#22CC66",
  C: "#0099FF",
  B: "#9955FF",
  A: "#FFD700",
  S: "#FF6600",
  "S+": "#FF00AA",
};

export const WORKOUT_PROGRAM: WorkoutDay[] = [
  {
    day: 1,
    type: "training",
    title: "Despertar do Corpo",
    exercises: [
      { name: "Flexão no Joelho", reps: 5, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 10, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 10, unit: "reps", category: "core" },
      { name: "Prancha", duration: 20, unit: "seconds", category: "core" },
    ],
    xpReward: 30,
  },
  {
    day: 2,
    type: "training",
    title: "Escalada do Iniciante",
    exercises: [
      { name: "Flexão", reps: 6, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 12, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 12, unit: "reps", category: "core" },
      { name: "Prancha", duration: 20, unit: "seconds", category: "core" },
    ],
    xpReward: 35,
  },
  {
    day: 3,
    type: "rest",
    title: "Descanso Ativo",
    description: "Caminhada leve por 20 minutos. Seu corpo se reconstrói no descanso.",
    exercises: [
      { name: "Caminhada", duration: 1200, unit: "seconds", category: "cardio" },
    ],
    xpReward: 15,
  },
  {
    day: 4,
    type: "training",
    title: "Forja do Guerreiro",
    exercises: [
      { name: "Flexão", reps: 8, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 15, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 15, unit: "reps", category: "core" },
      { name: "Prancha", duration: 25, unit: "seconds", category: "core" },
    ],
    xpReward: 40,
  },
  {
    day: 5,
    type: "training",
    title: "Superação dos Limites",
    exercises: [
      { name: "Flexão", reps: 10, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 20, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 20, unit: "reps", category: "core" },
      { name: "Prancha", duration: 30, unit: "seconds", category: "core" },
    ],
    xpReward: 50,
  },
  {
    day: 6,
    type: "cardio",
    title: "Resistência Básica",
    description: "Cardio leve por 15 minutos. Construindo sua base cardiovascular.",
    exercises: [
      { name: "Corrida ou Caminhada", duration: 900, unit: "seconds", category: "cardio" },
    ],
    xpReward: 25,
  },
  {
    day: 7,
    type: "test",
    title: "Teste de Progresso",
    description: "Dia de avaliação semanal. Mostre o que você aprendeu.",
    exercises: [
      { name: "Flexão", reps: 10, unit: "reps", category: "test" },
      { name: "Agachamento", reps: 20, unit: "reps", category: "test" },
      { name: "Abdominal", reps: 20, unit: "reps", category: "test" },
      { name: "Prancha", duration: 30, unit: "seconds", category: "test" },
    ],
    xpReward: 75,
  },
  {
    day: 8,
    type: "training",
    title: "Nova Semana, Nova Força",
    exercises: [
      { name: "Flexão", reps: 10, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 20, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 20, unit: "reps", category: "core" },
      { name: "Prancha", duration: 30, unit: "seconds", category: "core" },
    ],
    xpReward: 50,
  },
  {
    day: 9,
    type: "training",
    title: "Subida Constante",
    exercises: [
      { name: "Flexão", reps: 12, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 22, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 22, unit: "reps", category: "core" },
      { name: "Prancha", duration: 35, unit: "seconds", category: "core" },
    ],
    xpReward: 55,
  },
  {
    day: 10,
    type: "rest",
    title: "Recuperação Estratégica",
    description: "Descanso ativo com 25 minutos de caminhada.",
    exercises: [
      { name: "Caminhada", duration: 1500, unit: "seconds", category: "cardio" },
    ],
    xpReward: 15,
  },
  {
    day: 11,
    type: "training",
    title: "Ascensão de Rank",
    exercises: [
      { name: "Flexão", reps: 15, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 25, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 25, unit: "reps", category: "core" },
      { name: "Prancha", duration: 40, unit: "seconds", category: "core" },
    ],
    xpReward: 60,
  },
  {
    day: 12,
    type: "training",
    title: "Demolição dos Limites",
    exercises: [
      { name: "Flexão", reps: 15, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 30, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 30, unit: "reps", category: "core" },
      { name: "Prancha", duration: 45, unit: "seconds", category: "core" },
    ],
    xpReward: 65,
  },
  {
    day: 13,
    type: "cardio",
    title: "Explosão Cardiovascular",
    description: "Cardio intenso por 20 minutos.",
    exercises: [
      { name: "Corrida", duration: 1200, unit: "seconds", category: "cardio" },
    ],
    xpReward: 30,
  },
  {
    day: 14,
    type: "test",
    title: "Despertar de Poder",
    description: "Teste semanal avançado. Seu corpo evoluiu.",
    exercises: [
      { name: "Flexão", reps: 15, unit: "reps", category: "test" },
      { name: "Agachamento", reps: 25, unit: "reps", category: "test" },
      { name: "Abdominal", reps: 25, unit: "reps", category: "test" },
      { name: "Prancha", duration: 40, unit: "seconds", category: "test" },
    ],
    xpReward: 80,
  },
  {
    day: 15,
    type: "training",
    title: "Elite em Formação",
    exercises: [
      { name: "Flexão", reps: 18, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 30, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 30, unit: "reps", category: "core" },
      { name: "Prancha", duration: 45, unit: "seconds", category: "core" },
    ],
    xpReward: 65,
  },
  {
    day: 16,
    type: "training",
    title: "Domínio Corporal",
    exercises: [
      { name: "Flexão", reps: 20, unit: "reps", category: "strength" },
      { name: "Agachamento com Salto", reps: 15, unit: "reps", category: "strength" },
      { name: "Abdominal Bicicleta", reps: 30, unit: "reps", category: "core" },
      { name: "Prancha Lateral", duration: 30, unit: "seconds", category: "core" },
    ],
    xpReward: 70,
  },
  {
    day: 17,
    type: "rest",
    title: "Síntese Muscular",
    description: "Descanso estratégico. Seus músculos crescem no repouso.",
    exercises: [
      { name: "Caminhada", duration: 1500, unit: "seconds", category: "cardio" },
    ],
    xpReward: 15,
  },
  {
    day: 18,
    type: "training",
    title: "Guerreiro Desperto",
    exercises: [
      { name: "Flexão Explosiva", reps: 15, unit: "reps", category: "strength" },
      { name: "Agachamento Búlgaro", reps: 12, unit: "reps", category: "strength" },
      { name: "Abdominal V-Up", reps: 20, unit: "reps", category: "core" },
      { name: "Prancha", duration: 50, unit: "seconds", category: "core" },
    ],
    xpReward: 75,
  },
  {
    day: 19,
    type: "training",
    title: "Poder Ilimitado",
    exercises: [
      { name: "Flexão Diamante", reps: 12, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 35, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 35, unit: "reps", category: "core" },
      { name: "Prancha", duration: 55, unit: "seconds", category: "core" },
    ],
    xpReward: 75,
  },
  {
    day: 20,
    type: "cardio",
    title: "Resistência Forjada",
    description: "Corrida ou cardio por 25 minutos. Sua resistência está crescendo.",
    exercises: [
      { name: "Corrida Intervalada", duration: 1500, unit: "seconds", category: "cardio" },
    ],
    xpReward: 35,
  },
  {
    day: 21,
    type: "test",
    title: "Teste do Despertar",
    description: "Semana 3 completa. Demonstre sua evolução.",
    exercises: [
      { name: "Flexão", reps: 20, unit: "reps", category: "test" },
      { name: "Agachamento", reps: 30, unit: "reps", category: "test" },
      { name: "Abdominal", reps: 30, unit: "reps", category: "test" },
      { name: "Prancha", duration: 50, unit: "seconds", category: "test" },
    ],
    xpReward: 90,
  },
  {
    day: 22,
    type: "training",
    title: "Semana Final Rank E",
    exercises: [
      { name: "Flexão", reps: 22, unit: "reps", category: "strength" },
      { name: "Agachamento com Salto", reps: 18, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 35, unit: "reps", category: "core" },
      { name: "Prancha", duration: 55, unit: "seconds", category: "core" },
    ],
    xpReward: 75,
  },
  {
    day: 23,
    type: "training",
    title: "Consagração do Iniciante",
    exercises: [
      { name: "Flexão", reps: 25, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 40, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 40, unit: "reps", category: "core" },
      { name: "Prancha", duration: 60, unit: "seconds", category: "core" },
    ],
    xpReward: 80,
  },
  {
    day: 24,
    type: "rest",
    title: "Preparação Final",
    description: "Descanso antes do teste de rank. Preserve sua energia.",
    exercises: [
      { name: "Alongamento", duration: 900, unit: "seconds", category: "cardio" },
    ],
    xpReward: 15,
  },
  {
    day: 25,
    type: "training",
    title: "Última Prova",
    exercises: [
      { name: "Flexão", reps: 25, unit: "reps", category: "strength" },
      { name: "Agachamento", reps: 40, unit: "reps", category: "strength" },
      { name: "Abdominal", reps: 40, unit: "reps", category: "core" },
      { name: "Prancha", duration: 60, unit: "seconds", category: "core" },
    ],
    xpReward: 80,
  },
  {
    day: 26,
    type: "training",
    title: "Força Final",
    exercises: [
      { name: "Flexão Explosiva", reps: 20, unit: "reps", category: "strength" },
      { name: "Agachamento com Salto", reps: 20, unit: "reps", category: "strength" },
      { name: "Abdominal V-Up", reps: 30, unit: "reps", category: "core" },
      { name: "Prancha Lateral", duration: 45, unit: "seconds", category: "core" },
    ],
    xpReward: 85,
  },
  {
    day: 27,
    type: "cardio",
    title: "Treino Cardiovascular Final",
    description: "Última sessão de cardio do Rank E. Dê tudo de si.",
    exercises: [
      { name: "Corrida", duration: 1800, unit: "seconds", category: "cardio" },
    ],
    xpReward: 40,
  },
  {
    day: 28,
    type: "test",
    title: "Teste de Despertar — Rank D",
    description: "O grande teste. Complete para ascender ao Rank D!",
    exercises: [
      { name: "Flexão", reps: 10, unit: "reps", category: "test" },
      { name: "Agachamento", reps: 20, unit: "reps", category: "test" },
      { name: "Abdominal", reps: 20, unit: "reps", category: "test" },
      { name: "Prancha", duration: 30, unit: "seconds", category: "test" },
    ],
    xpReward: 150,
  },
];

export const OPTIONAL_MISSIONS: OptionalMission[] = [
  { id: "water", title: "Hidratação", description: "Beba 2 litros de água hoje", icon: "water-outline", xpReward: 20 },
  { id: "stretch", title: "Flexibilidade", description: "10 min de alongamento", icon: "body-outline", xpReward: 20 },
  { id: "steps", title: "5000 Passos", description: "Caminhe 5000 passos hoje", icon: "footsteps-outline", xpReward: 20 },
  { id: "sleep", title: "Sono Reparador", description: "Durma 8 horas esta noite", icon: "moon-outline", xpReward: 15 },
  { id: "meditation", title: "Foco Mental", description: "5 min de meditação", icon: "infinite-outline", xpReward: 15 },
];

export const PORTAL_CHALLENGE: Exercise[] = [
  { name: "Agachamento", reps: 20, unit: "reps", category: "strength" },
  { name: "Flexão", reps: 10, unit: "reps", category: "strength" },
  { name: "Abdominal", reps: 20, unit: "reps", category: "core" },
  { name: "Prancha", duration: 30, unit: "seconds", category: "core" },
];

const INITIAL_STATE: GameState = {
  hasAwakened: false,
  playerName: "",
  level: 1,
  xp: 0,
  rank: "E",
  streak: 0,
  bestStreak: 0,
  lastWorkoutDate: null,
  workoutHistory: [],
  completedMissionsToday: [],
  lastMissionResetDate: null,
  attributes: { str: 5, agi: 5, vit: 5, dis: 5 },
  totalWorkouts: 0,
  earnedBadges: [],
  shields: 0,
  weeklyPortalCompleted: false,
  lastPortalWeek: null,
  completedPortals: 0,
};

const STORAGE_KEY = "system_awakening_state";

const GameContext = createContext<GameContextValue | null>(null);

function calculateLevel(xp: number): number {
  let level = 1;
  for (let i = 1; i < XP_TABLE.length; i++) {
    if (xp >= XP_TABLE[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  return Math.min(level, MAX_LEVEL);
}

function calculateRank(level: number, totalWorkouts: number): GameState["rank"] {
  if (totalWorkouts >= 140) return "S+";
  if (totalWorkouts >= 112) return "S";
  if (totalWorkouts >= 84) return "A";
  if (totalWorkouts >= 56) return "B";
  if (totalWorkouts >= 28) return "C";
  if (level >= 3) return "D";
  return "E";
}

function updateAttributes(
  attrs: Attributes,
  workoutType: WorkoutDay["type"],
  streak: number
): Attributes {
  const strGain = workoutType === "training" || workoutType === "test" ? 1 : 0;
  const agiGain = workoutType === "cardio" ? 2 : workoutType === "rest" ? 1 : 0;
  const vitGain = 1;
  const disGain = streak > 0 && streak % 7 === 0 ? 3 : 1;
  return {
    str: Math.min(100, attrs.str + strGain),
    agi: Math.min(100, attrs.agi + agiGain),
    vit: Math.min(100, attrs.vit + vitGain),
    dis: Math.min(100, attrs.dis + disGain),
  };
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load game state", e);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveState = async (newState: GameState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (e) {
      console.error("Failed to save game state", e);
    }
  };

  const completeAwakening = useCallback(async (name: string) => {
    const newState: GameState = {
      ...INITIAL_STATE,
      hasAwakened: true,
      playerName: name,
    };
    setState(newState);
    await saveState(newState);
  }, []);

  const completeWorkout = useCallback(async (dayNumber: number, xpEarned: number) => {
    const today = new Date().toDateString();
    setState((prev) => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const wasYesterday = prev.lastWorkoutDate === yesterday.toDateString();
      const isToday = prev.lastWorkoutDate === today;

      let newStreak = isToday ? prev.streak : wasYesterday ? prev.streak + 1 : 1;
      const newXp = prev.xp + xpEarned;
      const newLevel = calculateLevel(newXp);
      const newTotalWorkouts = prev.totalWorkouts + 1;
      const newRank = calculateRank(newLevel, newTotalWorkouts);
      const workout = WORKOUT_PROGRAM.find((w) => w.day === dayNumber);
      const newAttributes = workout
        ? updateAttributes(prev.attributes, workout.type, newStreak)
        : prev.attributes;

      let newBadges = [...prev.earnedBadges];
      if (newStreak === 7 && !newBadges.includes("streak_7")) newBadges.push("streak_7");
      if (newStreak === 14 && !newBadges.includes("streak_14")) newBadges.push("streak_14");
      if (newStreak === 30 && !newBadges.includes("streak_30")) newBadges.push("streak_30");
      if (newStreak === 60 && !newBadges.includes("streak_60")) newBadges.push("streak_60");
      if (newStreak === 100 && !newBadges.includes("streak_100")) newBadges.push("streak_100");

      const record: CompletedWorkout = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        date: today,
        dayNumber,
        title: workout?.title || `Treino Dia ${dayNumber}`,
        xpEarned,
        completedAt: new Date().toISOString(),
      };

      const newState: GameState = {
        ...prev,
        xp: newXp,
        level: newLevel,
        rank: newRank,
        streak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        lastWorkoutDate: today,
        workoutHistory: [record, ...prev.workoutHistory].slice(0, 100),
        totalWorkouts: newTotalWorkouts,
        attributes: newAttributes,
        earnedBadges: newBadges,
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const completeOptionalMission = useCallback(async (missionId: string, xp: number) => {
    const today = new Date().toDateString();
    setState((prev) => {
      if (prev.completedMissionsToday.includes(missionId)) return prev;
      const newXp = prev.xp + xp;
      const newLevel = calculateLevel(newXp);
      const newState: GameState = {
        ...prev,
        xp: newXp,
        level: newLevel,
        completedMissionsToday: [...prev.completedMissionsToday, missionId],
        lastMissionResetDate: today,
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const completePortal = useCallback(async () => {
    const weekNumber = Math.floor(state.totalWorkouts / 7);
    setState((prev) => {
      const newXp = prev.xp + 100;
      const newLevel = calculateLevel(newXp);
      const newState: GameState = {
        ...prev,
        xp: newXp,
        level: newLevel,
        weeklyPortalCompleted: true,
        lastPortalWeek: weekNumber,
        completedPortals: prev.completedPortals + 1,
      };
      saveState(newState);
      return newState;
    });
  }, [state.totalWorkouts]);

  const getCurrentWorkout = useCallback((): WorkoutDay | null => {
    const nextDay = (state.totalWorkouts % WORKOUT_PROGRAM.length) + 1;
    return WORKOUT_PROGRAM.find((w) => w.day === nextDay) || WORKOUT_PROGRAM[0];
  }, [state.totalWorkouts]);

  const getXpForLevel = useCallback((level: number): number => {
    return XP_TABLE[Math.min(level - 1, XP_TABLE.length - 1)];
  }, []);

  const getXpProgress = useCallback(() => {
    const currentLevelXp = XP_TABLE[Math.min(state.level - 1, XP_TABLE.length - 1)];
    const nextLevelXp = XP_TABLE[Math.min(state.level, XP_TABLE.length - 1)];
    const current = state.xp - currentLevelXp;
    const required = nextLevelXp - currentLevelXp;
    return { current, required, progress: required > 0 ? current / required : 1 };
  }, [state.level, state.xp]);

  const getTodayMissions = useCallback((): OptionalMission[] => {
    return OPTIONAL_MISSIONS;
  }, []);

  const isMissionCompleted = useCallback((id: string): boolean => {
    return state.completedMissionsToday.includes(id);
  }, [state.completedMissionsToday]);

  const hasDailyWorkoutToday = useCallback((): boolean => {
    return state.lastWorkoutDate === new Date().toDateString();
  }, [state.lastWorkoutDate]);

  const getAvatarStage = useCallback((): string => {
    if (state.totalWorkouts >= 56) return "Elite";
    if (state.totalWorkouts >= 28) return "Combatente";
    if (state.level >= 3) return "Aprendiz";
    return "Iniciante";
  }, [state.totalWorkouts, state.level]);

  const getRankColor = useCallback((): string => {
    return RANK_COLORS[state.rank] || "#888899";
  }, [state.rank]);

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      isLoaded,
      completeAwakening,
      completeWorkout,
      completeOptionalMission,
      completePortal,
      getCurrentWorkout,
      getXpForLevel,
      getXpProgress,
      getTodayMissions,
      isMissionCompleted,
      hasDailyWorkoutToday,
      getAvatarStage,
      getRankColor,
    }),
    [
      state,
      isLoaded,
      completeAwakening,
      completeWorkout,
      completeOptionalMission,
      completePortal,
      getCurrentWorkout,
      getXpForLevel,
      getXpProgress,
      getTodayMissions,
      isMissionCompleted,
      hasDailyWorkoutToday,
      getAvatarStage,
      getRankColor,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
