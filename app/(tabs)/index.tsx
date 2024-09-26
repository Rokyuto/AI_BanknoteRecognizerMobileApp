import { Image, StyleSheet, Linking, Platform } from 'react-native';

import { HelloWave } from '@/components/HelloWave';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function HomeScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage = {<Image source={require('@/assets/images/prediction-home-image.jpg')} style={styles.headerImage}/>}
      >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Hi, dear client!</ThemedText>
        <HelloWave />
      </ThemedView>
      <ThemedView >
        <ThemedText>I am <ThemedText type="defaultSemiBold">Rokyuto</ThemedText>, and I am really happy to see that You are using my service.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">1. Description</ThemedText>
        <ThemedText>This app aims to help people with <ThemedText type="defaultSemiBold">banknote recognition</ThemedText>.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">2. How it works</ThemedText>
        <ThemedText>
          Uses an Artificial Intelligence to recognize <ThemedText type="defaultSemiBold">EUR</ThemedText> and <ThemedText type="defaultSemiBold">BGN</ThemedText> banknotes.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">3. Feedback</ThemedText>
        <ThemedText>
          Feel free to share your thought about the app or give your estimation via <ThemedText type="defaultSemiBold" style={{ color: '#89CFF0' }} onPress={() => Linking.openURL('mailto:rokyuto@gmail.com?subject=Banknoter Recognition App Feedback')}>THIS LINK</ThemedText>.
        </ThemedText>
      </ThemedView>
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
  }
});
