// src/screens/TaskDetailsScreen.js
import React, { useState } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Modal,
  SafeAreaView
} from "react-native";
import { ref, remove, update } from "firebase/database";
import { db, auth } from "../../firebase";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";

export default function TaskDetailsScreen({ route, navigation }) {
  const { taskId, task, onTaskUpdate, showSnackbar } = route.params;
  const uid = auth.currentUser.uid;
  
  const [isEditing, setIsEditing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [editedTask, setEditedTask] = useState({
    title: task.title,
    description: task.description || "",
    priority: task.priority || "medium",
    dueDate: task.dueDate || ""
  });

  const onDelete = () => {
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      await remove(ref(db, `users/${uid}/tasks/${taskId}`));
      setDeleteModalVisible(false);
      
      if (showSnackbar) {
        showSnackbar("Task deleted successfully");
      }
      if (onTaskUpdate) onTaskUpdate();
      navigation.goBack();
    } catch (error) {
      console.error('Delete error:', error);
      Alert.alert('Error', 'Failed to delete task. Please try again.');
    }
  };

  const onSaveEdit = async () => {
    if (!editedTask.title.trim()) {
      Alert.alert("Error", "Task title is required");
      return;
    }

    try {
      await update(ref(db, `users/${uid}/tasks/${taskId}`), {
        title: editedTask.title.trim(),
        description: editedTask.description.trim(),
        priority: editedTask.priority,
        dueDate: editedTask.dueDate,
        updatedAt: Date.now()
      });
      
      if (onTaskUpdate) {
        onTaskUpdate();
      }
      
      setIsEditing(false);
      if (showSnackbar) {
        showSnackbar("Task updated successfully ✓");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update task. Please try again.");
      console.error("Update error:", error);
    }
  };

  const onCancelEdit = () => {
    setEditedTask({
      title: task.title,
      description: task.description || "",
      priority: task.priority || "medium",
      dueDate: task.dueDate || ""
    });
    setIsEditing(false);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "#EB8760";
      case "medium": return "#D4A484";
      case "low": return "#B8A9A7";
      default: return "#754843";
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case "high": return "alert-circle";
      case "medium": return "alert-circle-outline";
      case "low": return "information-circle-outline";
      default: return "flag-outline";
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "No due date";
    return new Date(timestamp).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const PriorityOption = ({ priority, label, isSelected, onPress }) => (
    <TouchableOpacity
      style={[
        styles.priorityOption,
        isSelected && styles.priorityOptionSelected,
        { borderColor: getPriorityColor(priority) }
      ]}
      onPress={onPress}
    >
      <View style={[
        styles.priorityIndicator,
        { backgroundColor: getPriorityColor(priority) }
      ]}>
        <Ionicons 
          name={getPriorityIcon(priority)} 
          size={16} 
          color="#FFFFFF" 
        />
      </View>
      <Text style={[
        styles.priorityOptionText,
        isSelected && styles.priorityOptionTextSelected
      ]}>
        {label}
      </Text>
      {isSelected && (
        <Ionicons name="checkmark" size={20} color="#EB8760" />
      )}
    </TouchableOpacity>
  );

  const DetailRow = ({ icon, label, value, color = "#754843" }) => (
    <View style={styles.detailRow}>
      <View style={[styles.detailIconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF4D5" />
  
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.headerAction}
          onPress={() => setIsEditing(!isEditing)}
        >
          <Ionicons 
            name={isEditing ? "close" : "create-outline"} 
            size={22} 
            color={isEditing ? "#EB8760" : "#754843"} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {isEditing ? (
          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.editContainer}
          >
            {/* Task Title Input */}
            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Task Title</Text>
              <TextInput
                style={styles.titleInput}
                value={editedTask.title}
                onChangeText={(text) => setEditedTask({...editedTask, title: text})}
                placeholder="What needs to be done?"
                placeholderTextColor="#b89a96ff"
                autoFocus
                selectionColor="#EB8760"
              />
            </View>

            {/* Description Input */}
            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={styles.descriptionInput}
                value={editedTask.description}
                onChangeText={(text) => setEditedTask({...editedTask, description: text})}
                placeholder="Add details about this task..."
                placeholderTextColor="#b89a96ff"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                selectionColor="#EB8760"
              />
            </View>

            {/* Priority Selection */}
            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Priority</Text>
              <View style={styles.priorityOptions}>
                <PriorityOption
                  priority="high"
                  label="High Priority"
                  isSelected={editedTask.priority === "high"}
                  onPress={() => setEditedTask({...editedTask, priority: "high"})}
                />
                <PriorityOption
                  priority="medium"
                  label="Medium Priority"
                  isSelected={editedTask.priority === "medium"}
                  onPress={() => setEditedTask({...editedTask, priority: "medium"})}
                />
                <PriorityOption
                  priority="low"
                  label="Low Priority"
                  isSelected={editedTask.priority === "low"}
                  onPress={() => setEditedTask({...editedTask, priority: "low"})}
                />
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.editActions}>
              <TouchableOpacity 
                style={styles.cancelEditButton}
                onPress={onCancelEdit}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelEditText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={onSaveEdit}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        ) : (
          <View style={styles.viewContainer}>
        
            <View style={styles.titleSection}>
              <Text style={styles.title}>{task.title}</Text>
              <View style={[
                styles.statusBadge,
                task.completed ? styles.completedBadge : styles.pendingBadge
              ]}>
                <View style={[
                  styles.statusDot,
                  { backgroundColor: task.completed ? "#4CAF50" : "#EB8760" }
                ]} />
                <Text style={styles.statusText}>
                  {task.completed ? "Completed" : "In Progress"}
                </Text>
              </View>
            </View>

            {/* Priority Display */}
            {task.priority && (
              <View style={styles.priorityDisplay}>
                <View style={[
                  styles.priorityIcon,
                  { backgroundColor: getPriorityColor(task.priority) }
                ]}>
                  <Ionicons 
                    name={getPriorityIcon(task.priority)} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                </View>
                <Text style={[
                  styles.priorityText,
                  { color: getPriorityColor(task.priority) }
                ]}>
                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                </Text>
              </View>
            )}

            <View style={styles.detailsCard}>
              {task.description ? (
                <View style={styles.descriptionSection}>
                  <Text style={styles.descriptionLabel}>Description</Text>
                  <Text style={styles.descriptionText}>
                    {task.description}
                  </Text>
                </View>
              ) : (
                <View style={styles.emptyDescription}>
                  <Ionicons name="document-text-outline" size={24} color="#D4A484" />
                  <Text style={styles.emptyDescriptionText}>No description added</Text>
                </View>
              )}

              <View style={styles.divider} />

              <DetailRow
                icon="calendar-outline"
                label="Due Date"
                value={task.dueDate ? formatDate(task.dueDate) : "No due date"}
                color={task.dueDate ? "#EB8760" : "#B8A9A7"}
              />

              <DetailRow
                icon="time-outline"
                label="Created"
                value={`${new Date(task.createdAt).toLocaleDateString()} • ${formatTime(task.createdAt)}`}
                color="#754843"
              />

              {task.updatedAt && (
                <DetailRow
                  icon="refresh-outline"
                  label="Last Updated"
                  value={`${new Date(task.updatedAt).toLocaleDateString()} • ${formatTime(task.updatedAt)}`}
                  color="#D4A484"
                />
              )}
            </View>

            {/* Completion Status */}
            <View style={styles.completionCard}>
              <View style={styles.completionIconContainer}>
                <MaterialCommunityIcons 
                  name={task.completed ? "check-circle" : "progress-clock"} 
                  size={32} 
                  color={task.completed ? "#4CAF50" : "#EB8760"} 
                />
              </View>
              <View style={styles.completionText}>
                <Text style={styles.completionStatus}>
                  {task.completed ? "Task Completed" : "Task In Progress"}
                </Text>
                <Text style={styles.completionSubtitle}>
                  {task.completed 
                    ? "Great job! You've completed this task." 
                    : "Keep going! You're making progress."}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {!isEditing && (
        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={onDelete}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
            <Text style={styles.deleteButtonText}>Delete Task</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <Ionicons name="warning" size={48} color="#EB8760" />
            </View>
            <Text style={styles.modalTitle}>Delete Task</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this task? This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setDeleteModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalDeleteButton}
                onPress={confirmDelete}
                activeOpacity={0.8}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF4D5',
  },
  // Header - Simplified
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFF4D5',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(242, 231, 217, 0.5)',
  },
  headerAction: {
    padding: 8,
    backgroundColor: '#f8e2c3ff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  content: {
    flex: 1,
  },
  viewContainer: {
    padding: 20,
    paddingTop: 16,
  },
  titleSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#754843',
    lineHeight: 36,
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  pendingBadge: {
    backgroundColor: 'rgba(235, 135, 96, 0.1)',
  },
  completedBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#754843',
    letterSpacing: 0.5,
  },
  priorityDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  priorityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  priorityText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  detailsCard: {
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  // Removed: cardHeader and cardTitle styles
  descriptionSection: {
    marginBottom: 20,
  },
  descriptionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#b89a96ff',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#754843',
    letterSpacing: 0.3,
  },
  emptyDescription: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
    marginBottom: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  emptyDescriptionText: {
    fontSize: 14,
    color: '#754843',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(117, 72, 67, 0.1)',
    marginVertical: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  detailIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '600',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    color: '#754843',
    fontWeight: '500',
  },
  completionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    padding: 20,
    gap: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  completionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completionText: {
    flex: 1,
  },
  completionStatus: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 4,
  },
  completionSubtitle: {
    fontSize: 14,
    color: '#754843',
    lineHeight: 20,
  },
  editContainer: {
    padding: 20,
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
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#754843',
    marginBottom: 12,
    letterSpacing: 0.5,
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
  descriptionInput: {
    fontSize: 16,
    color: '#754843',
    padding: 16,
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    height: 120,
    textAlignVertical: 'top',
    lineHeight: 24,
    letterSpacing: 0.3,
  },
  priorityOptions: {
    gap: 12,
  },
  priorityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    gap: 12,
  },
  priorityOptionSelected: {
    backgroundColor: 'rgba(242, 231, 217, 0.3)',
    borderWidth: 2,
  },
  priorityIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  priorityOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#754843',
    fontWeight: '500',
  },
  priorityOptionTextSelected: {
    fontWeight: '600',
    color: '#EB8760',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  cancelEditButton: {
    flex: 1,
    padding: 18,
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(117, 72, 67, 0.2)',
  },
  cancelEditText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#754843',
  },
  saveButton: {
    flex: 1,
    padding: 18,
    backgroundColor: '#EB8760',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFF4D5',
    borderTopWidth: 1,
    borderTopColor: 'rgba(242, 231, 217, 0.5)',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EB8760',
    padding: 20,
    borderRadius: 20,
    gap: 12,
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(117, 72, 67, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(235, 135, 96, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#b89a96ff',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 16,
    width: '100%',
  },
  modalCancelButton: {
    flex: 1,
    padding: 18,
    backgroundColor: '#F2E7D9',
    borderRadius: 16,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#754843',
  },
  modalDeleteButton: {
    flex: 1,
    padding: 18,
    backgroundColor: '#EB8760',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  modalDeleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});