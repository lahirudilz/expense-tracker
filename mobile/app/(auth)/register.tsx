import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, HelperText, Icon, Text, TextInput, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerUser } from '@/api/auth';
import { RegisterSchema, type RegisterFormValues } from '@/features/auth/schemas';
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
  return 'Registration failed. Please try again.';
}

export default function RegisterScreen() {
  const theme = useTheme();
  const setSession = useAuthStore((state) => state.setSession);
  const [hidePassword, setHidePassword] = useState(true);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const auth = await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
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
              <Icon source="account-plus-outline" size={28} color={theme.colors.onPrimaryContainer} />
            </View>
            <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
              Create account
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Personal finance workspace · Default currency LKR (Asia/Colombo).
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
                name="fullName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View>
                    <TextInput
                      label="Full Name"
                      mode="outlined"
                      autoCapitalize="words"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.fullName}
                      accessibilityLabel="Full name"
                    />
                    {errors.fullName ? (
                      <HelperText type="error">{errors.fullName.message}</HelperText>
                    ) : null}
                  </View>
                )}
              />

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

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View>
                    <TextInput
                      label="Confirm Password"
                      mode="outlined"
                      secureTextEntry={hidePassword}
                      autoCapitalize="none"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.confirmPassword}
                      accessibilityLabel="Confirm password"
                    />
                    {errors.confirmPassword ? (
                      <HelperText type="error">{errors.confirmPassword.message}</HelperText>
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
                Create Account
              </Button>
            </Card.Content>
          </Card>

          <View style={styles.footer}>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Already have an account?{' '}
            </Text>
            <Link href="/(auth)/login" asChild>
              <Button mode="text" compact>
                Sign In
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
