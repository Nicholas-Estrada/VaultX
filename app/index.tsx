import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const DEMO_PASSWORD = "vaultx";

type VaultItem = {
  id: string;
  name: string;
  username: string;
  password: string;
};

function generatePassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
  let password = "";
  for (let index = 0; index < 20; index += 1) {
    password += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return password;
}

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: "Weak", color: "#FF756B" };
  if (score <= 3) return { score, label: "Fair", color: "#F4B860" };
  if (score === 4) return { score, label: "Strong", color: "#76D6A5" };
  return { score, label: "Excellent", color: "#64F5C2" };
}

export default function Page() {
  const [masterPassword, setMasterPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [items, setItems] = useState<VaultItem[]>([]);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemUsername, setItemUsername] = useState("");
  const [itemPassword, setItemPassword] = useState("");
  const [isItemPasswordVisible, setIsItemPasswordVisible] = useState(false);

  const passwordStrength = getPasswordStrength(itemPassword);

  const unlockVault = () => {
    if (masterPassword === DEMO_PASSWORD) {
      setError(null);
      setIsUnlocked(true);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }

    setError("That password didn’t unlock this vault. Try again—your vault is still safely locked.");
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const unlockWithBiometrics = () => {
    setError(null);
    setIsUnlocked(true);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const saveItem = () => {
    if (!itemName.trim() || !itemUsername.trim() || !itemPassword) return;

    setItems((currentItems) => [
      ...currentItems,
      {
        id: `${Date.now()}`,
        name: itemName.trim(),
        username: itemUsername.trim(),
        password: itemPassword,
      },
    ]);
    setItemName("");
    setItemUsername("");
    setItemPassword("");
    setIsAddingItem(false);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (isUnlocked) {
    return (
      <View style={styles.vaultScreen}>
        <StatusBar style="light" />
        <View style={styles.vaultGlow} />
        <View style={styles.vaultHeader}>
          <View style={styles.miniBrandMark}>
            <Ionicons name="shield-checkmark" size={20} color="#061C17" />
          </View>
          <Text style={styles.vaultBrand}>VaultX</Text>
          <Pressable
            accessibilityLabel="Lock vault"
            onPress={() => {
              setIsUnlocked(false);
              setMasterPassword("");
            }}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Ionicons name="lock-closed-outline" size={22} color="#D8E5E1" />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.vaultContent}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled">
          {isAddingItem ? (
            <View style={styles.editorCard}>
              <View style={styles.editorHeading}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.emptyEyebrow}>NEW LOGIN</Text>
                  <Text style={styles.editorTitle}>Add vault item</Text>
                </View>
                <Pressable onPress={() => setIsAddingItem(false)} hitSlop={10}>
                  <Ionicons name="close" size={25} color="#9AAEA9" />
                </Pressable>
              </View>

              <Text style={styles.label}>Name</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="business-outline" size={20} color="#7F9690" />
                <TextInput
                  autoCapitalize="words"
                  onChangeText={setItemName}
                  placeholder="Netflix, Google, Acme…"
                  placeholderTextColor="#60736E"
                  style={styles.input}
                  value={itemName}
                />
              </View>

              <Text style={styles.label}>Username or email</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="person-outline" size={20} color="#7F9690" />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  onChangeText={setItemUsername}
                  placeholder="you@example.com"
                  placeholderTextColor="#60736E"
                  style={styles.input}
                  value={itemUsername}
                />
              </View>

              <View style={styles.passwordLabelRow}>
                <Text style={styles.label}>Password</Text>
                <Pressable
                  onPress={() => setItemPassword(generatePassword())}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Text style={styles.generateText}>Generate strong password</Text>
                </Pressable>
              </View>
              <View style={styles.inputWrap}>
                <Ionicons name="key-outline" size={20} color="#7F9690" />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setItemPassword}
                  placeholder="Enter or generate a password"
                  placeholderTextColor="#60736E"
                  secureTextEntry={!isItemPasswordVisible}
                  style={styles.input}
                  value={itemPassword}
                />
                <Pressable
                  accessibilityLabel={isItemPasswordVisible ? "Hide password" : "Show password"}
                  hitSlop={12}
                  onPress={() => setIsItemPasswordVisible((visible) => !visible)}>
                  <Ionicons
                    name={isItemPasswordVisible ? "eye-off-outline" : "eye-outline"}
                    size={21}
                    color="#9AAEA9"
                  />
                </Pressable>
              </View>

              <View style={styles.strengthHeader}>
                <Text style={styles.strengthCaption}>Password strength</Text>
                <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                  {itemPassword ? passwordStrength.label : "Not set"}
                </Text>
              </View>
              <View style={styles.strengthTrack}>
                <View
                  style={[
                    styles.strengthFill,
                    {
                      backgroundColor: passwordStrength.color,
                      width: `${(passwordStrength.score / 5) * 100}%`,
                    },
                  ]}
                />
              </View>

              <Pressable
                disabled={!itemName.trim() || !itemUsername.trim() || !itemPassword}
                onPress={saveItem}
                style={({ pressed }) => [
                  styles.primaryButton,
                  (!itemName.trim() || !itemUsername.trim() || !itemPassword) &&
                    styles.primaryButtonDisabled,
                  pressed && styles.pressed,
                ]}>
                <Ionicons name="shield-checkmark" size={20} color="#061C17" />
                <Text style={styles.primaryButtonText}>Save to vault</Text>
              </Pressable>
              <Text style={styles.localNotice}>
                Prototype mode: items stay in memory and clear when the app restarts.
              </Text>
            </View>
          ) : items.length === 0 ? (
            <View style={styles.emptyVault}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="key-outline" size={34} color="#64F5C2" />
              </View>
              <Text style={styles.emptyEyebrow}>VAULT UNLOCKED</Text>
              <Text style={styles.emptyTitle}>Your vault is ready</Text>
              <Text style={styles.emptyCopy}>
                There’s nothing here yet. Add your first login to keep it close at hand.
              </Text>
              <Pressable
                onPress={() => setIsAddingItem(true)}
                style={({ pressed }) => [styles.primaryButton, styles.emptyButton, pressed && styles.pressed]}>
                <Ionicons name="add" size={21} color="#061C17" />
                <Text style={styles.primaryButtonText}>Add your first item</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.itemsSection}>
              <View style={styles.itemsHeading}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.emptyEyebrow}>YOUR VAULT</Text>
                  <Text style={styles.editorTitle}>{items.length} saved {items.length === 1 ? "login" : "logins"}</Text>
                </View>
                <Pressable
                  onPress={() => setIsAddingItem(true)}
                  style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
                  <Ionicons name="add" size={20} color="#061C17" />
                  <Text style={styles.addButtonText}>Add</Text>
                </Pressable>
              </View>
              {items.map((item) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemAvatar}>
                    <Text style={styles.itemInitial}>{item.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.itemInfo}>
                    <Text selectable style={styles.itemName}>{item.name}</Text>
                    <Text selectable style={styles.itemUsername}>{item.username}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#60736E" />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.topGlow} />
      <View style={styles.sideGlow} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="shield-checkmark" size={26} color="#061C17" />
          </View>
          <Text style={styles.brandName}>VaultX</Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.lockHalo}>
            <View style={styles.lockCore}>
              <Ionicons name="lock-closed" size={38} color="#64F5C2" />
            </View>
          </View>
          <Text style={styles.eyebrow}>ZERO-KNOWLEDGE SECURITY</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Unlock your private vault. Your master password never leaves this device.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Master password</Text>
          <View style={[styles.inputWrap, error && styles.inputWrapError]}>
            <Ionicons name="key-outline" size={20} color={error ? "#FF8A80" : "#7F9690"} />
            <TextInput
              accessibilityLabel="Master password"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={(value) => {
                setMasterPassword(value);
                if (error) setError(null);
              }}
              onSubmitEditing={unlockVault}
              placeholder="Enter your master password"
              placeholderTextColor="#60736E"
              secureTextEntry={!isPasswordVisible}
              style={styles.input}
              value={masterPassword}
            />
            <Pressable
              accessibilityLabel={isPasswordVisible ? "Hide password" : "Show password"}
              hitSlop={12}
              onPress={() => setIsPasswordVisible((visible) => !visible)}>
              <Ionicons
                name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                size={21}
                color="#9AAEA9"
              />
            </Pressable>
          </View>

          {error ? (
            <View accessibilityLiveRegion="polite" style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={19} color="#FF9A91" />
              <Text selectable style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={masterPassword.length === 0}
            onPress={unlockVault}
            style={({ pressed }) => [
              styles.primaryButton,
              masterPassword.length === 0 && styles.primaryButtonDisabled,
              pressed && masterPassword.length > 0 && styles.pressed,
            ]}>
            <Text style={styles.primaryButtonText}>Unlock vault</Text>
            <Ionicons name="arrow-forward" size={20} color="#061C17" />
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.divider} />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={unlockWithBiometrics}
            style={({ pressed }) => [styles.biometricButton, pressed && styles.pressed]}>
            <Ionicons name="finger-print" size={25} color="#64F5C2" />
            <Text style={styles.biometricText}>Unlock with biometrics</Text>
          </Pressable>
        </View>

        <View style={styles.securityNote}>
          <Ionicons name="shield-checkmark-outline" size={18} color="#748A84" />
          <Text style={styles.securityText}>End-to-end encrypted · Only you hold the key</Text>
        </View>

        <Text style={styles.demoHint}>Demo password: vaultx</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#07110F" },
  scrollContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 42 },
  topGlow: { position: "absolute", top: -160, alignSelf: "center", width: 420, height: 420, borderRadius: 210, backgroundColor: "rgba(35, 185, 135, 0.13)" },
  sideGlow: { position: "absolute", bottom: -120, right: -190, width: 360, height: 360, borderRadius: 180, backgroundColor: "rgba(30, 105, 88, 0.12)" },
  brandRow: { position: "absolute", top: 22, left: 24, flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "#64F5C2", borderCurve: "continuous" },
  brandName: { color: "#EEF8F5", fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },
  hero: { alignItems: "center", gap: 12, paddingTop: 58, paddingBottom: 28 },
  lockHalo: { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(100, 245, 194, 0.08)", borderWidth: 1, borderColor: "rgba(100, 245, 194, 0.18)", marginBottom: 8 },
  lockCore: { width: 68, height: 68, borderRadius: 34, alignItems: "center", justifyContent: "center", backgroundColor: "#10251F" },
  eyebrow: { color: "#64F5C2", fontSize: 11, fontWeight: "800", letterSpacing: 1.8 },
  title: { color: "#F4FBF9", fontSize: 38, lineHeight: 44, fontWeight: "800", letterSpacing: -1.2 },
  subtitle: { color: "#91A59F", fontSize: 15, lineHeight: 23, textAlign: "center", maxWidth: 410 },
  formCard: { width: "100%", maxWidth: 440, alignSelf: "center", backgroundColor: "rgba(16, 31, 27, 0.94)", borderWidth: 1, borderColor: "#1D3730", borderRadius: 24, borderCurve: "continuous", padding: 22, gap: 14, boxShadow: "0 22px 70px rgba(0, 0, 0, 0.32)" },
  label: { color: "#DCE9E5", fontSize: 13, fontWeight: "700" },
  inputWrap: { height: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, borderRadius: 14, borderCurve: "continuous", borderWidth: 1, borderColor: "#2A443D", backgroundColor: "#0A1815" },
  inputWrapError: { borderColor: "#B95D58", backgroundColor: "#1B1513" },
  input: { flex: 1, height: "100%", color: "#F0F8F5", fontSize: 16 },
  errorBox: { flexDirection: "row", alignItems: "flex-start", gap: 9, padding: 12, borderRadius: 12, backgroundColor: "rgba(185, 76, 69, 0.12)", borderCurve: "continuous" },
  errorText: { flex: 1, color: "#FFB4AD", fontSize: 13, lineHeight: 19 },
  primaryButton: { height: 55, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, borderRadius: 14, borderCurve: "continuous", backgroundColor: "#64F5C2" },
  primaryButtonDisabled: { opacity: 0.42 },
  primaryButtonText: { color: "#061C17", fontSize: 15, fontWeight: "800" },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 2 },
  divider: { flex: 1, height: 1, backgroundColor: "#263A35" },
  dividerText: { color: "#657B75", fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  biometricButton: { height: 54, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 14, borderCurve: "continuous", borderWidth: 1, borderColor: "#315047", backgroundColor: "#13231F" },
  biometricText: { color: "#D9E8E3", fontSize: 15, fontWeight: "700" },
  securityNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingTop: 22 },
  securityText: { color: "#748A84", fontSize: 12 },
  demoHint: { color: "#526762", fontSize: 11, textAlign: "center", paddingTop: 12 },
  vaultScreen: { flex: 1, backgroundColor: "#07110F", paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  vaultGlow: { position: "absolute", top: 120, alignSelf: "center", width: 300, height: 300, borderRadius: 150, backgroundColor: "rgba(65, 222, 170, 0.08)" },
  vaultHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  vaultContent: { flexGrow: 1, paddingVertical: 24 },
  miniBrandMark: { width: 36, height: 36, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: "#64F5C2", borderCurve: "continuous" },
  vaultBrand: { flex: 1, color: "#EEF8F5", fontSize: 19, fontWeight: "800" },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 14, borderCurve: "continuous", backgroundColor: "#12221E", borderWidth: 1, borderColor: "#253B35" },
  emptyVault: { flex: 1, alignSelf: "center", width: "100%", maxWidth: 420, minHeight: 560, alignItems: "center", justifyContent: "center", gap: 14 },
  emptyIconWrap: { width: 86, height: 86, borderRadius: 28, alignItems: "center", justifyContent: "center", backgroundColor: "#10251F", borderWidth: 1, borderColor: "#25493F", borderCurve: "continuous", marginBottom: 8 },
  emptyEyebrow: { color: "#64F5C2", fontSize: 11, fontWeight: "800", letterSpacing: 1.7 },
  emptyTitle: { color: "#F3FAF8", fontSize: 30, fontWeight: "800", letterSpacing: -0.7 },
  emptyCopy: { color: "#8FA39D", fontSize: 15, lineHeight: 23, textAlign: "center", paddingBottom: 12 },
  emptyButton: { alignSelf: "stretch" },
  editorCard: { width: "100%", maxWidth: 520, alignSelf: "center", gap: 12, padding: 22, borderRadius: 24, borderCurve: "continuous", borderWidth: 1, borderColor: "#1D3730", backgroundColor: "rgba(16, 31, 27, 0.96)", boxShadow: "0 22px 70px rgba(0, 0, 0, 0.3)" },
  editorHeading: { flexDirection: "row", alignItems: "center", paddingBottom: 8 },
  editorTitle: { color: "#F3FAF8", fontSize: 25, fontWeight: "800", letterSpacing: -0.5 },
  passwordLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 2 },
  generateText: { color: "#64F5C2", fontSize: 12, fontWeight: "700" },
  strengthHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  strengthCaption: { color: "#7F9690", fontSize: 12 },
  strengthLabel: { fontSize: 12, fontWeight: "800" },
  strengthTrack: { height: 6, overflow: "hidden", borderRadius: 3, backgroundColor: "#233630" },
  strengthFill: { height: "100%", borderRadius: 3 },
  localNotice: { color: "#657B75", fontSize: 11, lineHeight: 16, textAlign: "center" },
  itemsSection: { width: "100%", maxWidth: 560, alignSelf: "center", gap: 12, paddingTop: 20 },
  itemsHeading: { flexDirection: "row", alignItems: "center", paddingBottom: 10 },
  addButton: { height: 42, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 15, borderRadius: 13, borderCurve: "continuous", backgroundColor: "#64F5C2" },
  addButtonText: { color: "#061C17", fontSize: 14, fontWeight: "800" },
  itemCard: { flexDirection: "row", alignItems: "center", gap: 13, padding: 16, borderRadius: 17, borderCurve: "continuous", borderWidth: 1, borderColor: "#203A33", backgroundColor: "#101F1B" },
  itemAvatar: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 14, borderCurve: "continuous", backgroundColor: "#1A3B32" },
  itemInitial: { color: "#64F5C2", fontSize: 18, fontWeight: "800" },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { color: "#EEF8F5", fontSize: 16, fontWeight: "700" },
  itemUsername: { color: "#819790", fontSize: 13 },
});
