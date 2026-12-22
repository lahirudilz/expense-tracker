import axios from 'axios';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Chip,
  Divider,
  Icon,
  SegmentedButtons,
  Text,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBackendHealth } from '@/features/system/useBackendHealth';
import { env } from '@/lib/env';
import { useThemeStore, type ThemeMode } from '@/store/themeStore';

function formatErrorMessage(error: Error): string {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return `Server responded with HTTP ${error.response.status}.`;
    }
    if (error.code === 'ECONNABORTED') {
      return 'Connection timed out while contacting the backend.';
    }
    return 'Unable to reach the backend. Confirm the server is running and EXPO_PUBLIC_API_URL uses your PC Wi-Fi IP.';
  }
  return error.message;
}

export default function LandingScreen() {
  const theme = useTheme();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const { data, error, isFetching, isLoading, refetch } = useBackendHealth();

  const isHealthy = data?.status === 'UP' && data?.database === 'UP';
  const statusColor = isHealthy
    ? theme.colors.primary
    : error
      ? theme.colors.error
      : theme.colors.secondary;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: theme.colors.primaryContainer },
            ]}
          >
            <Icon source="wallet-outline" size={28} color={theme.colors.onPrimaryContainer} />
          </View>
          <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
            Expense Tracker
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Phase 1 foundation verified for personal finance tracking (LKR · Asia/Colombo).
          </Text>
        </View>

        <Card mode="outlined" style={styles.card}>
          <Card.Title
            title="Backend Connectivity"
            subtitle="GET /api/v1/health"
            left={(props) => <Icon {...props} source="server-network" color={statusColor} />}
            right={() => (
              <Chip
                compact
                style={[styles.statusChip, { backgroundColor: theme.colors.surfaceVariant }]}
                textStyle={{ color: statusColor, fontWeight: '600' }}
              >
                {isLoading ? 'Checking' : isHealthy ? 'Connected' : 'Offline'}
              </Chip>
            )}
          />
          <Card.Content style={styles.cardContent}>
            <View style={styles.metaRow}>
              <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Configured API URL
              </Text>
              <Text
                variant="bodySmall"
                selectable
                style={[styles.monoValue, { color: theme.colors.onSurface }]}
              >
                {env.apiBaseUrl}
              </Text>
            </View>

            {!env.isApiUrlExplicitlyConfigured && (
              <Text variant="bodySmall" style={{ color: theme.colors.error }}>
                EXPO_PUBLIC_API_URL is not set in mobile/.env; defaulting to localhost. On a
                physical iPhone, configure your PC&apos;s Wi-Fi IPv4 address.
              </Text>
            )}

            <Divider style={styles.divider} />

            {isLoading ? (
              <View style={styles.centeredRow}>
                <ActivityIndicator size="small" />
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Contacting API server...
                </Text>
              </View>
            ) : error ? (
              <View style={styles.errorBox}>
                <Text variant="titleSmall" style={{ color: theme.colors.error }}>
                  Connection Failed
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {formatErrorMessage(error)}
                </Text>
              </View>
            ) : data ? (
              <View style={styles.detailsGrid}>
                <DetailRow label="Service" value={data.service} />
                <DetailRow label="API Status" value={data.status} />
                <DetailRow label="PostgreSQL" value={data.database} />
                <DetailRow label="Version" value={data.version} />
                <DetailRow label="Server UTC" value={data.timestamp} />
              </View>
            ) : null}
          </Card.Content>
          <Card.Actions style={styles.cardActions}>
            <Button
              mode="contained"
              icon="refresh"
              loading={isFetching}
              disabled={isFetching}
              onPress={() => void refetch()}
              accessibilityLabel="Check backend health again"
            >
              Retry Health Check
            </Button>
          </Card.Actions>
        </Card>

        <Card mode="outlined" style={styles.card}>
          <Card.Title
            title="Appearance"
            subtitle="Theme preview (light & dark)"
            left={(props) => <Icon {...props} source="theme-light-dark" />}
          />
          <Card.Content>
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
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.detailRow}>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {label}
      </Text>
      <Text
        variant="bodySmall"
        style={[styles.detailValue, { color: theme.colors.onSurface }]}
        selectable
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  header: {
    gap: 8,
    paddingVertical: 8,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontWeight: '700',
  },
  card: {
    borderRadius: 16,
  },
  cardContent: {
    gap: 12,
  },
  statusChip: {
    marginRight: 16,
  },
  metaRow: {
    gap: 4,
  },
  monoValue: {
    fontWeight: '600',
  },
  divider: {
    marginVertical: 2,
  },
  centeredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  errorBox: {
    gap: 4,
    paddingVertical: 4,
  },
  detailsGrid: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailValue: {
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  cardActions: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
