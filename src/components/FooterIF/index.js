import React from 'react';
import { View, Text, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function FooterIF({ style }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 24,
          marginBottom: Math.max(insets.bottom, 16) + 8,
          gap: 8,
        },
        style,
      ]}
    >
      <Text style={{ fontSize: 11, color: '#1C2B40', fontWeight: '500' }}>
        Desenvolvido por:
      </Text>
      <Image
        source={require('../../../assets/images/extras/logoIF_horizontalColorida.png')}
        style={{ width: 105, height: 34 }}
        resizeMode="contain"
      />
    </View>
  );
}