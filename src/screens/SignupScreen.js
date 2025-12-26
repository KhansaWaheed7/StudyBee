// src/screens/SignupScreen.js
import React, { useState } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Alert, 
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
  SafeAreaView
} from "react-native";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, db } from "../../firebase";
import { isEmail } from "../utils/validators";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get('window');

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const onSignup = async () => {
    if (!name.trim()) return Alert.alert("Name Required", "Please enter your full name");
    if (!isEmail(email)) return Alert.alert("Invalid Email", "Please enter a valid email address");
    if (password.length < 6) return Alert.alert("Weak Password", "Password must be at least 6 characters long");

    setIsLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
   
      await set(ref(db, `users/${cred.user.uid}`), {
        name,
        email,
        createdAt: Date.now()
      });
  
    } catch (err) {
      Alert.alert("Signup Failed", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.headerContainer}>
          
          <View style={styles.logoContainer}>
            <Text style={styles.brandText}>
              <Text style={{ color: "#EB8760", fontWeight: "800" }}>STUDY</Text>
              <Text style={{ color: "#754843", fontWeight: "800" }}>BEE</Text>
            </Text>
          </View>
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.screenCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.welcome}>Join StudyBee!</Text>
              <Text style={styles.subtitle}>
                Create your account and start {"\n"}your learning journey today.{"\n"}
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput 
                placeholder="Enter your full name"
                placeholderTextColor="#9A847F"
                style={styles.input} 
                value={name} 
                onChangeText={setName}
                autoComplete="name"
                autoCapitalize="words"
              />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Email Address</Text>
              <TextInput 
                placeholder="Enter your email"
                placeholderTextColor="#9A847F"
                style={styles.input} 
                value={email} 
                onChangeText={setEmail} 
                keyboardType="email-address" 
                autoCapitalize="none"
                autoComplete="email"
              />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Password</Text>
              <TextInput 
                placeholder="Create a password (min. 6 characters)"
                placeholderTextColor="#9A847F"
                style={styles.input} 
                value={password} 
                onChangeText={setPassword} 
                secureTextEntry 
                autoComplete="password-new"
              />
              <Text style={styles.passwordHint}>
                Must be at least 6 characters long
              </Text>

              {/* Sign Up Button */}
              <TouchableOpacity 
                style={[
                  styles.signupButton,
                  isLoading && styles.signupButtonDisabled
                ]} 
                onPress={onSignup}
                disabled={isLoading}
              >
                <Text style={styles.signupButtonText}>
                  {isLoading ? "Creating Account..." : "Create Account"}
                </Text>
              </TouchableOpacity>

              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.loginLink}>Login Now!</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const COLORS = {
  primary: "#EB8760", 
  accent: "#754843", 
  cardBg: "#f8e2c3ff", 
  pageBg: "#FFF4D5",
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.pageBg,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.pageBg,
  },
  // Header container - Same as LoginScreen
  headerContainer: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    zIndex: 10,
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  logoContainer: {
    flex: 1,
  },
  brandText: {
    fontSize: 16,
    letterSpacing: 1,
    fontWeight: "800",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "flex-start",
    padding: 12,
    paddingTop: 32,
  },
  screenCard: {
    overflow: "hidden",
    backgroundColor: COLORS.pageBg,
    alignSelf: "stretch",
    flex: 1,
  },
  header: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 8,
    alignItems: "flex-start",
  },
  welcome: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#7A5F5A",
    marginBottom: 4,
    lineHeight: 16,
  },
  form: {
    marginHorizontal: 12,
    backgroundColor: COLORS.cardBg,
    borderRadius: 20,
    padding: 18,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    marginTop: 6,
  },
  inputLabel: {
    fontSize: 13,
    color: COLORS.accent,
    fontWeight: "700",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFF9F6",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ECD0C6",
    color: COLORS.accent,
    fontWeight: "600",
  },
  passwordHint: {
    fontSize: 11,
    color: "#9A847F",
    marginTop: 6,
    fontStyle: "italic",
  },
  signupButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18,
    marginBottom: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  signupButtonDisabled: {
    opacity: 0.7,
  },
  signupButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  loginText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: "600",
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },
});