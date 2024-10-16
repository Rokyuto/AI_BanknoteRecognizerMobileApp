import React from 'react';
import { View, Button, Image, StyleSheet, Linking, Platform } from 'react-native';
import { HelloWave } from '@/components/HelloWave';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import * as Speech from 'expo-speech'; // Importing speech
import translations from "@/scripts/translations"
import { useLanguage } from '@/context/languageContext'; // Language Context

export default function HomeScreen() {
  //const [language, setLanguage] = useState<'en' | 'bg'>('en'); // App Language State (Default is English)
  // Function to handle language change
  const { language, setLanguage } = useLanguage();
  const handleLanguageChange = (lang: 'en' | 'bg') => {
    setLanguage(lang);
    const languageMessage = translations[lang].languageSet
    Speech.speak(languageMessage, { language: lang });
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={<Image source={require('@/assets/images/prediction-home-image.jpg')} style={styles.headerImage} />}
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">{translations[language].greeting}</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedView>
        <ThemedText>
          {language === 'en' ? 'A am ' : 'Аз съм '}
          <ThemedText type="defaultSemiBold">Rokyuto</ThemedText>, {language === 'en' ? 'and I am really happy to see that You are using my service.' : 'и наистина се радвам да видя, че използвате моята услуга.'}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">{translations[language].descriptionTitle}</ThemedText>
        <ThemedText>{translations[language].description}</ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">{translations[language].howItWorksTitle}</ThemedText>
        <ThemedText>{translations[language].howItWorks}</ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">{translations[language].feedbackTitle}</ThemedText>
        <ThemedText>
          {translations[language].feedback}{' '}
          <ThemedText type="defaultSemiBold" style={{ color: '#89CFF0' }} onPress={() => Linking.openURL('mailto:rokyuto@gmail.com?subject=' + translations[language].feedbackLink)}>
            {translations[language].feedbackLink}
          </ThemedText>.
        </ThemedText>
      </ThemedView>

      {/* Language Selection Buttons */}
      <View style={styles.languageButtonsContainer}>
        <Button title="English" onPress={() => handleLanguageChange('en')} color={language === 'en' ? '#005f73' : '#00bfff'} />
        <Button title="Български" onPress={() => handleLanguageChange('bg')} color={language === 'bg' ? '#005f73' : '#00bfff'} />
      </View>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  headerImage: {
    height: '100%',
    width: '100%',
    position: 'absolute',
  },
  languageButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 5,
  },
});
