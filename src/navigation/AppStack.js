import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import WelcomeScreen from "../screens/WelcomeScreen";
import LoginScreen from "../screens/LoginScreen";
import ChatBotScreen from "../screens/ChatBotScreen";
import SignupScreen from "../screens/SignupScreen";
import HomeScreen from "../screens/HomeScreen";
import AddTaskScreen from "../screens/AddTaskScreen";
import TaskDetailsScreen from "../screens/TaskDetailsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import DictionaryScreen from "../screens/DictionaryScreen";
import StudySpotsScreen from "../screens/StudySpotsScreen";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator initialRouteName="Welcome">
      {/* Auth Screens */}
      <Stack.Screen 
        name="Welcome" 
        component={WelcomeScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ 
          title: "Sign In",
          headerStyle: {
            backgroundColor: '#FFF4D5',
           
          },
          headerTintColor: '#754843',
        }}
      />
      <Stack.Screen 
        name="Signup" 
        component={SignupScreen} 
        options={{ 
          title: "Create Account",
          headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
        }}
      />
      
      {/* Main App Screens */}
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="AddTask" 
        component={AddTaskScreen} 
        options={{ 
          title: "Add Task",
          headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
        }} 
      />
      <Stack.Screen 
        name="TaskDetails" 
        component={TaskDetailsScreen} 
        options={{ 
          title: "Task Details",
          headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
        }} 
      />
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          title: "Profile",
          headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
        }}
      />
      <Stack.Screen 
        name="Dictionary" 
        component={DictionaryScreen} 
        options={{ 
          title: "Dictionary",
          headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
        }} 
      />
      <Stack.Screen 
        name="StudySpots" 
        component={StudySpotsScreen} 
        options={{ 
          title: "Study Spots",
          headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
        }} 
      />
     <Stack.Screen
  name="Chat"
  component={ChatBotScreen}
  options={{ title: "AI Study Assistant",
    headerStyle: {
            backgroundColor: '#FFF4D5',
          },
          headerTintColor: '#754843',
   }}
/>

    </Stack.Navigator>
  );
}