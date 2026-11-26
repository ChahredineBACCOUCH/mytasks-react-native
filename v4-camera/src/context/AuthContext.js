// =====================================================================
//  L'UTILISATEUR CONNECTÉ (version 4)
// =====================================================================
//  Comme TasksContext, ce Context est partagé par tous les écrans :
//     const { user, users, login, register, logout, userName } = useAuth();
//
//  - user  : l'utilisateur connecté { id, username, name } (ou null)
//  - users : tous les comptes (pour choisir les observateurs)
//
//  La session est gardée sur le téléphone (clé "currentUser") : on reste
//  connecté après avoir fermé l'appli, même sans Internet.
//  Les comptes sont sur le serveur : GET /users, POST /users.

import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../storage/apiStore';
import { checkRegistration, cleanUsername, hashPassword, publicUser } from '../services/auth';
import { cancelAllReminders } from '../services/notifications';

const SESSION_KEY = 'currentUser';
const USERS_KEY = 'usersCache'; // copie locale de la liste des comptes

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // l'utilisateur connecté
  const [users, setUsers] = useState([]); // tous les comptes
  const [ready, setReady] = useState(false); // false pendant la lecture de la session

  // Au démarrage : on relit la session et la liste des comptes gardées
  useEffect(() => {
    (async () => {
      const session = await AsyncStorage.getItem(SESSION_KEY);
      if (session) setUser(JSON.parse(session));
      const cache = await AsyncStorage.getItem(USERS_KEY);
      if (cache) setUsers(JSON.parse(cache));
      setReady(true);
      refreshUsers(); // puis on met la liste à jour depuis le serveur
    })();
  }, []);

  // Recharge la liste des comptes (sans les empreintes de mot de passe)
  async function refreshUsers() {
    try {
      const list = (await api.getUsers()).map(publicUser);
      setUsers(list);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(list));
    } catch {
      // serveur injoignable : on garde la copie locale
    }
  }

  async function openSession(account) {
    const me = publicUser(account);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(me));
    setUser(me);
    refreshUsers();
  }

  // Connexion. Lance une erreur avec un message clair si ça échoue.
  async function login(username, password) {
    const id = cleanUsername(username);
    const account = await api.findUser(id);
    if (!account) throw new Error('Identifiant inconnu.');
    if ((await hashPassword(id, password)) !== account.passwordHash) {
      throw new Error('Mot de passe incorrect.');
    }
    await openSession(account);
  }

  // Inscription : vérifie le formulaire, crée le compte, puis connecte.
  async function register(name, username, password, confirm) {
    const problem = checkRegistration(name, username, password, confirm);
    if (problem) throw new Error(problem);

    const id = cleanUsername(username);
    if (await api.findUser(id)) throw new Error('Cet identifiant est déjà pris.');

    const account = {
      id: Date.now().toString(),
      username: id,
      name: name.trim(),
      passwordHash: await hashPassword(id, password),
      createdAt: new Date().toISOString(),
    };
    await api.createUser(account);
    await openSession(account);
  }

  async function logout() {
    await cancelAllReminders(); // les rappels de ce compte ne concernent plus ce téléphone
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  // id -> nom affiché. Les anciennes tâches gardaient des noms : on les rend tels quels.
  function userName(id) {
    const found = users.find((u) => u.id === id);
    return found ? found.name : id;
  }

  return (
    <AuthContext.Provider value={{ user, users, ready, login, register, logout, refreshUsers, userName }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
