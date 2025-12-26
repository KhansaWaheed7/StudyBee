import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function TaskItem({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item)}>
      <Text style={styles.title}>{item.title}</Text>
      <Text numberOfLines={1} style={styles.desc}>{item.description || "No description"}</Text>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: 12,
    marginVertical: 6,
    marginHorizontal: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 2
  },
  title: { fontSize: 16, fontWeight: "600" },
  desc: { color: "#555", marginTop: 4 }
});
