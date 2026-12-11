// features/services/ui/services-page.tsx
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { serviceCatalog } from '@/features/services/constants/services-data';
import { RideHero, ServiceTile } from '@/features/services/ui/services-components';
import {
  SectionTitle,
  SettingsGroup,
  SettingsRow,
  ThemedText,
} from '@/features/account/ui/account-components';

const route = (path: string) => path as never;

export function ServicesPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // TODO: point these at the real screens. Services open a store list by category.
  const openService = (id: string) => router.push(route(`/(app)/stores?type=${id}`));
  const openRide = () => router.push(route('/(app)/ride'));
  const openParcel = () => router.push(route('/(app)/parcel'));

  const delivery = serviceCatalog.filter((s) => s.group === 'delivery');
  const more = serviceCatalog.filter((s) => s.group === 'more');

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: BRAND.background }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 100 }}>
      <View className="m-5">
        <ThemedText className="text-right text-3xl font-bold">الخدمات</ThemedText>
        <ThemedText color={BRAND.muted} className="mt-1 text-right text-base">
          كل اللي محتاجه في مكان واحد.
        </ThemedText>
      </View>

      <RideHero onPress={openRide} />

      {delivery.length ? (
        <>
          <SectionTitle>اطلب من المحلات</SectionTitle>
          <View className="mx-5 flex-row-reverse flex-wrap justify-between gap-y-3">
            {delivery.map((s) => (
              <ServiceTile key={s.id} item={s} onPress={openService} />
            ))}
          </View>
        </>
      ) : null}

      {more.length ? (
        <>
          <SectionTitle>خدمات تانية</SectionTitle>
          <SettingsGroup>
            {more.map((s, i) => (
              <SettingsRow
                key={s.id}
                icon={s.icon}
                label={s.label}
                hint={s.description}
                tag={s.enabled ? undefined : 'قريبًا'}
                last={i === more.length - 1}
                onPress={s.enabled ? () => openParcel() : () => {}}
              />
            ))}
          </SettingsGroup>
        </>
      ) : null}
    </ScrollView>
  );
}
