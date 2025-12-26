import React, { useState, useRef } from "react";
import { 
  View, 
  TextInput, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  SafeAreaView,
  Animated
} from "react-native";
import axios from "axios";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";

export default function DictionaryScreen() {
  const [word, setWord] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const search = async () => {
    if (!word.trim()) {
      Alert.alert("Input Required", "Please enter a word to look up.");
      return;
    }
    
    setLoading(true);
    try {
      const res = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`
      );
      const data = res.data[0];
      setResult(data);
 
      setRecentSearches(prev => {
        const newSearches = [word.trim(), ...prev.filter(w => w !== word.trim())];
        return newSearches.slice(0, 5);
      });

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
      
    } catch (err) {
      Alert.alert("Word Not Found", "Please check the spelling and try again.", [
        { text: "OK" }
      ]);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setWord("");
    setResult(null);
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const searchRecent = (recentWord) => {
    setWord(recentWord);
    setTimeout(() => search(), 100);
  };

  const playAudio = (audioUrl) => {
    if (audioUrl) {

      Alert.alert("Pronunciation", "Audio playback would work with expo-av installed.");
    }
  };

  const DefinitionItem = ({ definition, index }) => (
    <View style={styles.definitionItem}>
      <View style={styles.definitionNumber}>
        <Text style={styles.definitionNumberText}>{index + 1}</Text>
      </View>
      <View style={styles.definitionContent}>
        <Text style={styles.definitionText}>{definition.definition}</Text>
        {definition.example && (
          <View style={styles.exampleContainer}>
            <Ionicons name="quote" size={14} color="#B8A9A7" />
            <Text style={styles.exampleText}>{definition.example}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF4D5" />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="book-open-variant" size={28} color="#754843" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Dictionary</Text>
            <Text style={styles.headerSubtitle}>Find definitions and meanings</Text>
          </View>
        </View>

        {/* Search Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={20} color="#754843" style={styles.searchIcon} />
              <TextInput
                placeholder="Search for a word..."
                placeholderTextColor="#b89a96ff"
                value={word}
                onChangeText={setWord}
                style={styles.input}
                autoCapitalize="none"
                onSubmitEditing={search}
                returnKeyType="search"
                selectionColor="#EB8760"
              />
              {word.length > 0 && (
                <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={20} color="#B8A9A7" />
                </TouchableOpacity>
              )}
            </View>
            
            <TouchableOpacity 
              style={[
                styles.searchButton,
                (!word.trim() || loading) && styles.searchButtonDisabled
              ]}
              onPress={search}
              disabled={!word.trim() || loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="search" size={20} color="#FFFFFF" style={styles.searchButtonIcon} />
                  <Text style={styles.searchButtonText}>Search</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Recent Searches */}
          {recentSearches.length > 0 && !result && !loading && (
            <View style={styles.recentSection}>
              <Text style={styles.recentTitle}>Recent Searches</Text>
              <View style={styles.recentList}>
                {recentSearches.map((recentWord, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.recentChip}
                    onPress={() => searchRecent(recentWord)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="time-outline" size={14} color="#754843" />
                    <Text style={styles.recentText}>{recentWord}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quick Suggestions */}
          {!result && !loading && (
            <View style={styles.suggestionsSection}>
              <Text style={styles.suggestionsTitle}>Try searching for:</Text>
              <View style={styles.suggestionsGrid}>
                <TouchableOpacity 
                  style={styles.suggestionChip}
                  onPress={() => {
                    setWord("serendipity");
                    search();
                  }}
                >
                  <Text style={styles.suggestionText}>serendipity</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.suggestionChip}
                  onPress={() => {
                    setWord("ephemeral");
                    search();
                  }}
                >
                  <Text style={styles.suggestionText}>ephemeral</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.suggestionChip}
                  onPress={() => {
                    setWord("resilient");
                    search();
                  }}
                >
                  <Text style={styles.suggestionText}>resilient</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.suggestionChip}
                  onPress={() => {
                    setWord("ubiquitous");
                    search();
                  }}
                >
                  <Text style={styles.suggestionText}>ubiquitous</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#EB8760" />
            <Text style={styles.loadingText}>Looking up "{word}"...</Text>
          </View>
        )}

        {/* Results */}
        <Animated.View 
          style={[
            styles.resultSection,
            { opacity: fadeAnim }
          ]}
        >
          {result && (
            <View style={styles.resultCard}>
              {/* Word Header */}
              <View style={styles.wordHeader}>
                <View style={styles.wordInfo}>
                  <Text style={styles.wordText}>{result.word}</Text>
                  {result.phonetics && result.phonetics[0] && (
                    <Text style={styles.phoneticText}>/{result.phonetics[0].text}/</Text>
                  )}
                </View>
                {result.phonetics && result.phonetics[0]?.audio && (
                  <TouchableOpacity 
                    style={styles.audioButton}
                    onPress={() => playAudio(result.phonetics[0].audio)}
                  >
                    <Ionicons name="volume-high" size={24} color="#754843" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Meanings */}
              {result.meanings && result.meanings.map((meaning, idx) => (
                <View key={idx} style={styles.meaningSection}>
                  <View style={styles.meaningHeader}>
                    <View style={styles.partOfSpeechContainer}>
                      <Text style={styles.partOfSpeechText}>{meaning.partOfSpeech}</Text>
                    </View>
                    <View style={styles.meaningDivider} />
                  </View>
                  
                  <View style={styles.definitionsContainer}>
                    <Text style={styles.definitionsTitle}>Definitions:</Text>
                    {meaning.definitions.slice(0, 3).map((definition, i) => (
                      <DefinitionItem key={i} definition={definition} index={i} />
                    ))}
                  </View>

                  {meaning.synonyms && meaning.synonyms.length > 0 && (
                    <View style={styles.synonymsContainer}>
                      <Text style={styles.synonymsTitle}>Synonyms:</Text>
                      <View style={styles.synonymsList}>
                        {meaning.synonyms.slice(0, 6).map((synonym, i) => (
                          <View key={i} style={styles.synonymChip}>
                            <Text style={styles.synonymText}>{synonym}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        {/* Empty State */}
        {!loading && !result && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="book-open-page-variant" size={64} color="#D4A484" />
            </View>
            <Text style={styles.emptyTitle}>Welcome to Dictionary</Text>
            <Text style={styles.emptyText}>
              Enter a word to discover its meaning, pronunciation, and usage examples.
            </Text>
          </View>
        )}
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
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#FFF4D5',
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#f8e2c3ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#754843',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#b89a96ff',
    fontWeight: '500',
    marginTop: 4,
  },
  searchSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8e2c3ff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  searchIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#754843',
    fontWeight: '500',
    paddingVertical: 4,
  },
  clearButton: {
    padding: 4,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EB8760',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#EB8760',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  searchButtonDisabled: {
    backgroundColor: '#D4A484',
    opacity: 0.7,
  },
  searchButtonIcon: {
    marginRight: 4,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  recentSection: {
    marginBottom: 20,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#754843',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  recentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(117, 72, 67, 0.1)',
  },
  recentText: {
    fontSize: 12,
    color: '#754843',
    fontWeight: '500',
  },
  suggestionsSection: {
    marginBottom: 20,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#754843',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#f8e2c3ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  suggestionText: {
    fontSize: 13,
    color: '#754843',
    fontWeight: '500',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  loadingText: {
    fontSize: 16,
    color: '#754843',
    fontWeight: '500',
    marginTop: 16,
  },
  resultSection: {
    paddingHorizontal: 24,
  },
  resultCard: {
    backgroundColor: '#f8e2c3ff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
    marginBottom: 20,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(117, 72, 67, 0.1)',
  },
  wordInfo: {
    flex: 1,
  },
  wordText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#754843',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  phoneticText: {
    fontSize: 18,
    color: '#EB8760',
    fontWeight: '500',
    fontStyle: 'italic',
  },
  audioButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(117, 72, 67, 0.1)',
  },
  meaningSection: {
    marginBottom: 28,
  },
  meaningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  partOfSpeechContainer: {
    backgroundColor: 'rgba(117, 72, 67, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  partOfSpeechText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#754843',
    fontStyle: 'italic',
    textTransform: 'capitalize',
  },
  meaningDivider: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(117, 72, 67, 0.1)',
    marginLeft: 12,
  },
  definitionsContainer: {
    marginBottom: 20,
  },
  definitionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 16,
  },
  definitionItem: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  definitionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EB8760',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  definitionNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  definitionContent: {
    flex: 1,
  },
  definitionText: {
    fontSize: 16,
    color: '#754843',
    lineHeight: 22,
    marginBottom: 8,
  },
  exampleContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 231, 217, 0.5)',
  },
  exampleText: {
    flex: 1,
    fontSize: 14,
    color: '#754843',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  synonymsContainer: {
    marginTop: 8,
  },
  synonymsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 12,
  },
  synonymsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  synonymChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(117, 72, 67, 0.1)',
  },
  synonymText: {
    fontSize: 12,
    color: '#754843',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 80,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 25,
    backgroundColor: '#f8e2c3ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#754843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#754843',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#b89a96ff',
    textAlign: 'center',
    lineHeight: 22,
  },
});