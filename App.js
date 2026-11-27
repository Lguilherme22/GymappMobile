import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

const STORAGE_KEY = '@pulso/treinos';
const COLORS = {
  background: '#111318',
  surface: '#1B1E25',
  surfaceRaised: '#242831',
  border: '#303540',
  text: '#F1F3F6',
  muted: '#9BA3B2',
  lime: '#5D9CEC',
  limeDark: '#172438',
  orange: '#5D9CEC',
};

const MUSCLE_GROUPS = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Cardio', 'Full body'];
const NAV_ITEMS = [
  { id: 'home', label: 'Início', icon: '⌂' },
  { id: 'new', label: 'Novo treino', icon: '+' },
  { id: 'history', label: 'Histórico', icon: '▤' },
];

function formatDate(value) {
  return new Date(value).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).replace('.', '');
}

function App() {
  const [workouts, setWorkouts] = useState([]);
  const [screen, setScreen] = useState('home');
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('45');
  const [muscleGroup, setMuscleGroup] = useState('Peito');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (active && saved) setWorkouts(JSON.parse(saved));
      })
      .catch((storageError) => {
        console.error('Não foi possível carregar os treinos salvos:', storageError);
        if (active) setError('Não foi possível carregar seus treinos.');
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(workouts)).catch((storageError) => {
      console.error('Não foi possível salvar os treinos:', storageError);
      setError('Não foi possível salvar as alterações no aparelho.');
    });
  }, [workouts, ready]);

  const weeklyCount = useMemo(() => {
    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    return workouts.filter((workout) => new Date(workout.createdAt) >= weekStart).length;
  }, [workouts]);

  const totalMinutes = useMemo(
    () => workouts.reduce((total, workout) => total + workout.duration, 0),
    [workouts],
  );

  async function saveWorkout() {
    const cleanTitle = title.trim();
    const minutes = Number(duration);
    if (!cleanTitle) {
      setError('Dê um nome para o seu treino.');
      return;
    }
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 300) {
      setError('A duração deve ser de 1 a 300 minutos.');
      return;
    }

    const workout = {
      id: `${Date.now()}`,
      title: cleanTitle,
      muscleGroup,
      duration: minutes,
      createdAt: new Date().toISOString(),
    };
    setWorkouts((current) => [workout, ...current]);
    setTitle('');
    setDuration('45');
    setError('');
    if (Platform.OS !== 'web') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setScreen('history');
  }

  function removeWorkout(id) {
    setWorkouts((current) => current.filter((workout) => workout.id !== id));
  }

  function renderWorkout({ item }) {
    return (
      <View style={styles.workoutCard}>
        <View style={styles.workoutIcon}>
          <Text style={styles.workoutIconText}>↗</Text>
        </View>
        <View style={styles.workoutInfo}>
          <Text style={styles.workoutTitle}>{item.title}</Text>
          <Text style={styles.workoutMeta}>
            {item.muscleGroup}  ·  {item.duration} min  ·  {formatDate(item.createdAt)}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remover ${item.title}`}
          onPress={() => removeWorkout(item.id)}
          style={styles.removeButton}
        >
          <Text style={styles.removeButtonText}>×</Text>
        </Pressable>
      </View>
    );
  }

  function renderHome() {
    const recent = workouts.slice(0, 3);
    return (
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>ACADEMIA</Text>
        <Text style={styles.greeting}>Meus treinos</Text>
        <Text style={styles.pageDescription}>Acompanhe seus exercícios e seu progresso.</Text>

        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Resumo</Text>
          <Text style={styles.summaryText}>
            {weeklyCount} {weeklyCount === 1 ? 'treino' : 'treinos'} nesta semana
          </Text>
          <Text style={styles.summaryText}>{totalMinutes} minutos de atividade</Text>
          <Pressable style={styles.primaryButton} onPress={() => setScreen('new')}>
            <Text style={styles.primaryButtonText}>+  Adicionar treino</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Últimos treinos</Text>
          <Pressable onPress={() => setScreen('history')}>
            <Text style={styles.seeAll}>Ver todos</Text>
          </Pressable>
        </View>
        {recent.length ? (
          recent.map((workout) => <View key={workout.id}>{renderWorkout({ item: workout })}</View>)
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum treino cadastrado.</Text>
            <Text style={styles.emptyText}>Adicione seu primeiro treino para começar.</Text>
          </View>
        )}
      </ScrollView>
    );
  }

  function renderNewWorkout() {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.pageTitle}>Novo treino</Text>
          <Text style={styles.pageDescription}>Preencha os dados do treino.</Text>

          <View style={styles.formCard}>
            <Text style={styles.fieldLabel}>NOME DO TREINO</Text>
            <TextInput
              accessibilityLabel="Nome do treino"
              onChangeText={(value) => { setTitle(value); setError(''); }}
              placeholder="Ex.: Treino A — superiores"
              placeholderTextColor={COLORS.muted}
              style={styles.textInput}
              value={title}
              maxLength={50}
              returnKeyType="done"
            />

            <Text style={[styles.fieldLabel, styles.fieldSpacing]}>GRUPO MUSCULAR</Text>
            <View style={styles.chipWrap}>
              {MUSCLE_GROUPS.map((group) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: muscleGroup === group }}
                  key={group}
                  onPress={() => setMuscleGroup(group)}
                  style={[styles.chip, muscleGroup === group && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, muscleGroup === group && styles.chipTextSelected]}>{group}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.fieldLabel, styles.fieldSpacing]}>DURAÇÃO</Text>
            <View style={styles.durationRow}>
              <TextInput
                accessibilityLabel="Duração em minutos"
                keyboardType="number-pad"
                onChangeText={(value) => { setDuration(value); setError(''); }}
                style={styles.durationInput}
                value={duration}
                maxLength={3}
              />
              <Text style={styles.durationUnit}>minutos</Text>
            </View>

            {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
            <Pressable onPress={saveWorkout} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Salvar treino</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  function renderHistory() {
    return (
      <View style={styles.flex}>
        <View style={styles.historyHeading}>
          <Text style={styles.pageTitle}>Histórico</Text>
          <Text style={styles.pageDescription}>
            {workouts.length} {workouts.length === 1 ? 'treino registrado' : 'treinos registrados'} · {totalMinutes} min no total
          </Text>
        </View>
        {workouts.length ? (
          <FlatList
            data={workouts}
            keyExtractor={(item) => item.id}
            renderItem={renderWorkout}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.historyEmpty}>
            <Text style={styles.emptyTitle}>Nenhum treino cadastrado.</Text>
            <Text style={styles.emptyText}>Os treinos salvos aparecerão nesta tela.</Text>
            <Pressable onPress={() => setScreen('new')} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Adicionar treino</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  }

  if (!ready) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
        <ActivityIndicator color={COLORS.lime} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <View style={styles.content}>
        {screen === 'home' ? renderHome() : null}
        {screen === 'new' ? renderNewWorkout() : null}
        {screen === 'history' ? renderHistory() : null}
      </View>
      <View style={styles.tabBar}>
        {NAV_ITEMS.map((item) => {
          const selected = screen === item.id;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={item.id}
              onPress={() => { setScreen(item.id); setError(''); }}
              style={styles.tab}
            >
              <Text style={[styles.tabIcon, selected && styles.tabIconSelected]}>{item.icon}</Text>
              <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{item.label}</Text>
              {selected ? <View style={styles.tabIndicator} /> : null}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  app: { flex: 1, backgroundColor: COLORS.background, maxWidth: 620, width: '100%', alignSelf: 'center' },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 },
  eyebrow: { color: COLORS.muted, fontSize: 12, fontWeight: '600' },
  greeting: { color: COLORS.text, fontSize: 28, fontWeight: '700', marginTop: 7 },
  primaryButton: { backgroundColor: COLORS.lime, borderRadius: 6, paddingVertical: 12, paddingHorizontal: 16, alignSelf: 'flex-start', marginTop: 16 },
  primaryButtonText: { color: '#111318', fontWeight: '700', fontSize: 14 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 12 },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  seeAll: { color: COLORS.lime, fontSize: 13, fontWeight: '600' },
  summaryCard: { backgroundColor: COLORS.surface, borderRadius: 8, padding: 16, borderWidth: 1, borderColor: COLORS.border, marginTop: 22 },
  summaryText: { color: COLORS.muted, fontSize: 14, marginTop: 10 },
  emptyCard: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 8, padding: 16 },
  emptyTitle: { color: COLORS.text, fontSize: 15, fontWeight: '600', marginBottom: 5 },
  emptyText: { color: COLORS.muted, fontSize: 13, lineHeight: 19 },
  pageTitle: { color: COLORS.text, fontSize: 28, fontWeight: '700', marginTop: 5 },
  pageDescription: { color: COLORS.muted, fontSize: 14, marginTop: 7, lineHeight: 20 },
  formCard: { backgroundColor: COLORS.surface, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginTop: 20 },
  fieldLabel: { color: COLORS.muted, fontSize: 12, fontWeight: '600', marginBottom: 9 },
  fieldSpacing: { marginTop: 18 },
  textInput: { backgroundColor: COLORS.background, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 12, fontSize: 14 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6 },
  chipSelected: { backgroundColor: COLORS.limeDark, borderColor: COLORS.lime },
  chipText: { color: COLORS.muted, fontSize: 12, fontWeight: '500' },
  chipTextSelected: { color: COLORS.lime },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  durationInput: { width: 86, backgroundColor: COLORS.background, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16 },
  durationUnit: { color: COLORS.muted, fontSize: 13 },
  saveButton: { backgroundColor: COLORS.lime, borderRadius: 6, alignItems: 'center', paddingVertical: 13, marginTop: 20 },
  saveButtonText: { color: '#111318', fontWeight: '700', fontSize: 14 },
  errorText: { color: '#FF9A87', fontSize: 13, marginTop: 12 },
  historyHeading: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 18 },
  listContent: { paddingHorizontal: 22, paddingBottom: 28, gap: 9 },
  workoutCard: { backgroundColor: COLORS.surface, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 13, flexDirection: 'row', alignItems: 'center', marginBottom: 9 },
  workoutIcon: { width: 34, height: 34, borderRadius: 6, backgroundColor: COLORS.limeDark, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  workoutIconText: { color: COLORS.lime, fontWeight: '600', fontSize: 16 },
  workoutInfo: { flex: 1 },
  workoutTitle: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  workoutMeta: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  removeButton: { width: 30, height: 34, alignItems: 'center', justifyContent: 'center' },
  removeButtonText: { color: COLORS.muted, fontSize: 23, fontWeight: '300' },
  historyEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 45 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.surface, paddingTop: 9, paddingBottom: Platform.OS === 'ios' ? 8 : 10 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 49, position: 'relative' },
  tabIcon: { color: COLORS.muted, fontSize: 20, lineHeight: 23, fontWeight: '600' },
  tabIconSelected: { color: COLORS.lime },
  tabLabel: { color: COLORS.muted, fontSize: 11, marginTop: 3, fontWeight: '600' },
  tabLabelSelected: { color: COLORS.lime },
  tabIndicator: { position: 'absolute', width: 16, height: 2, borderRadius: 2, backgroundColor: COLORS.lime, top: -9 },
});

export default App;
