import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Animated,
  RefreshControl,
  Dimensions,
  TextInput,
  Modal,
  ScrollView
} from "react-native";
import { ref, onValue, update } from "firebase/database";
import { db, auth } from "../../firebase";
import { signOut } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { 
  Ionicons, 
  MaterialIcons, 
  FontAwesome5, 
  Feather,
  MaterialCommunityIcons,
  Octicons
} from "@expo/vector-icons";

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const uid = auth.currentUser.uid;
  const [tasks, setTasks] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filter, setFilter] = useState("all");
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [greeting, setGreeting] = useState("");
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (auth.currentUser?.displayName) {
      setUserName(auth.currentUser.displayName);
    }
    loadTasks();
    setGreeting(getGreeting());
   
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
    setTimeout(() => setSnackbarVisible(false), 3000);
  };

  const handleTaskUpdate = () => {
    setRefreshing(true);
    loadTasks();
  };

  const loadTasks = () => {
    const tasksRef = ref(db, `users/${uid}/tasks`);
    const unsub = onValue(tasksRef, snapshot => {
      const val = snapshot.val() || {};
      setTasks(val);
      setLoading(false);
      setRefreshing(false);
      AsyncStorage.setItem(`@tasks_${uid}`, JSON.stringify(val)).catch(() => {});
    }, (error) => {
      AsyncStorage.getItem(`@tasks_${uid}`).then(v => {
        if (v) setTasks(JSON.parse(v));
        setLoading(false);
        setRefreshing(false);
      });
    });

    return () => unsub();
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
  };

  const handleTaskPress = (item) => {
    navigation.navigate("TaskDetails", { 
      taskId: item.id, 
      task: item,
      onTaskUpdate: handleTaskUpdate,
      showSnackbar: showSnackbar
    });
  };

  const handleAddTask = () => {
    navigation.navigate("AddTask", {
      onTaskUpdate: handleTaskUpdate,
      showSnackbar: showSnackbar
    });
  };

  const toggleTaskCompletion = async (taskId, completed) => {
    try {
      await update(ref(db, `users/${uid}/tasks/${taskId}`), {
        completed: !completed,
        updatedAt: Date.now()
      });
      showSnackbar(completed ? "Task marked incomplete" : "Task completed! ");
    } catch (error) {
      Alert.alert("Error", "Failed to update task");
    }
  };

  const onLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Sign Out", 
        style: "destructive", 
        onPress: async () => {
          try {
            await signOut(auth);
          } catch (error) {
            console.error("Sign out error:", error);
            Alert.alert("Error", "Failed to sign out. Please try again.");
          }
        }
      }
    ]);
  };

  const openChat = () => {
    navigation.navigate("Chat");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const getFilteredTasks = () => {
    let filtered = Object.keys(tasks).map(k => ({ id: k, ...tasks[k] }));
    
    if (filter === "completed") {
      filtered = filtered.filter(task => task.completed);
    } else if (filter === "pending") {
      filtered = filtered.filter(task => !task.completed);
    } else if (filter === "high") {
      filtered = filtered.filter(task => task.priority === "high");
    }
    
    if (searchQuery) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    return filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  };

  const taskCount = Object.keys(tasks).length;
  const completedCount = Object.values(tasks).filter(task => task.completed).length;
  const pendingCount = taskCount - completedCount;
  const highPriorityCount = Object.values(tasks).filter(task => task.priority === "high" && !task.completed).length;

  const filteredTasks = getFilteredTasks();

  const QuickActionButton = ({ icon, label, color, onPress, iconType = "ionicons" }) => (
    <TouchableOpacity 
      style={styles.quickActionButton} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: color }]}>
        {iconType === "material" ? (
          <MaterialIcons name={icon} size={22} color="#FFFFFF" />
        ) : iconType === "fontawesome" ? (
          <FontAwesome5 name={icon} size={18} color="#FFFFFF" />
        ) : iconType === "ionicons" ? (
          <Ionicons name={icon} size={22} color="#FFFFFF" />
        ) : iconType === "materialcommunity" ? (
          <MaterialCommunityIcons name={icon} size={22} color="#FFFFFF" />
        ) : null}
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  const TaskCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.taskCard}
      onPress={() => handleTaskPress(item)}
      activeOpacity={0.9}
    >
      <View style={styles.taskCardContent}>
        <View style={styles.taskHeaderRow}>
          <TouchableOpacity 
            style={[
              styles.checkbox,
              item.completed && styles.checkboxCompleted
            ]}
            onPress={() => toggleTaskCompletion(item.id, item.completed)}
          >
            {item.completed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
          </TouchableOpacity>
          
          <View style={styles.taskMainContent}>
            <Text 
              style={[
                styles.taskTitle,
                item.completed && styles.taskTitleCompleted
              ]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            {item.description && (
              <Text style={styles.taskDescription} numberOfLines={2}>
                {item.description}
              </Text>
            )}
          </View>
          
          {item.priority && item.priority !== "low" && (
            <View style={[
              styles.priorityBadge,
              { backgroundColor: 
                item.priority === "high" ? "#EB8760" : 
                item.priority === "medium" ? "#F5A623" : "#4CAF50"
              }
            ]}>
              <Octicons 
                name={item.priority === "high" ? "alert" : "issue-opened"} 
                size={12} 
                color="#FFFFFF" 
              />
            </View>
          )}
        </View>

        <View style={styles.taskFooter}>
          {item.dueDate && (
            <View style={styles.dueDateContainer}>
              <Feather name="calendar" size={12} color="#754843" />
              <Text style={styles.dueDateText}>
                {new Date(item.dueDate).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </Text>
            </View>
          )}
          
          <View style={[
            styles.statusChip,
            item.completed ? styles.statusCompleted : styles.statusPending
          ]}>
            <View style={[
              styles.statusDot,
              { backgroundColor: item.completed ? "#4CAF50" : "#EB8760" }
            ]} />
            <Text style={styles.statusText}>
              {item.completed ? "Done" : "Pending"}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF4D5" />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#EB8760"]}
            tintColor="#EB8760"
            progressBackgroundColor="#FEF4EC"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.userGreeting}>
            <Text style={styles.greetingText}>{greeting}</Text>
            <Text style={styles.userName}>
              {userName ? `${userName}` : 'Welcome back'}
            </Text>
          </View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={openChat}
            >
              <MaterialCommunityIcons name="robot-happy-outline" size={24} color="#754843" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => navigation.navigate("Profile")}
            >
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={16} color="#754843" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: 'rgba(235, 135, 96, 0.1)' }]}>
              <MaterialCommunityIcons name="format-list-checkbox" size={24} color="#EB8760" />
            </View>
            <Text style={styles.statNumber}>{taskCount}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: 'rgba(117, 72, 67, 0.1)' }]}>
              <Ionicons name="checkmark-done" size={24} color="#754843" />
            </View>
            <Text style={styles.statNumber}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: 'rgba(234, 187, 130, 0.3)' }]}>
              <Ionicons name="time-outline" size={24} color="#754843" />
            </View>
            <Text style={styles.statNumber}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* Search Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#754843" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search tasks..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#b89a96ff"
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={20} color="#B8A9A7" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => setFilterModalVisible(true)}>
                <Feather name="filter" size={20} color="#754843" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <QuickActionButton
              icon="add"
              label="Add Task"
              color="#EB8760"
              onPress={handleAddTask}
            />
            <QuickActionButton
              icon="robot-happy"
              label="AI Chat"
              color="#754843"
              onPress={openChat}
              iconType="materialcommunity"
            />
            <QuickActionButton
              icon="location"
              label="Study Spots"
              color="#D4A484"
              onPress={() => navigation.navigate("StudySpots")}
            />
            <QuickActionButton
              icon="book"
              label="Dictionary"
              color="#B8A9A7"
              onPress={() => navigation.navigate("Dictionary")}
            />
          </View>
        </View>

        {/* Tasks Section */}
        <View style={styles.tasksSection}>
          <View style={styles.tasksHeader}>
            <Text style={styles.sectionTitle}>
              {filter === "all" ? "Your Tasks" : 
               filter === "completed" ? "Completed" :
               filter === "pending" ? "Pending" : "High Priority"}
            </Text>
            <TouchableOpacity 
              style={styles.filterChip}
              onPress={() => setFilterModalVisible(true)}
            >
              <Feather name="filter" size={14} color="#EB8760" />
              <Text style={styles.filterChipText}>
                {filter === "all" ? "All" : 
                 filter === "completed" ? "Completed" :
                 filter === "pending" ? "Pending" : "High Priority"}
              </Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <MaterialCommunityIcons name="progress-clock" size={48} color="#EB8760" />
              <Text style={styles.loadingText}>Loading your tasks...</Text>
            </View>
          ) : filteredTasks.length > 0 ? (
            <View style={styles.tasksList}>
              {filteredTasks.map((item) => (
                <TaskCard key={item.id} item={item} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons 
                name={searchQuery || filter !== "all" ? "magnify" : "check-circle-outline"} 
                size={72} 
                color="#D4A484" 
              />
              <Text style={styles.emptyTitle}>
                {searchQuery ? "No tasks found" : 
                 filter !== "all" ? `No ${filter} tasks` : "No tasks yet"}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? "Try adjusting your search terms" : 
                 filter !== "all" ? `You don't have any ${filter} tasks` : "Add your first task to get started!"}
              </Text>
              {(searchQuery || filter !== "all") && (
                <TouchableOpacity 
                  style={styles.clearButton}
                  onPress={() => {
                    setSearchQuery("");
                    setFilter("all");
                  }}
                >
                  <Text style={styles.clearButtonText}>Clear Filters</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setFilterModalVisible(false)}
        >
          <View style={styles.filterModal}>
            <Text style={styles.filterTitle}>Filter Tasks</Text>
            {["all", "pending", "completed", "high"].map((filterOption) => (
              <TouchableOpacity
                key={filterOption}
                style={[
                  styles.filterOption,
                  filter === filterOption && styles.filterOptionActive
                ]}
                onPress={() => {
                  setFilter(filterOption);
                  setFilterModalVisible(false);
                }}
              >
                <View style={[
                  styles.filterRadio,
                  filter === filterOption && styles.filterRadioActive
                ]}>
                  {filter === filterOption && (
                    <View style={styles.filterRadioInner} />
                  )}
                </View>
                <Text style={[
                  styles.filterOptionText,
                  filter === filterOption && styles.filterOptionTextActive
                ]}>
                  {filterOption === "all" ? "All Tasks" :
                   filterOption === "pending" ? "Pending Tasks" :
                   filterOption === "completed" ? "Completed Tasks" : "High Priority"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Snackbar */}
      {snackbarVisible && (
        <Animated.View style={styles.snackbar}>
          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
          <Text style={styles.snackbarText}>{snackbarMessage}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF4D5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#FFF4D5',
  },
  userGreeting: {
    flex: 1,
  },
  greetingText: {
    fontSize: 14,
    color: '#754843',
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#754843',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f8e2c3ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f8e2c3ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#754843',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  searchSection: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8e2c3ff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#754843',
    fontWeight: '500',
  },
  quickActionsSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    alignItems: 'center',
    width: '23%',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionLabel: {
    fontSize: 12,
    color: '#754843',
    fontWeight: '600',
    textAlign: 'center',
  },
  tasksSection: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  tasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8e2c3ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  filterChipText: {
    fontSize: 12,
    color: '#EB8760',
    fontWeight: '600',
  },
  tasksList: {},
  taskCard: {
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  taskCardContent: {
    padding: 20,
  },
  taskHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#754843',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxCompleted: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  taskMainContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#754843',
    lineHeight: 22,
    marginBottom: 4,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#B8A9A7',
  },
  taskDescription: {
    fontSize: 14,
    color: '#b89a96ff',
    lineHeight: 20,
  },
  priorityBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dueDateText: {
    fontSize: 12,
    color: '#754843',
    fontWeight: '500',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F2E7D9',
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#754843',
    letterSpacing: 0.5,
  },
  statusPending: {
    backgroundColor: 'rgba(235, 135, 96, 0.1)',
  },
  statusCompleted: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#B8A9A7',
    fontWeight: '500',
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#754843',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#B8A9A7',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  clearButton: {
    backgroundColor: '#EB8760',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(117, 72, 67, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  filterModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 20,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 4,
  },
  filterOptionActive: {
    backgroundColor: 'rgba(242, 231, 217, 0.3)',
  },
  filterRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#F2E7D9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  filterRadioActive: {
    borderColor: '#EB8760',
  },
  filterRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EB8760',
  },
  filterOptionText: {
    fontSize: 16,
    color: '#754843',
    fontWeight: '500',
    flex: 1,
  },
  filterOptionTextActive: {
    color: '#EB8760',
    fontWeight: '600',
  },
  snackbar: {
    position: 'absolute',
    bottom: 100,
    left: 24,
    right: 24,
    backgroundColor: '#754843',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  snackbarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
});