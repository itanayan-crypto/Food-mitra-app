import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import colors from '../theme/colors';
import LoginScreen from '../screens/auth/LoginScreen';
import OtpLoginScreen from '../screens/auth/OtpLoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';

const Stack = createNativeStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="OtpLogin" component={OtpLoginScreen} options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: true, title: '' }} />
    </Stack.Navigator>
  );
}
