import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StatusBar,
  Alert,
  Platform,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ==========================================
// CONFIGURAÇÕES
// ==========================================

const COLORS = {
  primary: "#159C91",
  primaryDark: "#107C75",
  light: "#DDF5F2",
  background: "#F5F8F7",
  white: "#FFFFFF",
  dark: "#172F38",
  text: "#334B52",
  gray: "#8A9B9F",
  border: "#E8EFED",
  orange: "#F3AE65",
  red: "#E77D7D",
};

const STORAGE_KEY = "@hydrate:data";

const QUICK_AMOUNTS = [150, 250, 350, 500];

const WEEK_DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const DEFAULT_DATA = {
  name: "Usuário",
  weight: "70",
  goal: 2450,
  consumed: 0,
  history: [],
  weekly: [0, 0, 0, 0, 0, 0, 0],
  reminders: false,
  reminderInterval: "2 horas",
  entries: [],
  streak: 0,
  lastDate: "",
};

// ==========================================
// UTILITÁRIOS
// ==========================================

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = () => {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// ==========================================
// COMPONENTE: CABEÇALHO
// ==========================================

function Header({ name }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.greeting}>Olá, {name} 👋</Text>
        <Text style={styles.headerSubtitle}>
          Vamos cuidar da sua hidratação?
        </Text>
      </View>

      <View style={styles.headerIcon}>
        <Ionicons name="water" size={25} color={COLORS.primary} />
      </View>
    </View>
  );
}

// ==========================================
// COMPONENTE: CARD DE PROGRESSO
// ==========================================

function ProgressCard({ consumed, goal, onAdd }) {
  const percentage = Math.min((consumed / goal) * 100, 100);

  return (
    <LinearGradient
      colors={["#159C91", "#107C75"]}
      style={styles.progressCard}
    >
      <View style={styles.progressHeader}>
        <View>
          <Text style={styles.whiteSubtitle}>SEU PROGRESSO DE HOJE</Text>
          <Text style={styles.progressTitle}>Hidratação diária</Text>
        </View>

        <Ionicons name="water-outline" size={29} color="#FFFFFF" />
      </View>

      <View style={styles.progressContent}>
        <View style={styles.circleContainer}>
          <View style={styles.circleOuter}>
            <View style={styles.circleInner}>
              <Ionicons name="water" size={25} color="#159C91" />

              <Text style={styles.percentage}>
                {Math.round(percentage)}%
              </Text>

              <Text style={styles.circleLabel}>da meta</Text>
            </View>
          </View>
        </View>

        <View style={styles.progressInfo}>
          <Text style={styles.consumedNumber}>
            {consumed.toLocaleString("pt-BR")}
            <Text style={styles.ml}> ml</Text>
          </Text>

          <Text style={styles.goalText}>
            de {goal.toLocaleString("pt-BR")} ml
          </Text>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${percentage}%` },
              ]}
            />
          </View>

          <Text style={styles.remainingText}>
            {consumed >= goal
              ? "Parabéns! Você atingiu sua meta 🎉"
              : `Faltam ${(goal - consumed).toLocaleString("pt-BR")} ml`}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.mainAddButton} onPress={onAdd}>
        <Ionicons name="add-circle" size={21} color={COLORS.primaryDark} />
        <Text style={styles.mainAddText}>Adicionar água</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

// ==========================================
// COMPONENTE: ATALHOS
// ==========================================

function QuickAdd({ onAdd }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Adicionar consumo</Text>
      <Text style={styles.sectionSubtitle}>
        Escolha a quantidade que você bebeu.
      </Text>

      <View style={styles.quickContainer}>
        {QUICK_AMOUNTS.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={styles.quickButton}
            onPress={() => onAdd(amount)}
          >
            <Ionicons name="water" size={21} color={COLORS.primary} />
            <Text style={styles.quickAmount}>{amount} ml</Text>
            <Text style={styles.quickLabel}>Adicionar</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ==========================================
// COMPONENTE: HISTÓRICO
// ==========================================

function History({ entries }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Consumo de hoje</Text>
        <View style={styles.historyBadge}>
          <Text style={styles.historyBadgeText}>
            {entries.length} registros
          </Text>
        </View>
      </View>

      {entries.length === 0 ? (
        <View style={styles.emptyHistory}>
          <Ionicons
            name="water-outline"
            size={35}
            color={COLORS.gray}
          />
          <Text style={styles.emptyTitle}>Nenhum registro ainda</Text>
          <Text style={styles.emptyText}>
            Registre seu primeiro copo de água!
          </Text>
        </View>
      ) : (
        entries
          .slice()
          .reverse()
          .map((entry) => (
            <View key={entry.id} style={styles.historyItem}>
              <View style={styles.historyIcon}>
                <Ionicons
                  name="water"
                  size={20}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.historyDetails}>
                <Text style={styles.historyName}>Água</Text>
                <Text style={styles.historyTime}>{entry.time}</Text>
              </View>

              <Text style={styles.historyAmount}>
                +{entry.amount} ml
              </Text>
            </View>
          ))
      )}
    </View>
  );
}

// ==========================================
// COMPONENTE: META
// ==========================================

function GoalCard({ weight, goal }) {
  return (
    <View style={styles.goalCard}>
      <View style={styles.goalIcon}>
        <Ionicons name="fitness-outline" size={23} color={COLORS.primary} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.goalCardTitle}>Sua meta diária</Text>
        <Text style={styles.goalCardSubtitle}>
          Baseada no seu peso de {weight} kg
        </Text>
      </View>

      <Text style={styles.goalValue}>
        {goal.toLocaleString("pt-BR")} ml
      </Text>
    </View>
  );
}

// ==========================================
// COMPONENTE: ESTATÍSTICAS SEMANAIS
// ==========================================

function WeeklyChart({ weekly, goal }) {
  const maxValue = Math.max(goal, ...weekly, 1);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Sua semana</Text>
      <Text style={styles.sectionSubtitle}>
        Acompanhe sua evolução diária.
      </Text>

      <View style={styles.chartCard}>
        <View style={styles.chart}>
          {weekly.map((value, index) => {
            const height = Math.max((value / maxValue) * 115, 5);

            return (
              <View key={index} style={styles.chartColumn}>
                <Text style={styles.chartValue}>
                  {value > 0 ? `${(value / 1000).toFixed(1)}` : ""}
                </Text>

                <View style={styles.chartBarContainer}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height,
                        backgroundColor:
                          value >= goal ? COLORS.primary : "#BDE9E4",
                      },
                    ]}
                  />
                </View>

                <Text style={styles.chartDay}>
                  {WEEK_DAYS[index]}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.chartLegend}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>Consumo em litros</Text>
        </View>
      </View>
    </View>
  );
}

// ==========================================
// COMPONENTE: MODAL DE ADIÇÃO
// ==========================================

function AddModal({ visible, onClose, onConfirm }) {
  const [amount, setAmount] = useState("250");

  useEffect(() => {
    if (visible) setAmount("250");
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />

          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Ionicons name="close" size={23} color={COLORS.dark} />
          </TouchableOpacity>

          <View style={styles.modalWaterIcon}>
            <Ionicons name="water" size={33} color={COLORS.primary} />
          </View>

          <Text style={styles.modalTitle}>Adicionar água</Text>
          <Text style={styles.modalSubtitle}>
            Quanto de água você bebeu?
          </Text>

          <View style={styles.amountInputContainer}>
            <TextInput
              style={styles.amountInput}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholder="250"
              maxLength={5}
            />
            <Text style={styles.amountUnit}>ml</Text>
          </View>

          <View style={styles.quickModalAmounts}>
            {QUICK_AMOUNTS.map((value) => (
              <TouchableOpacity
                key={value}
                onPress={() => setAmount(String(value))}
                style={[
                  styles.modalAmountButton,
                  amount === String(value) &&
                  styles.modalAmountSelected,
                ]}
              >
                <Text
                  style={[
                    styles.modalAmountText,
                    amount === String(value) &&
                    styles.modalAmountTextSelected,
                  ]}
                >
                  {value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => {
              const value = Number(amount);

              if (!Number.isFinite(value) || value <= 0 || value > 5000) {
                Alert.alert(
                  "Quantidade inválida",
                  "Digite uma quantidade entre 1 e 5000 ml."
                );
                return;
              }

              onConfirm(value);
              onClose();
            }}
          >
            <Text style={styles.confirmButtonText}>Confirmar consumo</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ==========================================
// COMPONENTE: PERFIL
// ==========================================

function ProfileScreen({ data, onSave, onBack }) {
  const [name, setName] = useState(data.name);
  const [weight, setWeight] = useState(data.weight);
  const [reminders, setReminders] = useState(data.reminders);
  const [interval, setInterval] = useState(data.reminderInterval);

  const save = () => {
    const parsedWeight = Number(weight.replace(",", "."));

    if (!name.trim()) {
      Alert.alert("Atenção", "Digite seu nome.");
      return;
    }

    if (
      !Number.isFinite(parsedWeight) ||
      parsedWeight < 1 ||
      parsedWeight > 300
    ) {
      Alert.alert("Atenção", "Informe um peso válido.");
      return;
    }

    const newGoal = Math.round(parsedWeight * 35);

    onSave({
      ...data,
      name: name.trim(),
      weight: String(parsedWeight),
      goal: newGoal,
      reminders,
      reminderInterval: interval,
    });

    Alert.alert("Sucesso", "Seu perfil foi atualizado!");
    onBack();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.profileHeader}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={25} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.profileHeaderTitle}>Meu perfil</Text>
        <View style={{ width: 25 }} />
      </View>

      <ScrollView contentContainerStyle={styles.profileContent}>
        <View style={styles.profileAvatar}>
          <Ionicons name="person" size={42} color={COLORS.primary} />
        </View>

        <Text style={styles.profileTitle}>Seus dados pessoais</Text>
        <Text style={styles.profileSubtitle}>
          Personalize sua experiência no Hydrate.
        </Text>

        <Text style={styles.inputLabel}>Nome</Text>
        <TextInput
          style={styles.profileInput}
          value={name}
          onChangeText={setName}
          placeholder="Seu nome"
        />

        <Text style={styles.inputLabel}>Peso atual (kg)</Text>
        <TextInput
          style={styles.profileInput}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="Ex: 70"
        />

        <View style={styles.calculatedGoal}>
          <Ionicons name="water" size={22} color={COLORS.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.calculatedGoalTitle}>
              Meta diária estimada
            </Text>
            <Text style={styles.calculatedGoalValue}>
              {Math.round(
                (Number(weight.replace(",", ".")) || 0) * 35
              ).toLocaleString("pt-BR")} ml
            </Text>
          </View>
        </View>

        <View style={styles.preferenceRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.preferenceTitle}>Lembretes</Text>
            <Text style={styles.preferenceSubtitle}>
              Ativar lembretes de hidratação
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setReminders(!reminders)}
            style={[
              styles.toggle,
              reminders && styles.toggleActive,
            ]}
          >
            <View
              style={[
                styles.toggleCircle,
                reminders && styles.toggleCircleActive,
              ]}
            />
          </TouchableOpacity>
        </View>

        {reminders && (
          <View style={styles.intervalContainer}>
            <Text style={styles.inputLabel}>Intervalo desejado</Text>
            {["1 hora", "2 horas", "3 horas", "4 horas"].map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.intervalOption}
                onPress={() => setInterval(item)}
              >
                <Text style={styles.intervalText}>{item}</Text>
                <Ionicons
                  name={
                    interval === item
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  color={COLORS.primary}
                  size={21}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.confirmButton} onPress={save}>
          <Text style={styles.confirmButtonText}>Salvar alterações</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          A meta é uma estimativa inicial, não uma prescrição médica.
          Suas necessidades podem variar.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ==========================================
// APLICATIVO PRINCIPAL
// ==========================================

export default function App() {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("home");
  const [showAdd, setShowAdd] = useState(false);

  // CARREGAR DADOS SALVOS

  useEffect(() => {
    async function loadData() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);

          if (parsed.lastDate !== today()) {
            const previousEntries = parsed.entries || [];
            const previousConsumed = parsed.consumed || 0;

            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            const yesterdayKey =
              `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;

            const streak =
              previousEntries.length >= 0 &&
                previousConsumed >= (parsed.goal || DEFAULT_DATA.goal)
                ? (parsed.lastDate === yesterdayKey
                  ? (parsed.streak || 0) + 1
                  : 1)
                : 0;

            const history = [
              ...(parsed.history || []),
              {
                date: parsed.lastDate,
                consumed: previousConsumed,
              },
            ].slice(-30);

            setData({
              ...DEFAULT_DATA,
              ...parsed,
              consumed: 0,
              entries: [],
              history,
              streak,
              weekly: [...(parsed.weekly || DEFAULT_DATA.weekly).slice(1), 0],
              lastDate: today(),
            });
          } else {
            setData({ ...DEFAULT_DATA, ...parsed });
          }
        }
      } catch (error) {
        console.log("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // SALVAR DADOS AUTOMATICAMENTE

  useEffect(() => {
    if (!loading) {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      ).catch((error) => console.log("Erro ao salvar:", error));
    }
  }, [data, loading]);

  // ADICIONAR CONSUMO

  const addWater = (amount) => {
    const now = new Date();

    setData((previous) => {
      const newConsumed = previous.consumed + amount;

      return {
        ...previous,
        consumed: newConsumed,
        lastDate: today(),
        entries: [
          ...previous.entries,
          {
            id: `${Date.now()}-${Math.random()}`,
            amount,
            time: formatTime(now),
          },
        ],
        weekly: previous.weekly.map((value, index) =>
          index === now.getDay() ? newConsumed : value
        ),
      };
    });
  };

  // DADOS DA SEMANA

  const weeklyData = useMemo(() => {
    const result = [...data.weekly];
    const day = new Date().getDay();
    result[day] = data.consumed;
    return result;
  }, [data.weekly, data.consumed]);

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <Ionicons name="water" size={50} color={COLORS.primary} />
        <Text style={styles.loadingText}>Hydrate</Text>
        <Text style={styles.loadingSubtitle}>Preparando seu dia...</Text>
      </View>
    );
  }

  // TELA DE PERFIL

  if (activeTab === "profile") {
    return (
      <ProfileScreen
        data={data}
        onSave={setData}
        onBack={() => setActiveTab("home")}
      />
    );
  }

  // TELA DE ESTATÍSTICAS

  if (activeTab === "stats") {
    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

        <View style={styles.statsHeader}>
          <Text style={styles.screenTitle}>Estatísticas</Text>
          <Text style={styles.headerSubtitle}>
            {formatDate()}
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.statsSummary}>
            <Text style={styles.statsSummaryLabel}>Total de hoje</Text>
            <Text style={styles.statsSummaryNumber}>
              {data.consumed.toLocaleString("pt-BR")} ml
            </Text>
            <Text style={styles.statsSummaryDescription}>
              de {data.goal.toLocaleString("pt-BR")} ml
            </Text>
          </View>

          <WeeklyChart weekly={weeklyData} goal={data.goal} />

          <View style={styles.streakCard}>
            <Ionicons name="flame" size={35} color={COLORS.orange} />
            <View style={{ flex: 1 }}>
              <Text style={styles.streakNumber}>{data.streak} dias</Text>
              <Text style={styles.streakDescription}>
                Sequência de metas alcançadas
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Histórico recente</Text>

            {data.history.length === 0 ? (
              <Text style={styles.emptyText}>
                Seu histórico aparecerá aqui após os próximos dias.
              </Text>
            ) : (
              data.history.slice().reverse().map((item, index) => (
                <View key={`${item.date}-${index}`} style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyName}>{item.date}</Text>
                    <Text style={styles.historyTime}>Consumo registrado</Text>
                  </View>
                  <Text style={styles.historyAmount}>
                    {item.consumed} ml
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>

        <BottomNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
      </SafeAreaView>
    );
  }

  // TELA PRINCIPAL

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.homeContent}
      >
        <Header name={data.name} />

        <View style={styles.dateContainer}>
          <Ionicons name="calendar-outline" size={15} color={COLORS.gray} />
          <Text style={styles.dateText}>{formatDate()}</Text>
        </View>

        <ProgressCard
          consumed={data.consumed}
          goal={data.goal}
          onAdd={() => setShowAdd(true)}
        />

        <GoalCard weight={data.weight} goal={data.goal} />

        <QuickAdd onAdd={addWater} />

        <History entries={data.entries} />

        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={23} color={COLORS.orange} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>Dica do dia</Text>
            <Text style={styles.tipText}>
              Mantenha uma garrafa de água por perto. Pequenos hábitos
              fazem uma grande diferença!
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            HYDRATE · SEU BEM-ESTAR EM CADA GOTA
          </Text>
        </View>
      </ScrollView>

      <BottomNavigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <AddModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onConfirm={addWater}
      />
    </SafeAreaView>
  );
}

// ==========================================
// NAVEGAÇÃO INFERIOR
// ==========================================

function BottomNavigation({ activeTab, setActiveTab }) {
  const tabs = [
    { id: "home", label: "Início", icon: "home-outline", activeIcon: "home" },
    { id: "stats", label: "Estatísticas", icon: "bar-chart-outline", activeIcon: "bar-chart" },
    { id: "profile", label: "Perfil", icon: "person-outline", activeIcon: "person" },
  ];

  return (
    <View style={styles.bottomNavigation}>
      {tabs.map((tab) => {
        const active = activeTab === tab.id;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabButton}
            onPress={() => setActiveTab(tab.id)}
          >
            <Ionicons
              name={active ? tab.activeIcon : tab.icon}
              size={23}
              color={active ? COLORS.primary : COLORS.gray}
            />
            <Text
              style={[
                styles.tabLabel,
                active && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ==========================================
// ESTILIZAÇÃO
// ==========================================

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  homeContent: {
    paddingHorizontal: 22,
    paddingTop: Platform.OS === "android" ? 18 : 12,
    paddingBottom: 25,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },

  greeting: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.dark,
  },

  headerSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 5,
  },

  headerIcon: {
    width: 47,
    height: 47,
    backgroundColor: COLORS.light,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },

  dateText: {
    fontSize: 12,
    color: COLORS.gray,
    textTransform: "capitalize",
  },

  progressCard: {
    borderRadius: 25,
    padding: 21,
    marginBottom: 17,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  whiteSubtitle: {
    color: "#D4F3EF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  progressTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "700",
    marginTop: 5,
  },

  progressContent: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
    gap: 19,
  },

  circleContainer: {
    alignItems: "center",
    justifyContent: "center",
  },

  circleOuter: {
    width: 119,
    height: 119,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },

  circleInner: {
    width: 103,
    height: 103,
    borderRadius: 52,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  percentage: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.dark,
    marginTop: 2,
  },

  circleLabel: {
    fontSize: 10,
    color: COLORS.gray,
  },

  progressInfo: {
    flex: 1,
  },

  consumedNumber: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "800",
  },

  ml: {
    fontSize: 15,
    fontWeight: "500",
  },

  goalText: {
    color: "#D4F3EF",
    fontSize: 12,
    marginTop: 4,
  },

  progressTrack: {
    height: 7,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 10,
    marginTop: 15,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 10,
  },

  remainingText: {
    color: COLORS.white,
    fontSize: 11,
    marginTop: 9,
    lineHeight: 16,
  },

  mainAddButton: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    paddingVertical: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  mainAddText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: "800",
  },

  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    marginBottom: 26,
    gap: 12,
  },

  goalIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.light,
    alignItems: "center",
    justifyContent: "center",
  },

  goalCardTitle: {
    color: COLORS.dark,
    fontSize: 13,
    fontWeight: "700",
  },

  goalCardSubtitle: {
    color: COLORS.gray,
    fontSize: 10,
    marginTop: 4,
  },

  goalValue: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.primary,
  },

  section: {
    marginBottom: 25,
  },

  sectionTitle: {
    fontSize: 17,
    color: COLORS.dark,
    fontWeight: "800",
  },

  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 5,
    marginBottom: 15,
  },

  quickContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  quickButton: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    width: "48%",
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  quickAmount: {
    fontSize: 16,
    color: COLORS.dark,
    fontWeight: "800",
    marginTop: 8,
  },

  quickLabel: {
    fontSize: 10,
    color: COLORS.gray,
    marginTop: 4,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  historyBadge: {
    backgroundColor: COLORS.light,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  historyBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: "700",
  },

  emptyHistory: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 17,
    alignItems: "center",
  },

  emptyTitle: {
    color: COLORS.dark,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 10,
  },

  emptyText: {
    color: COLORS.gray,
    fontSize: 11,
    marginTop: 5,
    textAlign: "center",
  },

  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 13,
    marginBottom: 9,
  },

  historyIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: COLORS.light,
    alignItems: "center",
    justifyContent: "center",
  },

  historyDetails: {
    flex: 1,
    marginLeft: 12,
  },

  historyName: {
    color: COLORS.dark,
    fontSize: 13,
    fontWeight: "700",
  },

  historyTime: {
    color: COLORS.gray,
    fontSize: 10,
    marginTop: 4,
  },

  historyAmount: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 13,
  },

  tipCard: {
    backgroundColor: "#FFF8ED",
    borderRadius: 17,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    marginBottom: 15,
  },

  tipTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.dark,
    marginBottom: 5,
  },

  tipText: {
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 17,
  },

  footer: {
    alignItems: "center",
    paddingVertical: 15,
  },

  footerText: {
    fontSize: 9,
    color: COLORS.gray,
    letterSpacing: 1,
    fontWeight: "700",
  },

  bottomNavigation: {
    height: 69,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: Platform.OS === "ios" ? 5 : 0,
  },

  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  tabLabel: {
    fontSize: 10,
    color: COLORS.gray,
  },

  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: "800",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,35,40,0.45)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 25,
    paddingTop: 12,
    paddingBottom: 35,
    alignItems: "center",
  },

  modalHandle: {
    width: 43,
    height: 4,
    borderRadius: 5,
    backgroundColor: COLORS.border,
    marginBottom: 17,
  },

  closeButton: {
    position: "absolute",
    right: 23,
    top: 20,
  },

  modalWaterIcon: {
    width: 65,
    height: 65,
    backgroundColor: COLORS.light,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.dark,
    marginTop: 16,
  },

  modalSubtitle: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 6,
  },

  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },

  amountInput: {
    fontSize: 42,
    fontWeight: "800",
    color: COLORS.dark,
    minWidth: 130,
    textAlign: "center",
  },

  amountUnit: {
    fontSize: 17,
    color: COLORS.gray,
    marginLeft: 5,
  },

  quickModalAmounts: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 25,
  },

  modalAmountButton: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    backgroundColor: COLORS.background,
    borderRadius: 12,
  },

  modalAmountSelected: {
    backgroundColor: COLORS.light,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },

  modalAmountText: {
    color: COLORS.gray,
    fontWeight: "700",
    fontSize: 12,
  },

  modalAmountTextSelected: {
    color: COLORS.primaryDark,
  },

  confirmButton: {
    backgroundColor: COLORS.primary,
    width: "100%",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },

  confirmButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },

  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 12,
  },

  loadingSubtitle: {
    color: COLORS.gray,
    fontSize: 12,
    marginTop: 5,
  },

  statsHeader: {
    padding: 22,
  },

  screenTitle: {
    fontSize: 25,
    color: COLORS.dark,
    fontWeight: "800",
  },

  statsSummary: {
    marginHorizontal: 22,
    backgroundColor: COLORS.primary,
    borderRadius: 21,
    padding: 22,
  },

  statsSummaryLabel: {
    color: "#DDF5F2",
    fontSize: 12,
  },

  statsSummaryNumber: {
    color: COLORS.white,
    fontSize: 31,
    fontWeight: "800",
    marginTop: 8,
  },

  statsSummaryDescription: {
    color: "#DDF5F2",
    fontSize: 12,
    marginTop: 4,
  },

  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
  },

  chart: {
    height: 170,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  chartColumn: {
    alignItems: "center",
    flex: 1,
  },

  chartValue: {
    fontSize: 9,
    color: COLORS.gray,
    height: 17,
  },

  chartBarContainer: {
    height: 120,
    justifyContent: "flex-end",
  },

  chartBar: {
    width: 20,
    borderRadius: 8,
    minHeight: 5,
  },

  chartDay: {
    fontSize: 10,
    color: COLORS.gray,
    marginTop: 9,
  },

  chartLegend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 15,
  },

  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },

  legendText: {
    color: COLORS.gray,
    fontSize: 10,
  },

  streakCard: {
    marginHorizontal: 22,
    marginTop: 20,
    marginBottom: 25,
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  streakNumber: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.dark,
  },

  streakDescription: {
    color: COLORS.gray,
    fontSize: 11,
    marginTop: 4,
  },

  profileHeader: {
    padding: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  profileHeaderTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.dark,
  },

  profileContent: {
    paddingHorizontal: 23,
    paddingBottom: 35,
  },

  profileAvatar: {
    width: 85,
    height: 85,
    borderRadius: 30,
    backgroundColor: COLORS.light,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 10,
  },

  profileTitle: {
    fontSize: 20,
    color: COLORS.dark,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 17,
  },

  profileSubtitle: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: "center",
    marginTop: 5,
    marginBottom: 28,
  },

  inputLabel: {
    fontSize: 12,
    color: COLORS.dark,
    fontWeight: "700",
    marginBottom: 9,
    marginTop: 15,
  },

  profileInput: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 14,
    color: COLORS.dark,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  calculatedGoal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.light,
    padding: 16,
    borderRadius: 15,
    marginTop: 22,
  },

  calculatedGoalTitle: {
    fontSize: 11,
    color: COLORS.text,
  },

  calculatedGoalValue: {
    fontSize: 18,
    color: COLORS.primaryDark,
    fontWeight: "800",
    marginTop: 3,
  },

  preferenceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 28,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  preferenceTitle: {
    color: COLORS.dark,
    fontSize: 14,
    fontWeight: "700",
  },

  preferenceSubtitle: {
    color: COLORS.gray,
    fontSize: 11,
    marginTop: 5,
  },

  toggle: {
    width: 47,
    height: 27,
    borderRadius: 20,
    backgroundColor: "#D5DEDC",
    justifyContent: "center",
    padding: 3,
  },

  toggleActive: {
    backgroundColor: COLORS.primary,
  },

  toggleCircle: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: COLORS.white,
  },

  toggleCircleActive: {
    alignSelf: "flex-end",
  },

  intervalContainer: {
    marginTop: 10,
  },

  intervalOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },

  intervalText: {
    color: COLORS.dark,
    fontSize: 13,
  },

  disclaimer: {
    fontSize: 10,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 20,
  },
});
