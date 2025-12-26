import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  SafeAreaView,
  StatusBar
} from "react-native";
import * as Location from "expo-location";
import { Ionicons, MaterialIcons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";

export default function StudySpotsScreen() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [spotsLoading, setSpotsLoading] = useState(false);
  const [studySpots, setStudySpots] = useState([]);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      setLoading(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location Access",
          "Enable location services to find study spots near you.",
          [
            { text: "Settings", onPress: () => Linking.openSettings() },
            { text: "Not Now", style: "cancel" }
          ]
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
      Alert.alert("Error", "Couldn't access your location. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshLocation = () => {
    getLocation();
  };

  // Helper function to extract better spot names
  const getSpotName = (spot) => {
    // Try to get a better name from address details
    if (spot.address) {
      if (spot.address.amenity) {
        return spot.address.amenity;
      }
      if (spot.address.shop) {
        return spot.address.shop;
      }
      if (spot.address.name) {
        return spot.address.name;
      }
    }
    
    // Fallback to first part of display name
    return spot.display_name.split(',')[0];
  };

  const getSpotType = (name) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('library')) return 'library';
    if (lowerName.includes('cafe') || lowerName.includes('coffee')) return 'cafe';
    if (lowerName.includes('university') || lowerName.includes('college')) return 'campus';
    if (lowerName.includes('bookstore')) return 'bookstore';
    return 'study';
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const lat1Rad = parseFloat(lat1) * Math.PI / 180;
    const lon1Rad = parseFloat(lon1) * Math.PI / 180;
    const lat2Rad = parseFloat(lat2) * Math.PI / 180;
    const lon2Rad = parseFloat(lon2) * Math.PI / 180;
    
    const R = 6371; // Earth's radius in kilometers
    const dLat = lat2Rad - lat1Rad;
    const dLon = lon2Rad - lon1Rad;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1Rad) * Math.cos(lat2Rad) * 
              Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceKm = R * c;
    
    return distanceKm;
  };

  const formatDistance = (distanceKm) => {
    if (distanceKm < 1) {
      return `${Math.round(distanceKm * 1000)} m`;
    } else if (distanceKm < 10) {
      return `${distanceKm.toFixed(1)} km`;
    } else {
      return `${Math.round(distanceKm)} km`;
    }
  };

  const openInMaps = (query = "library+cafe+study+spots") => {
    if (location) {
      const url = `https://maps.google.com/?q=${query}&center=${location.latitude},${location.longitude}&zoom=15`;
      Linking.openURL(url);
    } else {
      Linking.openURL(`https://maps.google.com/?q=${query}`);
    }
  };

  const openSpecificSpotInMaps = (spot) => {
    const url = `https://maps.google.com/?q=${encodeURIComponent(spot.name)}&center=${spot.lat},${spot.lon}&zoom=17`;
    Linking.openURL(url);
  };

  const getSpotIcon = (type) => {
    switch (type) {
      case 'library':
        return 'library-outline';
      case 'cafe':
        return 'cafe-outline';
      case 'campus':
        return 'school-outline';
      case 'bookstore':
        return 'book-outline';
      default:
        return 'business-outline';
    }
  };

  const getSpotColor = (type) => {
    switch (type) {
      case 'library':
        return '#754843';
      case 'cafe':
        return '#EB8760';
      case 'campus':
        return '#D4A484';
      case 'bookstore':
        return '#B8A9A7';
      default:
        return '#9CA3AF';
    }
  };

  const StudySpotCard = ({ spot }) => (
    <TouchableOpacity 
      style={styles.spotCard}
      onPress={() => openSpecificSpotInMaps(spot)}
      activeOpacity={0.9}
    >
      <View style={styles.spotHeader}>
        <View style={[styles.spotIconContainer, { backgroundColor: getSpotColor(spot.type) + '20' }]}>
          <Ionicons 
            name={getSpotIcon(spot.type)} 
            size={22} 
            color={getSpotColor(spot.type)} 
          />
        </View>
        <View style={styles.spotInfo}>
          <Text style={styles.spotName} numberOfLines={1}>{spot.name}</Text>
          <View style={styles.spotMeta}>
            <View style={styles.spotTypeBadge}>
              <Text style={[styles.spotTypeText, { color: getSpotColor(spot.type) }]}>
                {spot.type.charAt(0).toUpperCase() + spot.type.slice(1)}
              </Text>
            </View>
            <View style={styles.spotDistanceBadge}>
              <Ionicons name="location-outline" size={12} color="#EB8760" />
              <Text style={styles.spotDistanceText}>{formatDistance(spot.distance)}</Text>
            </View>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#B8A9A7" />
      </View>
    </TouchableOpacity>
  );

  const findNearbyStudySpots = async () => {
    if (!location) {
      Alert.alert("Location Required", "We need your location to find study spots nearby.");
      return;
    }

    setSpotsLoading(true);
    setStudySpots([]);
    
    try {
      // Use Overpass API which is better for local searches
      const lat = location.latitude;
      const lon = location.longitude;
      const radius = 5000; // 5km in meters
      
      // Overpass API query for study-related amenities within radius
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"="library"](around:${radius},${lat},${lon});
          node["amenity"="cafe"](around:${radius},${lat},${lon});
          node["amenity"="university"](around:${radius},${lat},${lon});
          node["amenity"="college"](around:${radius},${lat},${lon});
          node["shop"="books"](around:${radius},${lat},${lon});
          node["amenity"="study"](around:${radius},${lat},${lon});
          node["amenity"="research_institute"](around:${radius},${lat},${lon});
        );
        out body;
        >;
        out skel qt;
      `;

      const response = await fetch(
        'https://overpass-api.de/api/interpreter',
        {
          method: 'POST',
          body: overpassQuery,
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const spots = data.elements
          .filter(element => element.tags && element.tags.name)
          .map(element => {
            const distance = calculateDistance(
              lat, lon, element.lat, element.lon
            );
            return {
              id: element.id,
              name: element.tags.name,
              type: getSpotTypeFromTags(element.tags),
              distance: distance,
              lat: element.lat,
              lon: element.lon
            };
          })
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 10);
        
        setStudySpots(spots);
        
        if (spots.length === 0) {
          Alert.alert(
            "No Study Spots Found", 
            "Couldn't find study spots within 5km of your location. Try expanding your search in Maps.",
            [
              { 
                text: "Open Maps", 
                onPress: () => openInMaps("library+cafe+university")
              },
              { text: "OK" }
            ]
          );
        }
      }
    } catch (error) {
      console.error("API Error:", error);
      // Fallback to Nominatim if Overpass fails
      tryFallbackNominatimSearch();
    } finally {
      setSpotsLoading(false);
    }
  };

  const getSpotTypeFromTags = (tags) => {
    if (tags.amenity === 'library') return 'library';
    if (tags.amenity === 'cafe') return 'cafe';
    if (tags.amenity === 'university' || tags.amenity === 'college') return 'campus';
    if (tags.shop === 'books') return 'bookstore';
    return 'study';
  };

  const tryFallbackNominatimSearch = async () => {
    if (!location) return;
    
    try {
      const lat = location.latitude;
      const lon = location.longitude;
      
      // Simple fallback search
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
        `format=json&` +
        `q=library+cafe+university&` +
        `lat=${lat}&lon=${lon}&` +
        `radius=5000&` +
        `limit=10&` +
        `addressdetails=1`,
        {
          headers: {
            "User-Agent": "StudyApp/1.0 (student-project)",
            "Accept": "application/json"
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const spots = data.map(spot => {
          const distance = calculateDistance(
            lat, lon, parseFloat(spot.lat), parseFloat(spot.lon)
          );
          return {
            id: spot.place_id,
            name: getSpotName(spot),
            type: getSpotType(spot.display_name),
            distance: distance,
            lat: spot.lat,
            lon: spot.lon
          };
        })
        .filter(spot => spot.distance <= 10)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 10);
        
        setStudySpots(spots);
      }
    } catch (error) {
      console.error("Fallback search failed:", error);
      Alert.alert(
        "Search Failed", 
        "Unable to search for study spots. Please check your connection and try again.",
        [{ text: "OK" }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF4D5" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleIconContainer}>
              <MaterialCommunityIcons name="map-search" size={28} color="#754843" />
            </View>
            <Text style={styles.title}>Find Study Spots</Text>
            <Text style={styles.subtitle}>
              Discover quiet places to study near your location
            </Text>
          </View>
        </View>

        {/* Location Card */}
        <View style={styles.locationCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderContent}>
              <View style={styles.locationIconContainer}>
                <Ionicons name="location" size={24} color="#EB8760" />
              </View>
              <View>
                <Text style={styles.cardTitle}>Location Status</Text>
                <Text style={styles.cardSubtitle}>Required to find nearby spots</Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.refreshButton}
              onPress={handleRefreshLocation}
              disabled={loading}
            >
              <Feather 
                name="refresh-cw" 
                size={18} 
                color={loading ? "#B8A9A7" : "#EB8760"} 
              />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#EB8760" />
              <Text style={styles.loadingText}>Getting your location...</Text>
            </View>
          ) : location ? (
            <View style={styles.locationStatus}>
              <View style={styles.statusSuccess}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                <Text style={styles.statusText}>Location enabled</Text>
              </View>
              <Text style={styles.locationHint}>
                Ready to search for nearby study spots
              </Text>
            </View>
          ) : (
            <View style={styles.errorContainer}>
              <View style={styles.errorIconContainer}>
                <Ionicons name="location-off" size={32} color="#B8A9A7" />
              </View>
              <Text style={styles.errorText}>Location needed</Text>
              <Text style={styles.errorSubtext}>
                Enable location to find study spots in your area
              </Text>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={getLocation}
              >
                <Text style={styles.retryButtonText}>Enable Location</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Search Card */}
        <View style={styles.searchCard}>
          <View style={styles.searchHeader}>
            <Text style={styles.searchTitle}>Find Study Spots</Text>
            <Text style={styles.searchSubtitle}>
              Search for libraries, cafes, universities, and other quiet study locations
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={[
                styles.primaryButton,
                (!location || spotsLoading) && styles.buttonDisabled
              ]}
              onPress={findNearbyStudySpots}
              disabled={!location || spotsLoading}
              activeOpacity={0.9}
            >
              <View style={styles.buttonContent}>
                {spotsLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="search" size={22} color="#FFFFFF" />
                )}
                <Text style={styles.primaryButtonText}>
                  {spotsLoading ? "Searching..." : "Find Spots Nearby"}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.secondaryButton,
                (!location || spotsLoading) && styles.buttonDisabled
              ]}
              onPress={() => openInMaps()}
              disabled={!location || spotsLoading}
              activeOpacity={0.9}
            >
              <View style={styles.buttonContent}>
                <MaterialIcons name="explore" size={22} color="#754843" />
                <Text style={styles.secondaryButtonText}>Open Maps</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Results Section */}
        {studySpots.length > 0 && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Found {studySpots.length} spots nearby</Text>
              <TouchableOpacity 
                style={styles.refreshResultsButton}
                onPress={findNearbyStudySpots}
                disabled={spotsLoading}
              >
                <Text style={styles.refreshResultsText}>
                  {spotsLoading ? "Searching..." : "Refresh"}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.spotsGrid}>
              {studySpots.map((spot) => (
                <StudySpotCard key={spot.id} spot={spot} />
              ))}
            </View>
            
            <TouchableOpacity 
              style={styles.viewMoreButton}
              onPress={() => openInMaps("library+cafe+university+study+rooms")}
            >
              <Text style={styles.viewMoreText}>View More in Maps →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb-outline" size={24} color="#754843" />
            <Text style={styles.tipsTitle}>Quick Tips</Text>
          </View>
          <View style={styles.tipsGrid}>
            <View style={styles.tipCard}>
              <Ionicons name="time-outline" size={20} color="#EB8760" />
              <Text style={styles.tipText}>Check opening hours before visiting</Text>
            </View>
            <View style={styles.tipCard}>
              <Ionicons name="wifi-outline" size={20} color="#754843" />
              <Text style={styles.tipText}>Look for spots with free Wi-Fi</Text>
            </View>
            <View style={styles.tipCard}>
              <Ionicons name="cafe-outline" size={20} color="#D4A484" />
              <Text style={styles.tipText}>Cafes often have power outlets</Text>
            </View>
            <View style={styles.tipCard}>
              <Ionicons name="volume-mute-outline" size={20} color="#B8A9A7" />
              <Text style={styles.tipText}>Libraries offer quiet study areas</Text>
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
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerContent: {
    alignItems: 'center',
  },
  titleIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#f8e2c3ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#754843',
    marginBottom: 8,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#b89a96ff',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  locationCard: {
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
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  cardHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(235, 135, 96, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#b89a96ff',
    fontWeight: '500',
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
    alignItems: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#754843',
    fontWeight: '500',
  },
  locationStatus: {
    gap: 12,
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
  locationHint: {
    fontSize: 14,
    color: '#754843',
    lineHeight: 20,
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
    paddingHorizontal: 28,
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
  searchCard: {
    backgroundColor: '#f8e2c3ff',
    marginHorizontal: 24,
    marginBottom: 24,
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
  searchHeader: {
    marginBottom: 20,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 8,
  },
  searchSubtitle: {
    fontSize: 14,
    color: '#754843',
    lineHeight: 20,
  },
  actionsContainer: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#EB8760',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(117, 72, 67, 0.2)',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryButtonText: {
    color: '#754843',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  resultsSection: {
    marginHorizontal: 24,
    marginBottom: 24,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
  },
  refreshResultsButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(117, 72, 67, 0.1)',
  },
  refreshResultsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#754843',
  },
  spotsGrid: {
    gap: 12,
  },
  spotCard: {
    backgroundColor: '#FFF4D5',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  spotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  spotIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spotInfo: {
    flex: 1,
  },
  spotName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#754843',
    marginBottom: 6,
  },
  spotMeta: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  spotTypeBadge: {
    backgroundColor: 'rgba(242, 231, 217, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  spotTypeText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  spotDistanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  spotDistanceText: {
    fontSize: 11,
    color: '#EB8760',
    fontWeight: '600',
  },
  viewMoreButton: {
    marginTop: 16,
    padding: 14,
    backgroundColor: 'rgba(235, 135, 96, 0.1)',
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(235, 135, 96, 0.2)',
  },
  viewMoreText: {
    color: '#754843',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  tipsSection: {
    marginHorizontal: 24,
    marginBottom: 40,
    marginTop: 8,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
  },
  tipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tipCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8e2c3ff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  tipText: {
    fontSize: 12,
    color: '#754843',
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '500',
  },
});