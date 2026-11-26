// Point de départ de l'application.
//  - AuthProvider  : (version 4) l'utilisateur connecté et la liste des comptes
//  - TasksProvider : partage les tâches avec tous les écrans
//  - AppNavigator  : gère les écrans et la navigation
//  - Watchers      : (version 4) rappels de lieu, nouveaux commentaires,
//                    clic sur une notification (seulement si connecté)

import { StatusBar } from 'expo-status-bar';
import Watchers from './src/components/Watchers';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { TasksProvider } from './src/context/TasksContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <TasksProvider>
        <Main />
        <StatusBar style="dark" />
      </TasksProvider>
    </AuthProvider>
  );
}

function Main() {
  const { user } = useAuth();
  return (
    <>
      <AppNavigator />
      {/* key : on recrée les surveillants quand on change de compte */}
      {user && <Watchers key={user.id} />}
    </>
  );
}
