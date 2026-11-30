import { StyleSheet, Platform} from 'react-native'; 
import { colors } from '../../styles/colors';


export const styles = StyleSheet.create({
  headerContainer: {
    width: '100%', 
    height: 60, 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', 
    paddingHorizontal: 15, 
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12, 
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  logoIfCompleta: {
    width: 65, 
    height: 75,
  },
  logoIfnmg: {
    width: 70, 
    height: 30,
  },
  startWalkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  startWalkButtonText: {
    color: '#1C2B40',
    fontSize: 13,
    fontWeight: 'bold',
  },
});