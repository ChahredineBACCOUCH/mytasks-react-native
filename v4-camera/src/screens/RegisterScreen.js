// Écran d'inscription (version 4) : créer un compte puis être connecté.

import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import { authStyles as styles } from './LoginScreen';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setError('');
    setLoading(true);
    try {
      await register(name, username, password, confirm);
      // Compte créé et connecté : AppNavigator affiche les onglets
    } catch (e) {
      setError(e.message === 'Aborted' ? 'Serveur injoignable.' : e.message);
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>Ton nom est affiché sur tes tâches et tes commentaires.</Text>

      <Text style={styles.label}>Nom affiché</Text>
      <TextInput style={styles.input} placeholder="ex. Sara Ben Ali" value={name} onChangeText={setName} />

      <Text style={styles.label}>Identifiant (pour se connecter)</Text>
      <TextInput
        style={styles.input}
        placeholder="ex. sara"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.label}>Mot de passe (4 caractères minimum)</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

      <Text style={styles.label}>Confirmer le mot de passe</Text>
      <TextInput
        style={styles.input}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        onSubmitEditing={handleRegister}
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Créer mon compte</Text>}
      </Pressable>
    </ScrollView>
  );
}
