// Écran de connexion (version 4).
// Affiché tant que personne n'est connecté (voir AppNavigator.js).

import { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      // Connecté : AppNavigator affiche automatiquement les onglets
    } catch (e) {
      setError(e.message === 'Aborted' ? 'Serveur injoignable.' : e.message);
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>MyTasks</Text>
      <Text style={styles.subtitle}>Connecte-toi pour retrouver tes tâches</Text>

      <Text style={styles.label}>Identifiant</Text>
      <TextInput
        style={styles.input}
        placeholder="ex. sara"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.label}>Mot de passe</Text>
      <TextInput
        style={styles.input}
        placeholder="••••"
        value={password}
        onChangeText={setPassword}
        secureTextEntry // cache les caractères
        onSubmitEditing={handleLogin}
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Se connecter</Text>}
      </Pressable>

      <Pressable onPress={() => navigation.navigate('Inscription')}>
        <Text style={styles.link}>Pas encore de compte ? Créer un compte</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

export const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.primary,
  },
  subtitle: {
    textAlign: 'center',
    color: COLORS.grey,
    marginTop: 6,
    marginBottom: 24,
  },
  label: {
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
  },
  error: {
    color: COLORS.danger,
    marginTop: 12,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  link: {
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 18,
    fontWeight: '600',
  },
});

const styles = authStyles;
