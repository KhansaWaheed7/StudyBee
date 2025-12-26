import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
  Image,
  SafeAreaView,
} from "react-native";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase";
import { isEmail } from "../utils/validators";
import { Ionicons } from "@expo/vector-icons"; 

const { width, height } = Dimensions.get("window");

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(40))[0];

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

const onLogin = async () => {
  if (!isEmail(email)) {
    return Alert.alert("Please enter a valid email address");
  }

  setIsLoading(true);
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

   if (userCredential.user) {
     navigation.replace("Home");
   }
  } catch (err) {
    Alert.alert("Login Failed", err.message);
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

        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <Animated.View
            style={[
              styles.screenCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* header */}
            <View style={styles.header}>
              <Text style={styles.welcome}>Welcome!</Text>
              <Text style={styles.subtitle}>
                Your personalized tools are waiting to help {"\n"}you achieve your academic goals. Login to start {"\n"}your learning journey.{"\n"}
              </Text>
            </View>

            {/* main form card */}
            <View style={styles.form}>
              <Text style={styles.inputLabel}>Email Address</Text>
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
                placeholder="Enter your password"
                placeholderTextColor="#9A847F"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
              />

              {/* Forgot Password button removed here */}

              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                onPress={onLogin}
                disabled={isLoading}
              >
                <Text style={styles.loginButtonText}>{isLoading ? "Signing In..." : "Login"}</Text>
              </TouchableOpacity>

              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>Not member? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                  <Text style={styles.signupLink}>Register Now!</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.imageWrap}>
              <Image
                source={require("../../assets/login.png")}
                style={styles.image}
                resizeMode="cover"
              />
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
    paddingTop: 34,
  },
  screenCard: {
    overflow: "hidden",
    backgroundColor: COLORS.pageBg,
    alignSelf: "stretch",
    flex: 1,
  },
  header: {
    paddingTop: 4,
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
    marginBottom: 0,
    lineHeight: 16,
  },
  registerHighlight: {
    color: COLORS.primary,
    fontWeight: '600',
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
    marginTop: 0,
    marginBottom: 3,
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
  // Removed forgotPassword and forgotPasswordText styles
  loginButton: {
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
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  signupText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: "600",
  },
  signupLink: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  imageWrap: {
    height: Math.round(height * 0.34),
    marginHorizontal: -12,
    width: width,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});