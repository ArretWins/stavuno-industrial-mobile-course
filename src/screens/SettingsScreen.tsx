import React, { useState } from "react";
import { Alert, Linking, StyleSheet, Text } from "react-native";
import { Crown, Download, FileWarning, ShieldCheck } from "lucide-react-native";
import {
  ScreenShell,
  TopBar,
  Card,
  SecondaryButton,
} from "@/components/ui";
import { colors } from "@/theme/tokens";
import { t } from "@/i18n";
import { isSupabaseConfigured } from "@/services/supabase";
import { checkForAppUpdate } from "@/services/appUpdates";

export function SettingsScreen({ navigation }: { navigation: any }) {
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const checkUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const result = await checkForAppUpdate();
      if (!result.available) {
        Alert.alert(t("settings.updateTitle"), t("settings.updateCurrent", { version: result.currentVersion }));
        return;
      }
      Alert.alert(
        t("settings.updateAvailable"),
        t("settings.updateAvailableHint", { version: result.manifest.version }),
        [
          { text: t("app.cancel"), style: "cancel" },
          { text: t("settings.downloadUpdate"), onPress: () => void Linking.openURL(result.downloadUrl) },
        ],
      );
    } catch {
      Alert.alert(t("settings.updateTitle"), t("settings.updateFailed"));
    } finally {
      setCheckingUpdate(false);
    }
  };
  return (
    <ScreenShell>
      <TopBar title={t("settings.title")} onBack={() => navigation.goBack()} />
      <Card>
        <Text style={styles.heading}>{t("settings.deviceWorkspace")}</Text>
        <Text style={styles.note}>{t("settings.deviceWorkspaceHint")}</Text>
      </Card>
      <Card>
        <Text style={styles.heading}>{t("settings.language")}</Text>
        <Text style={styles.value}>{t("settings.slovakOnly")}</Text>
      </Card>
      {isSupabaseConfigured ? <>
      <Card>
        <Text style={styles.heading}>{t("settings.updateTitle")}</Text>
        <Text style={styles.note}>{t("settings.updateHint")}</Text>
        <SecondaryButton
          title={checkingUpdate ? t("app.loading") : t("settings.checkUpdate")}
          icon={Download}
          disabled={checkingUpdate}
          onPress={() => void checkUpdate()}
        />
      </Card>
      <Card>
        <Text style={styles.heading}>{t("pilotAccount.title")}</Text>
        <Text style={styles.note}>{t("pilotAccount.settingsHint")}</Text>
        <SecondaryButton
          title={t("pilotAccount.open")}
          icon={Crown}
          onPress={() => navigation.navigate("PilotAccount")}
        />
      </Card>
      <Card>
        <Text style={styles.heading}>{t("settings.limitsTitle")}</Text>
        <Text style={styles.note}>{t("settings.limits")}</Text>
      </Card>
      </> : null}
      <Card>
        <Text style={styles.heading}>{t("support.title")}</Text>
        <Text style={styles.note}>{t("support.settingsHint")}</Text>
        <SecondaryButton title={t("support.open")} icon={FileWarning} onPress={() => navigation.navigate("Support")} />
      </Card>
      <Card>
        <Text style={styles.heading}>{t("privacy.title")}</Text>
        <Text style={styles.note}>{t("privacy.settingsHint")}</Text>
        <SecondaryButton title={t("privacy.open")} icon={ShieldCheck} onPress={() => navigation.navigate("Privacy")} />
      </Card>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  heading: { color: colors.text, fontSize: 16, fontWeight: "700" },
  value: { color: colors.text, fontSize: 15 },
  note: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  warning: { color: colors.warning, fontSize: 13, lineHeight: 18 },
});
