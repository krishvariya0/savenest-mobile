import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

// Expo Go has no Google Mobile Ads native bridge. Avoid evaluating it there.
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const sdk: typeof import("react-native-google-mobile-ads") | null =
  isExpoGo || Platform.OS !== "android"
    ? null
    : require("react-native-google-mobile-ads");

export async function prepareAds(): Promise<boolean> {
  if (!sdk) return false;
  const consent = await sdk.AdsConsent.gatherConsent();
  if (!consent.canRequestAds) return false;
  await sdk.default().initialize();
  return true;
}
export function LibraryBanner() {
  if (!sdk) return null;
  const { BannerAd, BannerAdSize, TestIds } = sdk;
  return (
    <BannerAd
      size={BannerAdSize.BANNER}
      unitId={
        __DEV__
          ? TestIds.BANNER
          : process.env.EXPO_PUBLIC_BANNER_ID || TestIds.BANNER
      }
      requestOptions={{ requestNonPersonalizedAdsOnly: true }}
    />
  );
}
