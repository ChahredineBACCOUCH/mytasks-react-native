// Écran Profil : mon compte + changements en attente + synchronisation.

import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TasksContext';
import { notifyNow } from '../services/notifications';
import { countPending } from '../storage/syncStore';
import { COLORS } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { tasks, loadTasks, isOwner } = useTasks();
  const { user, users, logout } = useAuth(); // Version 4 : le compte connecté
  const [pending, setPending] = useState(0); // changements pas encore envoyés

  // À chaque fois qu'on ouvre cet écran, on recompte les changements en attente
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', refreshPending);
    return unsubscribe;
  }, [navigation]);

  async function refreshPending() {
    setPending(await countPending());
  }

  async function handleSync() {
    await loadTasks(); // loadTasks envoie les changements puis récupère la liste
    await refreshPending();
  }

  function confirmLogout() {
    Alert.alert('Déconnexion', 'Veux-tu te déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: logout },
    ]);
  }

  const mine = tasks.filter(isOwner).length; // tâches dont je suis propriétaire

  return (
    <ScrollView style={styles.container}>
      {/* Version 4 : le compte connecté */}
      <Text style={styles.label}>Connecté en tant que</Text>
      <Text style={styles.value}>
        {user.name} <Text style={styles.username}>@{user.username}</Text>
      </Text>

      <Text style={styles.label}>Mes tâches / tâches que je suis</Text>
      <Text style={styles.value}>
        {mine} / {tasks.length - mine}
      </Text>

      <Text style={styles.label}>Comptes sur le serveur</Text>
      <Text style={styles.value}>{users.length}</Text>

      <Text style={styles.label}>Stockage utilisé</Text>
      <Text style={styles.value}>Version 4 : local + sync, comptes, caméra, fichiers, rappels, commentaires</Text>

      <Text style={styles.label}>Serveur</Text>
      <Text style={styles.value}>{API_URL}</Text>

      <Text style={styles.label}>Changements pas encore envoyés</Text>
      <Text style={styles.value}>{pending}</Text>

      <Pressable style={styles.button} onPress={handleSync}>
        <Text style={styles.buttonText}>Synchroniser maintenant</Text>
      </Pressable>

      {/* Version 4 : vérifier que les notifications marchent */}
      <Pressable
        style={[styles.button, styles.outline]}
        onPress={() => notifyNow('🔔 Test', 'Les notifications de MyTasks marchent !')}
      >
        <Text style={[styles.buttonText, { color: COLORS.primary }]}>Tester une notification</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.logout]} onPress={confirmLogout}>
        <Text style={styles.buttonText}>Se déconnecter</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: COLORS.background,
  },
  label: {
    color: COLORS.grey,
    marginTop: 16,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 4,
  },
  username: {
    fontWeight: 'normal',
    color: COLORS.grey,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  outline: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginTop: 12,
  },
  logout: {
    backgroundColor: COLORS.danger,
    marginTop: 12,
    marginBottom: 40,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
});
