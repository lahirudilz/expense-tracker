import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  Dialog,
  Divider,
  HelperText,
  Icon,
  Portal,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { updateCurrentUser } from '@/api/auth';
import { UpdateProfileSchema, type UpdateProfileFormValues } from '@/features/auth/schemas';
import { useBackendHealth } from '@/features/system/useBackendHealth';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore, type ThemeMode } from '@/store/themeStore';

export default function AuthenticatedHomeScreen() {
  const theme = useTheme();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);

  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const { data: health, isFetching: checkingHealth, refetch } = useBackendHealth();

  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      currencyCode: user?.currencyCode ?? 'LKR',
      timezone: user?.timezone ?? 'Asia/Colombo',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName,
        currencyCode: user.currencyCode,
        timezone: user.timezone,
      });
    }
  }, [user, reset]);

  const onSaveProfile = async (values: UpdateProfileFormValues) => {
    setSaveMessage(null);
    setSaveError(null);
    try {
      const updated = await updateCurrentUser(values);
      setUser(updated);
      setSaveMessage('Profile updated.');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg = (err.response?.data as { message?: string } | undefined)?.message;
        setSaveError(msg ?? 'Failed to update profile.');
      } else {
        setSaveError('Failed to update profile.');
      }
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
              {user ? `Hello, ${user.fullName}` : 'Expense Tracker'}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {user?.email} · Authenticated via SecureStore JWT
            </Text>
          </View>
          <Chip
            compact
            icon="check-decagram-outline"
            style={{ backgroundColor: theme.colors.primaryContainer }}
            textStyle={{ color: theme.colors.onPrimaryContainer }}
          >
            {user?.currencyCode ?? 'LKR'}
          </Chip>
        </View>

        <Card mode="outlined" style={styles.card}>
          <Card.Title
            title="Profile & Regional Settings"
            subtitle="GET / PUT /api/v1/users/me"
            left={(props) => <Icon {...props} source="account-cog-outline" />}
          />
          <Card.Content style={styles.form}>
            {saveMessage ? (
              <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
                {saveMessage}
              </Text>
            ) : null}
            {saveError ? (
              <Text variant="bodySmall" style={{ color: theme.colors.error }}>
                {saveError}
              </Text>
            ) : null}

            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <TextInput
                    label="Full Name"
                    mode="outlined"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={!!errors.fullName}
                  />
                  {errors.fullName ? (
                    <HelperText type="error">{errors.fullName.message}</HelperText>
                  ) : null}
                </View>
              )}
            />

            <Controller
              control={control}
              name="currencyCode"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <TextInput
                    label="Default Currency (ISO 4217)"
                    mode="outlined"
                    autoCapitalize="characters"
                    maxLength={3}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={!!errors.currencyCode}
                  />
                  {errors.currencyCode ? (
                    <HelperText type="error">{errors.currencyCode.message}</HelperText>
                  ) : null}
                </View>
              )}
            />

            <Controller
              control={control}
              name="timezone"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <TextInput
                    label="Timezone (IANA)"
                    mode="outlined"
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={!!errors.timezone}
                  />
                  {errors.timezone ? (
                    <HelperText type="error">{errors.timezone.message}</HelperText>
                  ) : null}
                </View>
              )}
            />

            <Button
              mode="contained"
              onPress={() => void handleSubmit(onSaveProfile)()}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              Save Profile
            </Button>
          </Card.Content>
        </Card>

        <Card mode="outlined" style={styles.card}>
          <Card.Title
            title="API & Database Health"
            subtitle={health ? `${health.status} · PostgreSQL ${health.database}` : 'Checking...'}
            left={(props) => <Icon {...props} source="server-network" />}
            right={() => (
              <Button compact loading={checkingHealth} onPress={() => void refetch()}>
                Refresh
              </Button>
            )}
          />
          <Divider />
          <Card.Content style={styles.appearanceContent}>
            <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Appearance
            </Text>
            <SegmentedButtons
              value={mode}
              onValueChange={(value) => setMode(value as ThemeMode)}
              buttons={[
                { value: 'system', label: 'System' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          icon="logout"
          textColor={theme.colors.error}
          onPress={() => setLogoutDialogVisible(true)}
        >
          Sign Out
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={logoutDialogVisible} onDismiss={() => setLogoutDialogVisible(false)}>
          <Dialog.Title>Sign out?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              This will revoke your refresh token and remove saved credentials from SecureStore.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLogoutDialogVisible(false)}>Cancel</Button>
            <Button
              textColor={theme.colors.error}
              onPress={() => {
                setLogoutDialogVisible(false);
                void logout();
              }}
            >
              Sign Out
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 20, gap: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  title: { fontWeight: '700' },
  card: { borderRadius: 16 },
  form: { gap: 10 },
  appearanceContent: { gap: 10, paddingTop: 12 },
});
