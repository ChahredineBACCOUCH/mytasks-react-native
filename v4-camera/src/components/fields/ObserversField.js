// Champ "Observateurs" du formulaire (version 4 avec comptes).
// On choisit les observateurs parmi les comptes existants (GET /users).
// Un observateur VOIT la tâche, peut la COMMENTER et reçoit une
// notification quand quelqu'un d'autre la commente. Il ne peut pas la
// modifier ni la supprimer (seul le propriétaire le peut).
//
// Props : value (liste d'ids), onChange(nouvelleListe), ownerId (exclu de la liste)

import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';

export default function ObserversField({ value, onChange, ownerId }) {
  const { users, refreshUsers, userName } = useAuth();

  // Liste des comptes à jour quand le champ s'affiche
  useEffect(() => {
    refreshUsers();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle(id) {
    if (value.includes(id)) onChange(value.filter((x) => x !== id)); // retirer
    else onChange([...value, id]); // ajouter
  }

  const candidates = users.filter((u) => u.id !== ownerId); // pas le propriétaire
  // Anciennes valeurs qui ne sont pas des comptes (ex. un nom tapé en v4 sans comptes)
  const unknown = value.filter((id) => !users.some((u) => u.id === id));

  return (
    <View>
      {candidates.length === 0 && (
        <Text style={styles.hint}>Aucun autre compte pour le moment. Crée un deuxième compte pour tester.</Text>
      )}

      <View style={styles.chips}>
        {candidates.map((u) => {
          const selected = value.includes(u.id);
          return (
            <Pressable key={u.id} style={[styles.chip, selected && styles.selected]} onPress={() => toggle(u.id)}>
              <Ionicons
                name={selected ? 'eye' : 'eye-outline'}
                size={14}
                color={selected ? COLORS.white : COLORS.primary}
              />
              <Text style={[styles.chipText, selected && { color: COLORS.white }]}>
                {u.name} <Text style={styles.username}>@{u.username}</Text>
              </Text>
            </Pressable>
          );
        })}

        {unknown.map((id) => (
          <Pressable key={id} style={[styles.chip, styles.unknown]} onPress={() => toggle(id)}>
            <Text style={styles.chipText}>{userName(id)} (ancien)</Text>
            <Ionicons name="close" size={14} color={COLORS.grey} />
          </Pressable>
        ))}
      </View>
      <Text style={styles.hint}>Touche un nom pour l'ajouter ou le retirer.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  selected: {
    backgroundColor: COLORS.primary,
  },
  unknown: {
    borderColor: COLORS.border,
  },
  chipText: {
    color: COLORS.primary,
  },
  username: {
    fontSize: 11,
    opacity: 0.8,
  },
  hint: {
    color: COLORS.grey,
    fontSize: 12,
    marginTop: 6,
  },
});
