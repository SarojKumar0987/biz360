import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Feather } from "@expo/vector-icons";

interface UploadDocumentInputProps {
  label?: string;
  required?: boolean;
  value?: any; // file object
  onChange?: (file: any) => void;
  error?: string;
  maxSizeMB?: number;
  allowedTypes?: string[]; // ["image/png", "image/jpeg"]
}

const UploadDocumentInput: React.FC<UploadDocumentInputProps> = ({
  label = "Upload Document",
  required = false,
  value,
  onChange,
  error,
  maxSizeMB = 2,
  allowedTypes = [],
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const pickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        multiple: false,
        copyToCacheDirectory: true,
      });

      // NEW correct cancel check
      if (!res.assets || res.assets.length === 0) return;

      const file = res.assets[0];

      const fileSize = file.size ?? 0;

      // Validate type
      if (
        allowedTypes.length &&
        file.mimeType &&
        !allowedTypes.includes(file.mimeType)
      ) {
        alert("Invalid file type!");
        return;
      }

      // Validate size
      if (fileSize / (1024 * 1024) > maxSizeMB) {
        alert(`File too large! Max allowed ${maxSizeMB} MB`);
        return;
      }

      // Return file object
      onChange?.({
        uri: file.uri,
        name: file.name,
        size: fileSize,
        mimeType: file.mimeType,
      });
    } catch (err) {
      console.log("Document picker error:", err);
    }
  };

  // Drag & Drop (Web only)
  const dropHandler = useCallback(
    async (e: any) => {
      e.preventDefault();
      setIsDragOver(false);

      const file = e.dataTransfer.files[0];
      if (!file) return;

      if (allowedTypes.length && !allowedTypes.includes(file.type)) {
        return alert("Invalid file type!");
      }

      if (file.size / (1024 * 1024) > maxSizeMB) {
        return alert(`File too large! Max allowed ${maxSizeMB} MB`);
      }

      onChange?.({
        uri: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        mimeType: file.type,
      });
    },
    [allowedTypes, maxSizeMB, onChange]
  );

  return (
    <View style={{ marginBottom: 18 }}>
      {/* Label */}
      {label && (
        <Text style={styles.label}>
          {label} {required && <Text style={{ color: "red" }}>*</Text>}
        </Text>
      )}

      {/* Drop zone container */}
      <View
        style={[
          styles.uploadBox,
          isDragOver && { backgroundColor: "#eef6ff" },
          error && { borderColor: "#ef4444" },
        ]}
        {...(Platform.OS === "web"
          ? {
              onDragOver: (e: any) => {
                e.preventDefault();
                setIsDragOver(true);
              },
              onDragLeave: () => setIsDragOver(false),
              onDrop: dropHandler,
            }
          : {})}
      >
        <TouchableOpacity
          onPress={pickFile}
          style={{ alignItems: "center", width: "100%" }}
        >
          <Feather name="upload-cloud" size={38} color="#6366f1" />

          <Text style={styles.browseText}>Click Here to Browse </Text>
          <Text style={styles.dragText}>or Drag & drop your files here</Text>
        </TouchableOpacity>
      </View>

      {/* File Details */}
      {value && (
        <Text style={styles.fileInfo}>
          {value.name} ({(value.size / (1024 * 1024)).toFixed(2)} MB)
        </Text>
      )}

      {/* Error */}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

export default UploadDocumentInput;

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderColor: "#c4b5fd",
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 26,
    backgroundColor: "#fafaff",
    alignItems: "center",
    justifyContent: "center",
  },
  browseText: {
    marginTop: 10,
    fontSize: 14,
    color: "#6366f1",
    fontWeight: "600",
    textAlign: "center",
  },
  dragText: {
    marginTop: 4,
    fontSize: 13,
    color: "#6b7280",
    textAlign: "center",
  },
  fileInfo: {
    marginTop: 6,
    fontSize: 13,
    color: "#19a44d",
  },
  error: {
    marginTop: 4,
    color: "#ef4444",
    fontSize: 12,
  },
});
