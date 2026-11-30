import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet  } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Font from 'expo-font';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { styles as welcomeStyles } from './src/screens/WelcomeScreen/styles';
import {
  MaterialIcons,
  MaterialCommunityIcons,
  Entypo,
  Ionicons,
  FontAwesome5,
} from '@expo/vector-icons';

import WelcomeScreen from './src/screens/WelcomeScreen';
import MapaScreen from './src/screens/MapaScreen';
import MenuScreen from './src/screens/MenuScreen';
import PreviaRotaScreen from './src/screens/PreviaRotaScreen';
import DicasScreen from './src/screens/DicasScreen';
import GuiaScreen from './src/screens/GuiaScreen';
import SobreScreen from './src/screens/SobreScreen';

import Mapbox from '@rnmapbox/maps';
import { MAPBOX_TOKEN } from './src/config/constants';

Mapbox.setAccessToken(MAPBOX_TOKEN);

const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          ...MaterialIcons.font,
          ...MaterialCommunityIcons.font,
          ...Entypo.font,
          ...Ionicons.font,
          ...FontAwesome5.font,
        });
      } catch (e) {
        console.warn('Erro ao carregar fontes:', e);
      } finally {
        setFontsLoaded(true);
      }
    }

    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={[welcomeStyles.container, { paddingTop: 0, paddingBottom: 0, paddingHorizontal: 0 }]}>
        <ExpoStatusBar style="dark" />
        <View style={welcomeStyles.spotlight} />
        <Image
          source={require('./assets/pattern.png')}
          style={welcomeStyles.pattern}
          resizeMode="repeat"
        />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Menu" component={MenuScreen} />
          <Stack.Screen name="Previa" component={PreviaRotaScreen} />
          <Stack.Screen name="Mapa" component={MapaScreen} />
          <Stack.Screen name="Dicas" component={DicasScreen} />
          <Stack.Screen name="Guia" component={GuiaScreen} />
          <Stack.Screen name="Sobre" component={SobreScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}