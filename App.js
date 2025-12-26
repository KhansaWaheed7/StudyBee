import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import AuthStack from "./src/navigation/AuthStack";
import AppStack from "./src/navigation/AppStack";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import Loading from "./src/components/Loading";
import * as SplashScreen from 'expo-splash-screen'; // Make sure to import this

// Keep splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Hook 1: Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("Auth state changed:", user ? "User logged in" : "User logged out");
      setUser(user);
      if (initializing) {
        setInitializing(false);
      }
    });

    return unsubscribe;
  }, [initializing]);

  // Hook 2: Splash screen
  useEffect(() => {
    // Hide splash screen after auth check is done
    const hideSplash = async () => {
      if (!initializing) {
        await SplashScreen.hideAsync();
      }
    };
    
    hideSplash();
  }, [initializing]);

  console.log("Rendering app with user:", user ? user.email : "No user");

  if (initializing) {
    return <Loading />;
  }

  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}