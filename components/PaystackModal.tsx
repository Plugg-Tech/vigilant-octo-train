import React from "react";
import { View, StyleSheet, Modal, TouchableOpacity, ActivityIndicator } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import { colors, spacing, borderRadius } from "../lib/theme";

interface PaystackModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (res: any) => void;
  onCancel: () => void;
  amount: number;
  email: string;
  reference?: string;
}

export function PaystackModal({
  visible,
  onClose,
  onSuccess,
  onCancel,
  amount,
  email,
  reference,
}: PaystackModalProps) {
  if (!visible) return null;

  const paystackKey = process.env.EXPO_PUBLIC_PAYSTACK_KEY || "";
  const ref = reference || `plugg_${Date.now()}`;
  const amountKobo = amount * 100;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://js.paystack.co/v1/inline.js"></script>
</head>
<body style="display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#f5f5f5;">
  <script>
    PaystackPop.setup({
      key: '${paystackKey}',
      email: '${email}',
      amount: ${amountKobo},
      ref: '${ref}',
      onClose: function() {
        window.ReactNativeWebView.postMessage('cancel');
      },
      callback: function(response) {
        window.ReactNativeWebView.postMessage(JSON.stringify(response));
      },
    }).openIframe();
  </script>
</body>
</html>`;

  const handleMessage = (event: any) => {
    const data = event.nativeEvent.data;
    if (data === "cancel") {
      onCancel();
      onClose();
    } else {
      try {
        const parsed = JSON.parse(data);
        onSuccess(parsed);
        onClose();
      } catch {}
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { onCancel(); onClose(); }} style={styles.closeBtn}>
            <MaterialIcons name="close" size={24} color={colors.onSurface} />
          </TouchableOpacity>
        </View>
        <WebView
          source={{ html }}
          style={styles.webview}
          onMessage={handleMessage}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    marginTop: 50,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    overflow: "hidden",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  header: {
    padding: spacing.md,
    alignItems: "flex-end",
    backgroundColor: colors.surface,
  },
  closeBtn: {
    padding: spacing.sm,
  },
  webview: {
    flex: 1,
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.surface,
  },
});
