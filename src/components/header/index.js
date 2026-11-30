import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Entypo, MaterialIcons } from '@expo/vector-icons';
import { styles } from './styles';

export function Header({ navigation, onIniciarCaminhada }) {
  return (
    <View style={styles.headerContainer}>

      <View style={styles.leftContainer}>
        {navigation && (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>JanuTour</Text>
      </View>

      {onIniciarCaminhada && (
        <TouchableOpacity
          style={styles.startWalkButton}
          onPress={onIniciarCaminhada}
          activeOpacity={0.8}
        >
          <MaterialIcons name="directions-walk" size={16} color="#1C2B40" />
          <Text style={styles.startWalkButtonText}>Iniciar caminhada</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}