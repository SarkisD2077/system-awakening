export const EXERCISE_YOUTUBE_LINKS: Record<string, string> = {
  "Flexão": "https://youtu.be/UWokOZ3zYWk?si=4oROgJ3ohqXRAJPI",
  "Flexão no Joelho": "https://www.youtube.com/@P4Pbrasil/search?query=flex%C3%A3o+joelho",
  "Flexão Diamante": "https://www.youtube.com/@P4Pbrasil/search?query=flex%C3%A3o+diamante",
  "Flexão Explosiva": "https://www.youtube.com/@P4Pbrasil/search?query=flex%C3%A3o+explosiva",
  "Agachamento": "https://www.youtube.com/@P4Pbrasil/search?query=agachamento",
  "Agachamento com Salto": "https://www.youtube.com/@P4Pbrasil/search?query=agachamento+com+salto",
  "Agachamento Búlgaro": "https://www.youtube.com/@P4Pbrasil/search?query=agachamento+b%C3%BAlgaro",
  "Abdominal": "https://www.youtube.com/@P4Pbrasil/search?query=abdominal",
  "Abdominal Bicicleta": "https://www.youtube.com/@P4Pbrasil/search?query=abdominal+bicicleta",
  "Abdominal V-Up": "https://www.youtube.com/@P4Pbrasil/search?query=v-up",
  "Prancha": "https://www.youtube.com/@P4Pbrasil/search?query=prancha",
  "Prancha Lateral": "https://www.youtube.com/@P4Pbrasil/search?query=prancha+lateral",
  "Mountain Climber": "https://www.youtube.com/@P4Pbrasil/search?query=mountain+climber",
  "Burpee": "https://www.youtube.com/@P4Pbrasil/search?query=burpee",
  "Superman": "https://www.youtube.com/@P4Pbrasil/search?query=superman+exercicio",
  "Caminhada": "https://www.youtube.com/@P4Pbrasil/search?query=caminhada",
  "Corrida": "https://www.youtube.com/@P4Pbrasil/search?query=corrida",
  "Corrida ou Caminhada": "https://www.youtube.com/@P4Pbrasil/search?query=corrida+caminhada",
  "Corrida Intervalada": "https://www.youtube.com/@P4Pbrasil/search?query=corrida+intervalada",
  "Alongamento": "https://www.youtube.com/@P4Pbrasil/search?query=alongamento",
};

export function getYouTubeLink(exerciseName: string): string | undefined {
  return EXERCISE_YOUTUBE_LINKS[exerciseName];
}
