import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '@screens/HomeScreen';
import LoginScreen from '@screens/LoginScreen';
import React from 'react';


const Stack = createNativeStackNavigator();

const AppNavigator = ({ isAuthed }: { isAuthed: boolean }) => (
    <NavigationContainer key={isAuthed ? 'authed' : 'unauthed'}>
      { isAuthed ? (
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} />
        </Stack.Navigator>
      ): (
        <Stack.Navigator>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
);

export default AppNavigator;


