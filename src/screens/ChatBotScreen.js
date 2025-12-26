import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

export default function ChatbotScreen() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hello 👋 I'm your Study Assistant!  Ask me questions like:\n• What is recursion\n• Explain OOP\n• Define data structures"
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef();

  useEffect(() => {

    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input.trim().toLowerCase();
    const userMessage = { role: "user", text: input };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // Handle greetings
    if (["hi", "hello", "hey", "hi there"].includes(userText)) {
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            role: "bot",
            text: "Hello 👋 I'm your Study Assistant!  Ask me questions like:\n• What is recursion\n• Explain OOP\n• Define data structures"
          }
        ]);
        setLoading(false);
      }, 500);
      return;
    }

    try {
      const cleanedQuery = userText
        .replace("what is", "")
        .replace("explain", "")
        .replace("define", "")
        .replace("tell me about", "")
        .trim();

      const response = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(
          cleanedQuery
        )}&format=json&no_redirect=1&no_html=1`
      );

      const data = await response.json();

      let answer =
        data.AbstractText ||
        data.RelatedTopics?.[0]?.Text ||
        null;

      if (!answer) {
        throw new Error("No answer");
      }

      const formattedAnswer = answer
        .split('. ')
        .filter(sentence => sentence.trim())
        .slice(0, 4) 
        .join('. ') + (answer.split('. ').length > 4 ? '...' : '');

      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          { role: "bot", text: formattedAnswer }
        ]);
        setLoading(false);
      }, 800);

    } catch (error) {
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            role: "bot",
            text: "I couldn't find a specific answer for that.  Ask me questions like:\n• What is recursion\n• Explain OOP\n• Define data structures"
          }
        ]);
        setLoading(false);
      }, 800);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "bot",
        text: "Hello 👋 I'm your Study Assistant!  Ask me questions like:\n• What is recursion\n• Explain OOP\n• Define data structures"
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF4D5" />
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {/* Chat Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="robot-happy" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Study Assistant</Text>
              <Text style={styles.headerSubtitle}>AI-powered study help</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.clearButton}
            onPress={clearChat}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={22} color="#B8A9A7" />
          </TouchableOpacity>
        </View>

        {/* Chat Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.chatContent}
        >
          {messages.map((msg, index) => (
            <View
              key={index}
              style={[
                styles.messageContainer,
                msg.role === "user" ? styles.userContainer : styles.botContainer
              ]}
            >
              {msg.role === "bot" && (
                <View style={styles.botAvatar}>
                  <MaterialCommunityIcons name="robot-happy" size={16} color="#FFFFFF" />
                </View>
              )}
              
              <View
                style={[
                  styles.messageBubble,
                  msg.role === "user" ? styles.userBubble : styles.botBubble
                ]}
              >
                <Text style={[
                  styles.messageText,
                  msg.role === "user" ? styles.userText : styles.botText
                ]}>
                  {msg.text}
                </Text>
              </View>

              {msg.role === "user" && (
                <View style={styles.userAvatar}>
                  <Ionicons name="person" size={16} color="#754843" />
                </View>
              )}
            </View>
          ))}
          
          {loading && (
            <View style={styles.botContainer}>
              <View style={styles.botAvatar}>
                <MaterialCommunityIcons name="robot-happy" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.botBubble}>
                <View style={styles.typingIndicator}>
                  <View style={styles.typingDot} />
                  <View style={styles.typingDot} />
                  <View style={styles.typingDot} />
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ask your study question..."
              placeholderTextColor="#b89a96ff"
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
              selectionColor="#EB8760"
              onSubmitEditing={sendMessage}
              returnKeyType="send"
            />
            <TouchableOpacity 
              style={[
                styles.sendButton,
                !input.trim() && styles.sendButtonDisabled
              ]}
              onPress={sendMessage}
              disabled={!input.trim()}
              activeOpacity={0.8}
            >
              <Ionicons 
                name="send" 
                size={20} 
                color={input.trim() ? "#FFFFFF" : "#B8A9A7"} 
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.inputHint}>
            Try: "What is recursion?" or "Explain OOP"
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF4D5',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF4D5',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(242, 231, 217, 0.5)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#754843',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  headerText: {
    flexDirection: 'column',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#754843',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '500',
    marginTop: 2,
  },
  clearButton: {
    padding: 8,
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    maxWidth: '85%',
  },
  botContainer: {
    alignSelf: 'flex-start',
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#754843',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#f8e2c3ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  messageBubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  botBubble: {
    backgroundColor: '#f8e2c3ff',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  userBubble: {
    backgroundColor: '#754843',
    borderTopRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0.3,
  },
  botText: {
    color: '#754843',
  },
  userText: {
    color: '#FFFFFF',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#b89a96ff',
    marginHorizontal: 2,
  },
  inputContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: '#FFF4D5',
    borderTopWidth: 1,
    borderTopColor: 'rgba(242, 231, 217, 0.5)',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#754843',
    paddingVertical: 12,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EB8760',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: '#D4A484',
    opacity: 0.5,
  },
  inputHint: {
    fontSize: 12,
    color: '#b89a96ff',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});