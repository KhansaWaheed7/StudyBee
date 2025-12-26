import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from "react-native";
import { ref, push } from "firebase/database";
import { db, auth } from "../../firebase";
import { Ionicons, Feather } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';

const { width, height } = Dimensions.get("window");

export default function AddTaskScreen({ navigation }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onSave = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert("Not signed in", "Please sign in to create tasks.");
      return;
    }
    const uid = user.uid;

    if (!title.trim()) {
      Alert.alert("Missing Title", "Please enter a title for your task");
      return;
    }

    setIsSubmitting(true);
    try {
      const tasksRef = ref(db, `users/${uid}/tasks`);
      await push(tasksRef, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueDate: dueDate || null,
        completed: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      setIsSubmitting(false);
      navigation.goBack();
    } catch (error) {
      console.error("Error saving task:", error);
      const msg = error?.message ? error.message : "Failed to save task. Please try again.";
      Alert.alert("Error", msg);
      setIsSubmitting(false);
    }
  };

  const handleGoBack = () => {
    if (title.trim() || description.trim()) {
      Alert.alert("Discard Changes?", "You have unsaved changes. Are you sure you want to go back?", [
        { text: "Cancel", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: () => navigation.goBack() },
      ]);
    } else {
      navigation.goBack();
    }
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    
    if (date !== undefined) {
      setSelectedDate(date);
      const formattedDate = formatDate(date);
      setDueDate(formattedDate);
    }
  };

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const clearDate = () => {
    setDueDate("");
    setSelectedDate(new Date());
  };

  const formatDisplayDate = (dateString) => {
    if (!dateString) return "";
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const priorities = [
    { 
      key: "low", 
      label: "Low", 
      color: "#B8A9A7", 
      icon: "arrow-down",
      subtitle: "No rush"
    },
    { 
      key: "medium", 
      label: "Medium", 
      color: "#D4A484", 
      icon: "remove",
      subtitle: "Normal priority"
    },
    { 
      key: "high", 
      label: "High", 
      color: "#EB8760", 
      icon: "arrow-up",
      subtitle: "Urgent"
    },
  ];

  const PriorityCard = ({ item }) => {
    const isSelected = priority === item.key;
    
    return (
      <TouchableOpacity
        style={[
          styles.priorityCard,
          isSelected && styles.priorityCardSelected,
          { borderColor: isSelected ? item.color : '#F2E7D9' }
        ]}
        onPress={() => setPriority(item.key)}
      >
        <View style={styles.priorityCardContent}>
          <View style={[
            styles.priorityIconContainer,
            { backgroundColor: isSelected ? item.color : '#FEF4EC' }
          ]}>
            <Ionicons 
              name={item.icon} 
              size={18} 
              color={isSelected ? "#FFFFFF" : item.color} 
            />
          </View>
          <View style={styles.priorityTextContainer}>
            <Text style={[
              styles.priorityLabel,
              { color: isSelected ? item.color : '#754843' }
            ]}>
              {item.label}
            </Text>
            <Text style={styles.prioritySubtitle}>
              {item.subtitle}
            </Text>
          </View>
          {isSelected && (
            <View style={styles.selectedIndicator}>
              <Ionicons name="checkmark" size={20} color={item.color} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        
        <Animated.View
          style={[
            styles.formContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Task Title */}
          <View style={styles.inputCard}>
            <View style={styles.inputHeader}>
              <Text style={styles.inputLabel}>
                Task Title
              </Text>
              <Text style={styles.charCount}>{title.length}/100</Text>
            </View>
            <TextInput
              placeholder="What do you need to accomplish?"
              placeholderTextColor="#b89a96ff"
              style={styles.titleInput}
              value={title}
              onChangeText={setTitle}
              maxLength={100}
              autoFocus
              selectionColor="#EB8760"
            />
          </View>

          {/* Priority Selection */}
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Priority Level</Text>
            <View style={styles.priorityContainer}>
              {priorities.map((item) => (
                <PriorityCard key={item.key} item={item} />
              ))}
            </View>
          </View>

          {/* Due Date */}
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Due Date</Text>
            <View style={styles.dateContainer}>
              <TouchableOpacity 
                style={styles.dateInput} 
                onPress={showDatepicker}
                activeOpacity={0.8}
              >
                <View style={styles.dateIconContainer}>
                  <Ionicons name="calendar-outline" size={20} color="#EB8760" />
                </View>
                <Text style={[styles.dateText, !dueDate && styles.placeholderText]}>
                  {dueDate ? formatDisplayDate(dueDate) : "Select a date"}
                </Text>
                {dueDate ? (
                  <TouchableOpacity 
                    style={styles.clearDateButton} 
                    onPress={clearDate}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close-circle" size={20} color="#B8A9A7" />
                  </TouchableOpacity>
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#D4A484" />
                )}
              </TouchableOpacity>
              
              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onDateChange}
                  minimumDate={new Date()}
                  style={styles.datePicker}
                />
              )}
            </View>
          </View>

          {/* Description */}
          <View style={styles.inputCard}>
            <View style={styles.inputHeader}>
              <Text style={styles.inputLabel}>Description</Text>
              <Text style={styles.charCount}>{description.length}/500</Text>
            </View>
            <TextInput
              placeholder="Add details, notes, or instructions..."
              placeholderTextColor="#b89a96ff"
              style={styles.descriptionInput}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              maxLength={500}
              selectionColor="#EB8760"
            />
          </View>

          
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, (!title.trim() || isSubmitting) && styles.saveButtonDisabled]}
          onPress={onSave}
          disabled={!title.trim() || isSubmitting}
          activeOpacity={0.9}
        >
          {isSubmitting ? (
            <View style={styles.loadingContainer}>
              <Ionicons name="ellipsis-horizontal" size={24} color="#FFFFFF" />
            </View>
          ) : (
            <>
              <Ionicons name="add-circle" size={24} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>Create Task</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingBottom: 100,
  },
  formContainer: {
    flex: 1,
    padding: 24,
    paddingTop: 20,
  },
  inputCard: {
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
    letterSpacing: 0.5,
  },
  charCount: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '600',
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '600',
    color: '#754843',
    padding: 16,
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    letterSpacing: -0.3,
  },
  priorityContainer: {
    gap: 12,
  },
  priorityCard: {
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  priorityCardSelected: {
    backgroundColor: '#f8e2c3ff',
    shadowOpacity: 0.15,
    elevation: 4,
  },
  priorityCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  priorityIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  priorityTextContainer: {
    flex: 1,
  },
  priorityLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  prioritySubtitle: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '500',
  },
  selectedIndicator: {
    marginLeft: 'auto',
  },
  dateContainer: {
    marginTop: 8,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    padding: 16,
    gap: 16,
  },
  dateIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(235, 135, 96, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#754843',
  },
  placeholderText: {
    color: '#b89a96ff',
  },
  clearDateButton: {
    padding: 4,
  },
  datePicker: {
    marginTop: 10,
  },
  descriptionInput: {
    fontSize: 16,
    color: '#754843',
    padding: 16,
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    height: 160,
    textAlignVertical: 'top',
    lineHeight: 24,
    letterSpacing: 0.3,
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF4D5',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: '#F2E7D9',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EB8760',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 20,
    gap: 12,
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#D4A484',
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});