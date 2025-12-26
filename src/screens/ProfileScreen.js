import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar
} from "react-native";
import * as Location from "expo-location";
import { auth } from "../../firebase";
import { signOut } from "firebase/auth";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";

export default function ProfileScreen({navigation}) {
  const user = auth.currentUser;
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      setLoading(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location Permission",
          "Location permission helps you find study spots nearby.",
          [{ text: "OK" }]
        );
        setLoading(false);
        return;
      }
      
      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(loc.coords);
    } catch (err) {
      console.warn(err);
      Alert.alert("Error", "Failed to get location data.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshLocation = () => {
    getLocation();
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              console.log("Attempting to logout...");
              await signOut(auth);
              console.log("Logout successful");
             
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              console.error("Logout error:", error);
              Alert.alert("Logout Failed", "Unable to logout. Please try again.");
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF4D5" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={36} color="#FFFFFF" />
            </View>
          </View>
          
          <Text style={styles.userName}>{user?.displayName || "User"}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          
          {/* Logout Button */}
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Location Status Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconContainer}>
              <Ionicons name="location" size={24} color="#754843" />
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>Location Services</Text>
              <Text style={styles.cardSubtitle}>Used for nearby study spots</Text>
            </View>
            <TouchableOpacity 
              style={styles.refreshButton}
              onPress={handleRefreshLocation}
              disabled={loading}
            >
              <Feather 
                name="refresh-cw" 
                size={18} 
                color={loading ? "#B8A9A7" : "#754843"} 
              />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#EB8760" />
              <Text style={styles.loadingText}>Getting your location...</Text>
            </View>
          ) : location ? (
            <View style={styles.locationStatus}>
              <View style={styles.statusSuccess}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                <Text style={styles.statusText}>Location enabled</Text>
              </View>
              <View style={styles.coordinatesContainer}>
                <View style={styles.coordinateItem}>
                  <Ionicons name="navigate" size={14} color="#EB8760" />
                  <Text style={styles.coordinateLabel}>Latitude:</Text>
                  <Text style={styles.coordinateValue}>{location.latitude.toFixed(4)}</Text>
                </View>
                <View style={styles.coordinateItem}>
                  <Ionicons name="navigate" size={14} color="#EB8760" />
                  <Text style={styles.coordinateLabel}>Longitude:</Text>
                  <Text style={styles.coordinateValue}>{location.longitude.toFixed(4)}</Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.errorContainer}>
              <View style={styles.errorIconContainer}>
                <Ionicons name="location-off" size={32} color="#B8A9A7" />
              </View>
              <Text style={styles.errorText}>Location access needed</Text>
              <Text style={styles.errorSubtext}>
                Enable location to find study spots nearby
              </Text>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={getLocation}
                activeOpacity={0.8}
              >
                <Text style={styles.retryButtonText}>Enable Location</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* App Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconContainer}>
              <Ionicons name="information-circle" size={24} color="#754843" />
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>App Information</Text>
              <Text style={styles.cardSubtitle}>About StudyBee</Text>
            </View>
          </View>
          
          <View style={styles.infoList}>
            <View style={styles.infoItem}>
              <View style={[styles.infoIconContainer, { backgroundColor: 'rgba(117, 72, 67, 0.1)' }]}>
                <Ionicons name="shield-checkmark" size={18} color="#754843" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Secure & Private</Text>
                <Text style={styles.infoDescription}>Your data is encrypted and protected</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <View style={[styles.infoIconContainer, { backgroundColor: 'rgba(235, 135, 96, 0.1)' }]}>
                <Ionicons name="cloud" size={18} color="#EB8760" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Cloud Sync</Text>
                <Text style={styles.infoDescription}>Data syncs across all your devices</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <View style={[styles.infoIconContainer, { backgroundColor: 'rgba(212, 164, 132, 0.1)' }]}>
                <Ionicons name="location" size={18} color="#D4A484" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Location Privacy</Text>
                <Text style={styles.infoDescription}>Location used only when needed</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <View style={[styles.infoIconContainer, { backgroundColor: 'rgba(184, 169, 167, 0.1)' }]}>
                <Ionicons name="time" size={18} color="#B8A9A7" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Real-time Updates</Text>
                <Text style={styles.infoDescription}>Tasks update instantly across devices</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconContainer}>
              <Ionicons name="stats-chart" size={24} color="#754843" />
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>Account Details</Text>
              <Text style={styles.cardSubtitle}>Your profile information</Text>
            </View>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(235, 135, 96, 0.1)' }]}>
                <Ionicons name="mail" size={18} color="#EB8760" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statLabel}>Email</Text>
                <Text style={styles.statValue} numberOfLines={1}>{user?.email}</Text>
              </View>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(117, 72, 67, 0.1)' }]}>
                <Ionicons name="person-circle" size={18} color="#754843" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statLabel}>Account Created</Text>
                <Text style={styles.statValue}>
                  {user?.metadata?.creationTime 
                    ? new Date(user.metadata.creationTime).toLocaleDateString()
                    : 'Unknown date'
                  }
                </Text>
              </View>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(212, 164, 132, 0.1)' }]}>
                <Ionicons name="checkmark-done" size={18} color="#D4A484" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statLabel}>Email Verified</Text>
                <Text style={styles.statValue}>
                  {user?.emailVerified ? 'Verified ✓' : 'Not verified'}
                </Text>
              </View>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: 'rgba(184, 169, 167, 0.1)' }]}>
                <Ionicons name="key" size={18} color="#B8A9A7" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statLabel}>Provider</Text>
                <Text style={styles.statValue}>
                  {user?.providerData?.[0]?.providerId || 'Firebase'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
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
  profileCard: {
    backgroundColor: '#f8e2c3ff',
    marginHorizontal: 24,
    marginTop: 20,
    marginBottom: 20,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#754843',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#754843',
    marginBottom: 4,
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 14,
    color: '#b89a96ff',
    marginBottom: 20,
    textAlign: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EB8760',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 8,
    minWidth: 120,
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#f8e2c3ff',
    marginHorizontal: 24,
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#754843',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '500',
    marginTop: 2,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#754843',
    fontWeight: '500',
  },
  locationStatus: {
    gap: 16,
  },
  statusSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  coordinatesContainer: {
    gap: 8,
  },
  coordinateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  coordinateLabel: {
    fontSize: 12,
    color: '#754843',
    fontWeight: '600',
    minWidth: 70,
  },
  coordinateValue: {
    flex: 1,
    fontSize: 12,
    color: '#754843',
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  errorIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(242, 231, 217, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#754843',
    fontWeight: '600',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#b89a96ff',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#EB8760',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#754843',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 13,
    color: '#b89a96ff',
    lineHeight: 18,
  },
  statsGrid: {
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '600',
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 14,
    color: '#754843',
    fontWeight: '600',
  },
});