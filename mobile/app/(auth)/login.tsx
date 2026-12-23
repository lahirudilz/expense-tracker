import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, HelperText, Icon, Text, TextInput, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loginUser } from '@/api/auth';
import { LoginSchema, type LoginFormValues } from '@/features/auth/schemas';
import { useAuthStore } from '@/store/authStore';

function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const serverMessage = (error.response?.data as { message?: string } | undefined)?.message;
    if (serverMessage) {
      return serverMessage;
    }
    if (!error.response) {
      return 'Cannot reach the server. Check your Wi-Fi connection and EXPO_PUBLIC_API_URL.';
    }
  }
  return 'Sign in failed. Please try again.';
}

export default function LoginScreen() {
  const theme = useTheme();
  const setSession = useAuthStore((state) => state.setSession);
  const [hidePassword, setHidePassword] = useState(true);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const auth = await loginUser(values);
      await setSession(auth);
    } catch (err) {
      setServerError(extractApiError(err));
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={[styles.iconBadge, { backgroundColor: theme.colors.primaryContainer }]}>
              <Icon source="wallet-outline" size={28} color={theme.colors.onPrimaryContainer} />
            </View>
            <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
              Welcome back
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Sign in to manage your personal income, expenses, and budgets.
            </Text>
          </View>

          <Card mode="outlined" style={styles.card}>
            <Card.Content style={styles.form}>
              {serverError ? (
                <View style={[styles.errorBanner, { backgroundColor: theme.colors.errorContainer }]}>
                  <Text variant="bodySmall" style={{ color: theme.colors.onErrorContainer }}>
                    {serverError}
                  </Text>
                </View>
              ) : null}

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View>
                    <TextInput
                      label="Email"
                      mode="outlined"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.email}
                      accessibilityLabel="Email address"
                    />
                    {errors.email ? (
                      <HelperText type="error">{errors.email.message}</HelperText>
                    ) : null}
                  </View>
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View>
                    <TextInput
                      label="Password"
                      mode="outlined"
                      secureTextEntry={hidePassword}
                      autoCapitalize="none"
                      autoComplete="password"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.password}
                      accessibilityLabel="Password"
                      right={
                        <TextInput.Icon
                          icon={hidePassword ? 'eye-off-outline' : 'eye-outline'}
                          onPress={() => setHidePassword((prev) => !prev)}
                          accessibilityLabel={hidePassword ? 'Show password' : 'Hide password'}
                        />
                      }
                    />
                    {errors.password ? (
                      <HelperText type="error">{errors.password.message}</HelperText>
                    ) : null}
                  </View>
                )}
              />

              <Button
                mode="contained"
                onPress={() => void handleSubmit(onSubmit)()}
                loading={isSubmitting}
                disabled={isSubmitting}
                style={styles.submitButton}
                contentStyle={styles.submitContent}
              >
                Sign In
              </Button>
            </Card.Content>
          </Card>

          <View style={styles.footer}>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              New to Expense Tracker?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <Button mode="text" compact>
                Create Account
              </Button>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 20,
  },
  header: { gap: 8 },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontWeight: '700' },
  card: { borderRadius: 16 },
  form: { gap: 12, paddingTop: 8 },
  errorBanner: { padding: 12, borderRadius: 10 },
  submitButton: { marginTop: 8 },
  submitContent: { minHeight: 48 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
