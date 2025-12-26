// src/screens/WelcomeScreen.js
import React, { useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Image,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function WelcomeScreen({ navigation }) {
  const fade = React.useRef(new Animated.Value(0)).current;
  const slide = React.useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { 
        toValue: 1, 
        duration: 700, 
        useNativeDriver: true 
      }),
      Animated.timing(slide, { 
        toValue: 0, 
        duration: 700, 
        useNativeDriver: true 
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Logo at top left */}
      <View style={styles.logoContainer}>
        <Text style={styles.brandText}>
          <Text style={{ color: "#EB8760", fontWeight: "800" }}>STUDY</Text>
          <Text style={{ color: "#754843", fontWeight: "800" }}>BEE</Text>
        </Text>
      </View>

      <View style={styles.bg}>
        <Animated.View 
          style={[
            styles.heroContainer, 
            { 
              opacity: fade, 
              transform: [{ translateY: slide }] 
            }
          ]}
        >
          <View style={styles.illustrationPlaceholder}>
            <Image 
              source={require("../../assets/welcome-bg.png")} 
              style={styles.illustrationImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Bottom card */}
        <Animated.View 
          style={[
            styles.card, 
            { 
              opacity: fade, 
              transform: [{ translateY: slide }] 
            }
          ]}
        >
          <Text style={styles.heading}>
            Organize your way,{"\n"}ace your day!
          </Text>

          <Text style={styles.subtitle}>
           Organize your tasks, master new vocabulary, and find the perfect study environment. 
            Your complete toolkit for focused and productive learning.
          </Text>

          {/* Buttons */}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate("Login")}
            activeOpacity={0.85}
          >
            <Text style={styles.loginBtnText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signupButton}
            onPress={() => navigation.navigate("Signup")}
            activeOpacity={0.85}
          >
            <Text style={styles.signupBtnText}>Sign-up</Text>
          </TouchableOpacity>

        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const colors = {
  peach: "#EB8760",
  brown: "#754843",
  lightBeige: "#F2E7D9",
  offWhite: "#FFF4D5", 
};

const styles = StyleSheet.create({
  safe: { 
    flex: 1, 
    backgroundColor: colors.offWhite 
  },
  bg: { 
    flex: 1, 
    width: width, 
    height: height, 
    justifyContent: "flex-end",
    backgroundColor: colors.offWhite,
  },
 
  logoContainer: {
    position: 'absolute',
    top: 60,
    left: 22,
    zIndex: 10,
  },
  brandText: {
    fontSize: 16,
    letterSpacing: 1,
    fontWeight: "800",
  },
  heroContainer: {
    flex: 1,
    paddingTop: 50, 
    alignItems: "center",
    justifyContent: "center",
  },
  illustrationPlaceholder: {
    width: width * 0.96,
    height: height * 0.62,
    borderRadius: 20,
    backgroundColor: colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    overflow: 'hidden',
    marginTop: 22, 
  },
  illustrationImage: {
    width: '100%',
    height: '100%',
  },
  card: {
    width: "100%",
    height: "48%",
    backgroundColor: colors.peach,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 22,
    paddingHorizontal: 22,
    paddingBottom: 34,
    alignItems: "center",
  },
  heading: {
    color: colors.offWhite,
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 34,
    marginBottom: 8,
  },
  subtitle: {
    color: colors.lightBeige,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 30,
    fontSize: 13,
  },
  loginButton: {
    width: "94%",
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: colors.offWhite,
    alignItems: "center",
    marginBottom: 14, 
    shadowColor: colors.brown,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  loginBtnText: {
    color: colors.peach,
    padding: 2,
    fontWeight: "800",
    fontSize: 18,
  },
  signupButton: {
    width: "94%",
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: colors.brown, 
    alignItems: "center",
    marginBottom: 12,
    shadowColor: colors.brown,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  signupBtnText: {
    color: colors.offWhite, 
    padding: 2,
    fontWeight: "700",
    fontSize: 18,
  },
});