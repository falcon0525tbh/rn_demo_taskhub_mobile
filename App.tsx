import AppNavigator from '@navigation/AppNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState, store } from '@store';
import React from 'react';
import { ActivityIndicator, Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider, useDispatch, useSelector } from 'react-redux';
import { setToken } from './src/slices/authSlice';

const AppInner = () => {
  const dispatch = useDispatch();
  const token = useSelector((s: RootState) => s.auth.token);
  const [ready, setIsReady] = React.useState(false);

  React.useEffect(() => {
    (
      async () => {
        const token = await AsyncStorage.getItem('authToken');
        dispatch(setToken(token));
        setIsReady(true);
      }
    )();
  }, [dispatch]);

  if(!ready) return <ActivityIndicator style={{flex: 1}} />;

  return <AppNavigator isAuthed={!!token} />;
};


const App = () => (
<ReduxProvider store={store}>
  <PaperProvider>
    <AppInner />
  </PaperProvider>
</ReduxProvider>
);


export default App;