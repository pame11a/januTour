import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ImageBackground, Image, Animated, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import Mapbox from '@rnmapbox/maps';
import { getCachedRoute, fetchAndCacheRoute } from '../../services/routeCache';

// Importando os pontos de interesse e o Token do Mapbox
import { POINTS_OF_INTEREST, MAPBOX_TOKEN } from '../../config/constants';
import { styles } from './styles';
import { FooterIF } from '../../components/FooterIF';

export default function PreviaRotaScreen({ route, navigation }) {
  const { rotaSelecionada } = route.params || {};
  const [isResumoOpen, setIsResumoOpen] = useState(false);
  
  const [fullRouteCoordinates, setFullRouteCoordinates] = useState([]);

  // Para guardar a distância e duração reais da API
  const [distanciaCalculada, setDistanciaCalculada] = useState('Calculando...');
  const [duracaoCalculada, setDuracaoCalculada] = useState(rotaSelecionada?.duration|| 'Calculando...');

  const [showMapOverlay, setShowMapOverlay] = useState(true);
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const mapRevealedRef = useRef(false);

  const insets = useSafeAreaInsets();

  const revealMap = () => {
    if (mapRevealedRef.current) return;
    mapRevealedRef.current = true;
    Animated.timing(overlayOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowMapOverlay(false));
  };

  useEffect(() => {
    const fallbackTimer = setTimeout(revealMap, 2500);
    return () => clearTimeout(fallbackTimer);
  }, []);

  const routePoints = useMemo(() => {
    if (!rotaSelecionada || !rotaSelecionada.sequence) return [];
    return rotaSelecionada.sequence
      .map(id => POINTS_OF_INTEREST.find(p => p.id === id))
      .filter(Boolean);
  }, [rotaSelecionada]);

  const statsImoveis = useMemo(() => {
    const counts = { colonial: 0, regional: 0, ecletico: 0, protomoderno: 0, moderno: 0, naoTombado: 0 };

    routePoints.forEach(ponto => {
      if (ponto.type && (ponto.type.toLowerCase().includes('não tombado') || ponto.type.toLowerCase().includes('nao tombado'))) {
        counts.naoTombado++;
      } else if (ponto.type) {
        // Padroniza para letras minúsculas para evitar erros de digitação
        const tipo = ponto.type.toLowerCase();

        if (tipo.includes('colonial')) counts.colonial++;
        if (tipo.includes('regional')) counts.regional++;
        if (tipo.includes('eclético') || tipo.includes('ecletico')) counts.ecletico++;
        // Garante que não vai contar 'protomoderno' como 'moderno' duas vezes
        if (tipo.includes('protomoderno')) {
          counts.protomoderno++;
        } else if (tipo.includes('moderno')) {
          counts.moderno++;
        }
      }
    });

    return counts;
  }, [routePoints]);

  const mapCameraConfig = useMemo(() => {
    if (routePoints.length === 0) return null;

    if (routePoints.length === 1) {
      return {
        centerCoordinate: [routePoints[0].longitude, routePoints[0].latitude],
        zoomLevel: 16
      };
    }

    const lats = routePoints.map(p => p.latitude);
    const lngs = routePoints.map(p => p.longitude);

    return {
      bounds: {
        ne: [Math.max(...lngs), Math.max(...lats)],
        sw: [Math.min(...lngs), Math.min(...lats)],
        paddingTop: 40,
        paddingBottom: 40,
        paddingLeft: 40,
        paddingRight: 40,
      }
    };
  }, [routePoints]);

  useEffect(() => {
    const loadRoute = async () => {
      if (!routePoints || routePoints.length < 2) {
        setDistanciaCalculada('-');
        setDuracaoCalculada('-');
        return;
      }

      const cached = getCachedRoute(rotaSelecionada?.id);
      const result = cached || await fetchAndCacheRoute(rotaSelecionada);

      if (result) {
        setFullRouteCoordinates(result.coordinates);
        setDistanciaCalculada(result.distance);
        if (!rotaSelecionada?.duration) {
          setDuracaoCalculada(result.duration);
        }
      } else {
        setDistanciaCalculada('Erro');
        setDuracaoCalculada('Erro');
      }
    };

    loadRoute();
  }, [routePoints, rotaSelecionada]);

  const handleIniciarCaminhada = () => {
    if (rotaSelecionada) {
      navigation.navigate('Mapa', { rotaSelecionada, modo: 'tour' });
    }
  };

  const handleExplorarRota = () => {
    if (rotaSelecionada) {
      navigation.navigate('Mapa', { rotaSelecionada, modo: 'autonomo' });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ExpoStatusBar style="dark" backgroundColor="transparent" translucent={true} />

      <ImageBackground
        source={require('../../../assets/pattern.png')}
        style={styles.previaBg}
        resizeMode="repeat"
        imageStyle={{ opacity: 0.5 }}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20 }]}
          showsVerticalScrollIndicator={false}
        >

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 15 }}>
            <TouchableOpacity
              style={[styles.backButton, { marginBottom: 0 }]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <MaterialIcons name="arrow-back" size={24} color="#1C2B40" />
              <Text style={styles.backButtonText}>Voltar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.titleContainer}>
            <Text style={styles.title}>{rotaSelecionada?.title || 'Trajeto Núcleo Histórico'}</Text>
          </View>

          <View style={styles.mapContainer}>
            <Mapbox.MapView
              style={styles.map}
              styleURL={Mapbox.StyleURL.Street}
              compassEnabled={false}
              logoEnabled={false}
              attributionEnabled={false}
              scrollEnabled={false}
              zoomEnabled={false}
              pitchEnabled={false}
              onDidFinishLoadingMap={revealMap}
            >
              {mapCameraConfig && (
                <Mapbox.Camera
                  {...mapCameraConfig}
                  animationMode="moveTo"
                  animationDuration={0}
                />
              )}

              {fullRouteCoordinates.length > 0 && (
                <Mapbox.ShapeSource
                  id="previaRouteSource"
                  shape={{
                    type: 'Feature',
                    geometry: { type: 'LineString', coordinates: fullRouteCoordinates }
                  }}
                >
                  <Mapbox.LineLayer
                    id="previaRouteLayer"
                    style={{
                      lineColor: '#0077b6',
                      lineWidth: 4,
                      lineOpacity: 0.7,
                      lineJoin: 'round',
                      lineCap: 'round'
                    }}
                  />
                </Mapbox.ShapeSource>
              )}

              {routePoints.map((point, index) => {
                const isStart = index === 0;
                const isEnd = index === routePoints.length - 1;

                return (
                  <Mapbox.PointAnnotation
                    key={`previa-${point.id}`}
                    id={`previa-${point.id}`}
                    coordinate={[point.longitude, point.latitude]}
                  >
                    {isStart ? (
                      <View style={[styles.marker, styles.markerStart]}>
                        <FontAwesome5 name="flag" size={10} color="#FFF" />
                      </View>
                    ) : isEnd ? (
                      <View style={[styles.marker, styles.markerEnd]}>
                        <FontAwesome5 name="flag-checkered" size={10} color="#FFF" />
                      </View>
                    ) : (
                      <View style={styles.markerNormal} />
                    )}
                  </Mapbox.PointAnnotation>
                );
              })}
            </Mapbox.MapView>

            {showMapOverlay && (
              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFillObject,
                  {
                    backgroundColor: '#E8EEF5',
                    justifyContent: 'center',
                    alignItems: 'center',
                    opacity: overlayOpacity,
                  },
                ]}
              >
                <ActivityIndicator size="small" color="#1C2B40" />
              </Animated.View>
            )}
          </View>

          <TouchableOpacity 
            style={[styles.startButton, { marginBottom: 4 }]} 
            onPress={handleIniciarCaminhada} 
            activeOpacity={0.8}
          >
            <FontAwesome5 name="location-arrow" size={18} color="#FFF" />
            <Text style={styles.startButtonText}>Iniciar caminhada</Text>
          </TouchableOpacity>

          <Text style={{
            fontSize: 12,
            color: '#5A6778',
            textAlign: 'center',
            paddingHorizontal: 6,
            marginBottom: 12,
          }}>
            Acompanhe o trajeto pelo mapa com alertas ao se aproximar.
          </Text>

          <TouchableOpacity 
            style={[
              styles.startButton, 
              { 
                marginTop: 0, 
                marginBottom: 4,
                paddingVertical: 10,
                backgroundColor: '#F1F5F9',
                borderWidth: 1,
                borderColor: '#CBD5E1',
                elevation: 0,
              }
            ]} 
            onPress={handleExplorarRota} 
            activeOpacity={0.8}
          >
            <MaterialIcons name="touch-app" size={18} color="#334155" />
            <Text style={[styles.startButtonText, { color: '#334155', fontSize: 15 }]}>
              Explorar rota
            </Text>
          </TouchableOpacity>

          <Text style={{
            fontSize: 12,
            color: '#5A6778',
            textAlign: 'center',
            paddingHorizontal: 6,
            marginBottom: 18,
          }}>
            Veja as mesmas fotos, histórias e áudios do passeio, sem precisar caminhar.
          </Text>

          <View style={styles.accordionContainer}>
            <TouchableOpacity
              style={styles.accordionHeader}
              activeOpacity={0.7}
              onPress={() => setIsResumoOpen(!isResumoOpen)}
            >
              <Text style={styles.accordionTitle}>Resumo:</Text>
              <MaterialIcons
                name={isResumoOpen ? "expand-less" : "expand-more"}
                size={26}
                color="#1C2B40"
              />
            </TouchableOpacity>

            {isResumoOpen && (
              <View style={styles.accordionContent}>
                <Text style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Distância: </Text>
                  {distanciaCalculada}
                </Text>

                <Text style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Duração estimada: </Text>
                  {duracaoCalculada}
                </Text>

                <Text style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Quantidade de Imóveis: </Text>
                  {routePoints.length}
                </Text>

                <Text style={[styles.summaryLabel, { marginTop: 10, marginBottom: 5 }]}>
                  Imóveis por tipo:
                </Text>

                <Text style={styles.summaryText}>- Colonial: {statsImoveis.colonial}</Text>
                <Text style={styles.summaryText}>- Regional: {statsImoveis.regional}</Text>
                <Text style={styles.summaryText}>- Eclético: {statsImoveis.ecletico}</Text>
                <Text style={styles.summaryText}>- Protomoderno: {statsImoveis.protomoderno}</Text>
                <Text style={styles.summaryText}>- Moderno: {statsImoveis.moderno}</Text>
                <Text style={styles.summaryText}>- Não Tombado: {statsImoveis.naoTombado}</Text>
              </View>
            )}
          </View>

          <FooterIF/>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}