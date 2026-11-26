// =====================================================================
//  L'ÉTAT GLOBAL DES TÂCHES (Partie 2 : useState)
// =====================================================================
//  Un "Context" permet de partager les tâches avec TOUS les écrans,
//  sans devoir les passer en props d'écran en écran.
//
//  Dans n'importe quel écran on écrit :
//     const { tasks, addTask } = useTasks();
//
//  Version 4 : gestion des utilisateurs
//   - chaque tâche a un propriétaire (ownerId) et des observateurs (ids)
//   - "tasks" ne contient que les tâches que JE peux voir :
//     celles dont je suis propriétaire ou observateur
//   - seul le propriétaire peut modifier ou supprimer (isOwner)

import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import * as storage from '../storage/syncStore'; // Version 4 : local + sync (comme la v3)
import { cancelReminder, scheduleReminder, syncReminders } from '../services/notifications';
import { useAuth } from './AuthContext';

const TasksContext = createContext();

export function TasksProvider({ children }) {
  const { user } = useAuth();
  const [allTasks, setAllTasks] = useState([]); // TOUTES les tâches du téléphone
  const [loading, setLoading] = useState(true); // true pendant le chargement

  // ----- Version 4 : les droits -----
  // Une ancienne tâche sans propriétaire reste visible et modifiable par tous.
  function isOwner(task) {
    return !task.ownerId || (user != null && task.ownerId === user.id);
  }
  function isObserver(task) {
    return user != null && (task.observers || []).includes(user.id);
  }
  function canSee(task) {
    return user != null && (isOwner(task) || isObserver(task));
  }

  const tasks = allTasks.filter(canSee); // ce que voient les écrans

  // Au démarrage de l'appli : on charge les tâches (une seule fois)
  useEffect(() => {
    loadTasks();
  }, []);

  // Version 4 : programmer les rappels des tâches que je vois
  // (quand je me connecte, ou quand la liste change)
  useEffect(() => {
    if (user) syncReminders(tasks);
  }, [user?.id, allTasks]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadTasks() {
    setLoading(true);
    try {
      const data = await storage.getTasks();
      setAllTasks(data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les tâches.\n' + error.message);
    }
    setLoading(false);
  }

  // Ajouter une tâche. Retourne true si ça a marché.
  // data = { title, description, priority, image, files, reminder, location, observers }
  async function addTask(data) {
    const newTask = {
      id: Date.now().toString(), // un identifiant unique simple
      title: data.title,
      description: data.description,
      priority: data.priority,
      status: 'a_faire',
      createdAt: new Date().toISOString(),
      // ----- Version 4 -----
      ownerId: user.id, // le propriétaire = l'utilisateur connecté
      image: data.image || null, // photo en base64
      files: data.files || [], // [{ id, name, mimeType, size }] (contenu sur le serveur)
      reminder: data.reminder || null, // date ISO du rappel
      location: data.location || null, // { latitude, longitude, label, radius }
      observers: data.observers || [], // ids des utilisateurs observateurs
    };

    try {
      await storage.addTask(newTask);
      // prev = la liste la plus récente (plus sûr que "allTasks" si deux ajouts se suivent)
      setAllTasks((prev) => [...prev, newTask]);
      scheduleReminder(newTask); // Version 4 : notification à la date du rappel
      return true;
    } catch (error) {
      Alert.alert('Erreur', "La tâche n'a pas été ajoutée.\n" + error.message);
      return false;
    }
  }

  // Modifier une tâche. Retourne true si ça a marché.
  async function updateTask(task) {
    try {
      await storage.updateTask(task);
      setAllTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
      // Version 4 : reprogrammer le rappel, ou l'annuler si je ne vois plus la tâche
      if (canSee(task)) scheduleReminder(task);
      else cancelReminder(task.id);
      return true;
    } catch (error) {
      Alert.alert('Erreur', "La tâche n'a pas été modifiée.\n" + error.message);
      return false;
    }
  }

  // Supprimer une tâche. Retourne true si ça a marché.
  async function deleteTask(id) {
    try {
      await storage.deleteTask(id);
      setAllTasks((prev) => prev.filter((t) => t.id !== id));
      cancelReminder(id); // Version 4 : plus de rappel pour une tâche supprimée
      return true;
    } catch (error) {
      Alert.alert('Erreur', "La tâche n'a pas été supprimée.\n" + error.message);
      return false;
    }
  }

  // Trouver une tâche (que je peux voir) avec son id
  function getTask(id) {
    return tasks.find((t) => t.id === id);
  }

  return (
    <TasksContext.Provider
      value={{ tasks, loading, loadTasks, addTask, updateTask, deleteTask, getTask, isOwner, isObserver }}
    >
      {children}
    </TasksContext.Provider>
  );
}

// Raccourci pour utiliser le Context dans un écran
export function useTasks() {
  return useContext(TasksContext);
}
