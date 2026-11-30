import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { FooterIF } from '../../components/FooterIF';
import { preloadAllRoutes } from '../../services/routeCache';

export default function WelcomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const assetsToPreload = [
      require('../../../assets/images/extras/logoIF__horizontal.png'),
      require('../../../assets/images/extras/guiajanu.png'),
      require('../../../assets/images/extras/thalles.jpeg'),
      require('../../../assets/images/extras/pamella.jpeg'),
    ];

    assetsToPreload.forEach((asset) => {
      const resolved = Image.resolveAssetSource(asset);
      if (resolved?.uri) {
        Image.prefetch(resolved.uri).catch(() => {});
      }
    });

    preloadAllRoutes();
  }, []);

  return (
    <View style={[styles.container, { paddingTop: 0, paddingBottom: 0, paddingHorizontal: 0 }]}>
      <ExpoStatusBar style="dark" />
      <View style={styles.spotlight} />
      <Image
        source={require('../../../assets/pattern.png')}
        style={styles.pattern}
        resizeMode="repeat"
      />

      <ScrollView
        style={{ width: '100%' }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: insets.top + 12,
          paddingBottom: Math.max(insets.bottom, 16),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: 'center', width: '100%' }}>
          <View style={[styles.logoShadowContainer, { marginBottom: 8 }]}>
            <View style={styles.logoRoundWrapper}>
              <Image
                source={require('../../../assets/logo.png')}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
          </View>

          <View style={[styles.textContainer, { marginBottom: 12 }]}>
            <Text style={styles.title}>JanuTour</Text>

            <Text style={styles.subtitle}>
              O que é o app Janu Tour?
            </Text>

            <Text style={styles.bodyText}>
              O Janu Tour é um aplicativo desenvolvido para turistas e interessados em explorar o Centro Histórico de Januária. A proposta é oferecer uma experiência guiada que permita ao usuário conhecer, de forma acessível e envolvente, o rico patrimônio arquitetônico da cidade, cuja preservação contribui para contar a história e a identidade cultural do município.
            </Text>

            <Text style={styles.bodyText}>
              Em 2024, o Centro Histórico de Januária foi oficialmente tombado pelo Instituto Estadual do Patrimônio Histórico e Artístico de Minas Gerais (IEPHA-MG), reconhecendo seu valor histórico, cultural e arquitetônico.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, { marginTop: 4 }]}
            onPress={() => navigation.navigate('Menu')}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>ENTRAR</Text>
          </TouchableOpacity>
        </View>

        <FooterIF
          style={{
            marginTop: 12,
            marginBottom: 0,
          }}
        />
      </ScrollView>
    </View>
  );
}