import { useLoginMutation } from '@api/authApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useDispatch } from 'react-redux';
import { setToken } from '../slices/authSlice';

const LoginScreen = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [login, {isLoading, error}] = useLoginMutation();
    const [userName, setUserName] = React.useState('');
    const [password, setPassword] = React.useState('');

    const isDisabled = useMemo(() => {
        return !userName.trim() || !password.trim();
    }, [userName, password]);

    const handleSubmit = async () => {
        if(isDisabled||isLoading) return;
        try {
            const response = await login({UserName: userName, Password: password}).unwrap();
            const token = response.token || (response as any).Token; // 兼容后端默认 camelCase
            const userId = response.userId || (response as any).UserId;
            await AsyncStorage.setItem('authToken', token);
            await AsyncStorage.setItem('userId', userId);
            dispatch(setToken(token));
            // navigation.dispatch(CommonActions.reset({index: 0, routes: [{ name: 'Home' as const }]}));
        } catch (err) {
            console.error('Login failed:', err);
        }
    }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>登录</Text>
      <TextInput
        style={styles.input}
        placeholder="用户名"
        autoCapitalize="none"
        value={userName}
        onChangeText={setUserName}
      />
      <TextInput
        style={styles.input}
        placeholder="密码"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity
        style={[styles.button, isDisabled && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={isDisabled || isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>登录</Text>
        )}
      </TouchableOpacity>
      {error ? (
        <Text style={styles.errorText}>登录失败，请检查账号或网络</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 24,
    justifyContent: 'center',
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#1e293b',
    color: '#e2e8f0',
    borderWidth: 1,
    borderColor: '#334155',
  },
  button: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
  },
  buttonDisabled: {
    backgroundColor: '#475569',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  errorText: {
    color: '#fca5a5',
    textAlign: 'center',
  },
});

export default LoginScreen;
