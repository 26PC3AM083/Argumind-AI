export const SPEECH_SCENARIOS = [
  { id: "stage", label: "Stage Presentation", desc: "Keynote-style talk to a large audience.", icon: "Presentation" },
  { id: "classroom", label: "Classroom Speech", desc: "Teach or persuade a class of peers.", icon: "GraduationCap" },
  { id: "conference", label: "Conference Talk", desc: "Industry talk with experts in the room.", icon: "Mic" },
  { id: "debate_stage", label: "Debate Stage", desc: "Formal debate opener or rebuttal.", icon: "Scale" },
  { id: "pitch", label: "Startup Pitch", desc: "Investor pitch. 60-120 seconds.", icon: "Rocket" },
] as const;
export type SpeechScenarioId = (typeof SPEECH_SCENARIOS)[number]["id"];
