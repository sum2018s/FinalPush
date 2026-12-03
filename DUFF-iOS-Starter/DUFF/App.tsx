import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput,
  TouchableOpacity, View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Category = "Social confidence" | "Discipline" | "Independence" | "Open-mindedness" | "Adaptability";
type Challenge = { id: string; title: string; description: string; category: Category; difficulty: number; minutes: string; reflection: string[] };

const COLORS = { forest: "#263D32", sage: "#647A5A", sand: "#D8D1B9", cream: "#F5F1E7", card: "#E8E8DC", ink: "#263D32", muted: "#697366", white: "#FFFFFF" };
const CATEGORIES: Category[] = ["Social confidence", "Discipline", "Independence", "Open-mindedness", "Adaptability"];

const CHALLENGES: Challenge[] = [
  { id: "social-1", title: "Start a new conversation", description: "Have a friendly conversation with someone you don't usually talk to. Keep it simple and be genuinely curious.", category: "Social confidence", difficulty: 1, minutes: "5–10 min", reflection: ["What helped you begin?", "What did you learn from the conversation?"] },
  { id: "social-2", title: "Share your perspective", description: "During a suitable conversation, share an opinion or idea you would normally keep to yourself. Be respectful and open to other views.", category: "Social confidence", difficulty: 2, minutes: "5–15 min", reflection: ["How did it feel to share your perspective?", "What would you do differently next time?"] },
  { id: "discipline-1", title: "Finish one postponed task", description: "Choose one small, safe task you've been putting off and give it your full attention until it's finished.", category: "Discipline", difficulty: 1, minutes: "10–20 min", reflection: ["What made you postpone it?", "How did it feel to follow through?"] },
  { id: "discipline-2", title: "Keep one small promise", description: "Choose a realistic promise you can keep today, write it down, and follow through.", category: "Discipline", difficulty: 2, minutes: "10–30 min", reflection: ["What helped you stay committed?", "What did you learn about your routine?"] },
  { id: "independence-1", title: "Learn a practical skill", description: "Choose a useful skill you don't know well and spend a little time learning the basics from a reliable source.", category: "Independence", difficulty: 1, minutes: "15–30 min", reflection: ["What new thing can you do now?", "Where could you use this skill?"] },
  { id: "independence-2", title: "Plan a small activity", description: "Plan a safe, age-appropriate activity for yourself. Decide what you need and make the arrangements with any support you need.", category: "Independence", difficulty: 2, minutes: "15–30 min", reflection: ["Which decision did you make yourself?", "What would you improve in your plan?"] },
  { id: "open-1", title: "Explore an unfamiliar topic", description: "Spend 15 minutes learning about a subject you normally wouldn't choose. Look for a trustworthy source.", category: "Open-mindedness", difficulty: 1, minutes: "15 min", reflection: ["What surprised you?", "Did your perspective change at all?"] },
  { id: "open-2", title: "Try a creative approach", description: "Try a beginner-friendly creative activity you've never done, such as sketching, writing, cooking, or photography.", category: "Open-mindedness", difficulty: 2, minutes: "15–30 min", reflection: ["What was unfamiliar about it?", "Would you explore it again?"] },
  { id: "adapt-1", title: "Try another approach", description: "Choose a manageable problem and brainstorm three different ways to approach it before choosing one.", category: "Adaptability", difficulty: 1, minutes: "10–15 min", reflection: ["Which approach did you choose?", "What did considering alternatives teach you?"] },
  { id: "adapt-2", title: "Adjust a small plan", description: "Make a small, low-stakes change to a routine or plan today. Notice how you respond and what helps you adapt.", category: "Adaptability", difficulty: 2, minutes: "10–20 min", reflection: ["What changed?", "What helped you adjust?"] }
];

type SavedState = { onboarded: boolean; categories: Category[]; done: string[]; reflections: Record<string, string>; skipped: string[]; displayName: string };
const DEFAULT_STATE: SavedState = { onboarded: false, categories: ["Social confidence", "Discipline", "Independence"], done: [], reflections: {}, skipped: [], displayName: "" };

export default function App() {
  const [data, setData] = useState<SavedState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"Home" | "Explore" | "Progress" | "Profile">("Home");
  const [reflection, setReflection] = useState("");
  const [showReflection, setShowReflection] = useState(false);

  useEffect(() => { (async () => {
    try { const raw = await AsyncStorage.getItem("duff-state-v1"); if (raw) setData({ ...DEFAULT_STATE, ...JSON.parse(raw) }); }
    catch { Alert.alert("Storage issue", "Your saved progress couldn't be loaded. You can continue using DUFF"); }
    finally { setLoaded(true); }
  })(); }, []);

  useEffect(() => { if (loaded) AsyncStorage.setItem("duff-state-v1", JSON.stringify(data)).catch(() => {}); }, [data, loaded]);

  const available = useMemo(() => CHALLENGES.filter(c => data.categories.includes(c.category) && !data.done.includes(c.id) && !data.skipped.includes(c.id)), [data]);
  const today = available[0] ?? CHALLENGES.find(c => data.categories.includes(c.category)) ?? CHALLENGES[0];
  const completedCount = data.done.length;

  function toggleCategory(category: Category) {
    setData(old => ({ ...old, categories: old.categories.includes(category) ? old.categories.filter(c => c !== category) : [...old.categories, category] }));
  }
  function completeChallenge() {
    setData(old => ({ ...old, done: old.done.includes(today.id) ? old.done : [...old.done, today.id] }));
    setShowReflection(true);
    setReflection("");
  }
  function saveReflection() {
    setData(old => ({ ...old, reflections: { ...old.reflections, [today.id]: reflection.trim() } }));
    setShowReflection(false);
    Alert.alert("Reflection saved", "Take a moment to recognize what you learned.");
  }
  function skipChallenge() {
    Alert.alert("Choose another challenge?", "You can skip a challenge and try a different one. Skipping doesn't affect your progress.", [
      { text: "Keep this one", style: "cancel" },
      { text: "Choose another", onPress: () => setData(old => ({ ...old, skipped: [...old.skipped, today.id] })) }
    ]);
  }

  if (!loaded) return <SafeAreaView style={styles.safe}><Text style={styles.loading}>DUFF</Text></SafeAreaView>;

  if (!data.onboarded) return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.onboarding}>
        <Text style={styles.brand}>DUFF</Text>
        <Text style={styles.eyebrow}>A PERSONAL GROWTH JOURNEY</Text>
        <Text style={styles.hero}>Do the uncomfortable frequently.</Text>
        <Text style={styles.body}>Discover new experiences, challenge yourself at your own pace, and grow one day at a time.</Text>
        <View style={styles.natureBanner}><Text style={styles.bannerText}>STEP OUTSIDE.{"\n"}DISCOVER MORE.</Text></View>
        <Text style={styles.sectionTitle}>What would you like to develop?</Text>
        <Text style={styles.bodySmall}>Choose at least one area. You can change these any time.</Text>
        {CATEGORIES.map(category => {
          const selected = data.categories.includes(category);
          return <TouchableOpacity key={category} style={[styles.categoryOption, selected && styles.categorySelected]} onPress={() => toggleCategory(category)}>
            <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{category}</Text>
            <Text style={[styles.check, selected && styles.checkSelected]}>{selected ? "✓" : "+"}</Text>
          </TouchableOpacity>;
        })}
        <TouchableOpacity style={styles.primaryButton} onPress={() => {
          if (!data.categories.length) { Alert.alert("Choose a category", "Select at least one growth category to continue."); return; }
          setData(old => ({ ...old, onboarded: true }));
        }}><Text style={styles.primaryButtonText}>Begin my journey</Text></TouchableOpacity>
        <Text style={styles.footnote}>No account needed. Your progress is saved on this device.</Text>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.topBar}><Text style={styles.brand}>DUFF</Text><Text style={styles.topCaption}>YOUR GROWTH JOURNEY</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        {tab === "Home" && <>
          <Text style={styles.eyebrow}>TODAY IS AN OPPORTUNITY</Text>
          <Text style={styles.hero}>Make room for something new.</Text>
          <View style={styles.challengeCard}>
            <Text style={styles.cardEyebrow}>TODAY'S CHALLENGE</Text>
            <Text style={styles.challengeTitle}>{today.title}</Text>
            <Text style={styles.cardDescription}>{today.description}</Text>
            <View style={styles.pills}><Text style={styles.pill}>{today.category}</Text><Text style={styles.pillLight}>Level {today.difficulty} · {today.minutes}</Text></View>
            <TouchableOpacity style={styles.lightButton} onPress={completeChallenge}><Text style={styles.lightButtonText}>Mark as completed</Text></TouchableOpacity>
            <TouchableOpacity style={styles.skipButton} onPress={skipChallenge}><Text style={styles.skipText}>Choose another challenge</Text></TouchableOpacity>
          </View>
          {showReflection && <View style={styles.reflectionCard}>
            <Text style={styles.sectionTitle}>What did you take away?</Text>
            <Text style={styles.bodySmall}>Your reflection is private and saved on this device.</Text>
            <TextInput multiline value={reflection} onChangeText={setReflection} placeholder="Write a few thoughts about the experience..." placeholderTextColor="#8B9187" style={styles.input}/>
            <TouchableOpacity style={styles.primaryButton} onPress={saveReflection}><Text style={styles.primaryButtonText}>Save reflection</Text></TouchableOpacity>
          </View>}
          <View style={styles.statsRow}>
            <View style={styles.statCard}><Text style={styles.statNumber}>{completedCount}</Text><Text style={styles.statLabel}>Challenges completed</Text></View>
            <View style={styles.statCard}><Text style={styles.statNumber}>{data.categories.length}/5</Text><Text style={styles.statLabel}>Areas selected</Text></View>
          </View>
          <View style={styles.quoteCard}><Text style={styles.quote}>“You don't have to be fearless to try something new.”</Text></View>
        </>}
        {tab === "Explore" && <>
          <Text style={styles.eyebrow}>FIND YOUR NEXT STEP</Text><Text style={styles.hero}>Explore growth areas.</Text>
          <Text style={styles.body}>Choose the areas you want DUFF to focus on. Your challenge list updates with your selections.</Text>
          {CATEGORIES.map(category => <TouchableOpacity key={category} style={[styles.categoryOption, data.categories.includes(category) && styles.categorySelected]} onPress={() => toggleCategory(category)}>
            <Text style={[styles.categoryText, data.categories.includes(category) && styles.categoryTextSelected]}>{category}</Text>
            <Text style={[styles.check, data.categories.includes(category) && styles.checkSelected]}>{data.categories.includes(category) ? "✓" : "+"}</Text>
          </TouchableOpacity>)}
          <Text style={styles.bodySmall}>Selected areas: {data.categories.length}</Text>
        </>}
        {tab === "Progress" && <>
          <Text style={styles.eyebrow}>LOOK HOW FAR YOU'VE COME</Text><Text style={styles.hero}>Your journey so far.</Text>
          <View style={styles.statCardWide}><Text style={styles.statNumber}>{completedCount}</Text><Text style={styles.statLabel}>Challenges completed</Text></View>
          <Text style={styles.sectionTitle}>Your growth areas</Text>
          {CATEGORIES.map(category => {
            const total = CHALLENGES.filter(c => c.category === category).length;
            const done = CHALLENGES.filter(c => c.category === category && data.done.includes(c.id)).length;
            return <View key={category} style={styles.progressItem}><View style={styles.progressHeader}><Text style={styles.categoryText}>{category}</Text><Text style={styles.bodySmall}>{done}/{total}</Text></View><View style={styles.track}><View style={[styles.fill, { width: `${total ? done / total * 100 : 0}%` }]} /></View></View>;
          })}
          <Text style={styles.bodySmall}>Progress reflects completed sample challenges. Your growth is more than a number.</Text>
        </>}
        {tab === "Profile" && <>
          <Text style={styles.eyebrow}>YOUR SPACE</Text><Text style={styles.hero}>A journey that's yours.</Text>
          <Text style={styles.sectionTitle}>Display name (optional)</Text>
          <TextInput value={data.displayName} onChangeText={displayName => setData(old => ({ ...old, displayName }))} placeholder="What should we call you?" placeholderTextColor="#8B9187" style={styles.singleInput}/>
          <View style={styles.quoteCard}><Text style={styles.quote}>Your account is optional. This starter version keeps your progress on this device.</Text></View>
          <TouchableOpacity style={styles.outlineButton} onPress={() => Alert.alert("Account sign-in", "Account creation and cloud syncing are planned for a later version. You can use DUFF without an account for now.")}><Text style={styles.outlineButtonText}>Sign in or create an account — coming later</Text></TouchableOpacity>
          <TouchableOpacity style={styles.outlineButton} onPress={() => Alert.alert("Reset progress?", "This will clear your locally saved DUFF progress.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: () => setData(DEFAULT_STATE) }])}><Text style={styles.outlineButtonText}>Reset app data</Text></TouchableOpacity>
        </>}
      </ScrollView>
      <View style={styles.tabBar}>
        {(["Home", "Explore", "Progress", "Profile"] as const).map(item => <TouchableOpacity key={item} style={styles.tab} onPress={() => { setTab(item); setShowReflection(false); }}>
          <Text style={[styles.tabLabel, tab === item && styles.tabActive]}>{item === "Home" ? "⌂" : item === "Explore" ? "◎" : item === "Progress" ? "↗" : "○"}</Text>
          <Text style={[styles.tabName, tab === item && styles.tabNameActive]}>{item}</Text>
        </TouchableOpacity>)}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
  loading: { margin: 30, fontSize: 28, fontWeight: "800", color: COLORS.forest, letterSpacing: 2 },
  onboarding: { padding: 24, paddingBottom: 40 },
  content: { padding: 22, paddingBottom: 30 },
  topBar: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { fontSize: 25, fontWeight: "900", color: COLORS.forest, letterSpacing: 2 },
  topCaption: { fontSize: 9, color: COLORS.muted, letterSpacing: 1.4, fontWeight: "700" },
  eyebrow: { fontSize: 10, letterSpacing: 1.8, color: COLORS.sage, fontWeight: "800", marginTop: 12, marginBottom: 10 },
  hero: { color: COLORS.forest, fontSize: 30, lineHeight: 36, fontWeight: "800", marginBottom: 12 },
  body: { fontSize: 15, lineHeight: 23, color: COLORS.muted, marginBottom: 20 },
  bodySmall: { fontSize: 12, lineHeight: 18, color: COLORS.muted, marginBottom: 12 },
  natureBanner: { height: 145, backgroundColor: COLORS.forest, borderRadius: 18, justifyContent: "flex-end", padding: 20, marginBottom: 28 },
  bannerText: { color: COLORS.cream, fontSize: 22, fontWeight: "800", letterSpacing: 1.4, lineHeight: 29 },
  sectionTitle: { color: COLORS.forest, fontSize: 19, fontWeight: "800", marginTop: 12, marginBottom: 8 },
  categoryOption: { backgroundColor: "#EEEBDD", borderRadius: 12, padding: 16, marginBottom: 9, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "transparent" },
  categorySelected: { backgroundColor: "#E0E5D8", borderColor: COLORS.sage },
  categoryText: { color: COLORS.forest, fontSize: 14, fontWeight: "650" },
  categoryTextSelected: { color: COLORS.forest },
  check: { color: COLORS.muted, fontSize: 20, fontWeight: "600" },
  checkSelected: { color: COLORS.sage },
  primaryButton: { backgroundColor: COLORS.forest, borderRadius: 13, padding: 17, alignItems: "center", marginTop: 12 },
  primaryButtonText: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
  footnote: { color: COLORS.muted, fontSize: 11, textAlign: "center", marginTop: 14 },
  challengeCard: { backgroundColor: COLORS.forest, borderRadius: 20, padding: 21, marginTop: 12, marginBottom: 18 },
  cardEyebrow: { color: COLORS.sand, fontSize: 10, letterSpacing: 1.5, fontWeight: "800", marginBottom: 15 },
  challengeTitle: { color: COLORS.cream, fontSize: 25, lineHeight: 31, fontWeight: "800", marginBottom: 10 },
  cardDescription: { color: "#E0E4D9", fontSize: 14, lineHeight: 21, marginBottom: 17 },
  pills: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginBottom: 18, gap: 8 },
  pill: { color: COLORS.forest, backgroundColor: COLORS.sand, overflow: "hidden", borderRadius: 20, paddingVertical: 6, paddingHorizontal: 10, fontSize: 10, fontWeight: "700" },
  pillLight: { color: COLORS.cream, fontSize: 11 },
  lightButton: { backgroundColor: COLORS.cream, borderRadius: 11, padding: 15, alignItems: "center" },
  lightButtonText: { color: COLORS.forest, fontWeight: "800", fontSize: 13 },
  skipButton: { padding: 12, alignItems: "center" },
  skipText: { color: "#D8D1B9", fontSize: 12, textDecorationLine: "underline" },
  reflectionCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 16 },
  input: { minHeight: 100, backgroundColor: COLORS.cream, borderRadius: 10, padding: 12, color: COLORS.ink, textAlignVertical: "top", marginTop: 5 },
  singleInput: { backgroundColor: COLORS.white, borderRadius: 10, padding: 14, color: COLORS.ink, marginVertical: 8 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  statCard: { flex: 1, backgroundColor: COLORS.card, borderRadius: 14, padding: 16 },
  statCardWide: { backgroundColor: COLORS.card, borderRadius: 14, padding: 20, marginVertical: 10 },
  statNumber: { color: COLORS.forest, fontSize: 30, fontWeight: "900" },
  statLabel: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  quoteCard: { backgroundColor: "#E6E5D8", borderRadius: 14, padding: 17, marginTop: 8 },
  quote: { color: COLORS.forest, fontSize: 14, lineHeight: 21, fontStyle: "italic" },
  progressItem: { marginVertical: 10 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 7 },
  track: { height: 8, backgroundColor: "#E1E0D4", borderRadius: 20, overflow: "hidden" },
  fill: { height: 8, backgroundColor: COLORS.sage, borderRadius: 20 },
  outlineButton: { borderWidth: 1, borderColor: COLORS.sage, borderRadius: 11, padding: 14, marginTop: 12, alignItems: "center" },
  outlineButtonText: { color: COLORS.forest, fontSize: 12, fontWeight: "700", textAlign: "center" },
  tabBar: { flexDirection: "row", backgroundColor: "#EEEBDD", borderTopWidth: 1, borderTopColor: "#DEDCCF", paddingTop: 9, paddingBottom: 7 },
  tab: { flex: 1, alignItems: "center", gap: 3 },
  tabLabel: { fontSize: 20, color: COLORS.muted },
  tabActive: { color: COLORS.forest, fontWeight: "900" },
  tabName: { color: COLORS.muted, fontSize: 10 },
  tabNameActive: { color: COLORS.forest, fontWeight: "800" }
});
