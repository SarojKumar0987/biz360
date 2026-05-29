import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useCallback, useEffect, useState } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { HelperText, Text } from "react-native-paper";

export interface ImageFile {
  uri: string;
  name: string;
  size: number;
  mimeType?: string;
  file?: File;
}

interface FormImagePickerProps {
  label?: string;
  value?: ImageFile | string | null;
  onChange?: (file: ImageFile | null) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  containerHeight?: number;
  maxSizeMB?: number;
  allowedTypes?: string[];
}

const FormImagePicker: React.FC<FormImagePickerProps> = ({
  label,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  containerHeight = 150,
  maxSizeMB = 10,
  allowedTypes = ["image/png", "image/jpeg", "image/jpg"],
}) => {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    if (!value) {
      setImage(null);
      return;
    }

    // 🌐 URL string from API
    if (typeof value === "string") {
      setImage({
        uri: value,
        name: "existing_image",
        size: 0,
      });
      return;
    }

    setImage(value);
  }, [value]);

  const pickImage = async () => {
    if (disabled) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      alert("Permission required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];

      const fileObj: ImageFile = {
        uri: asset.uri,
        name: asset.fileName || `image_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
        mimeType: asset.mimeType,
      };

      setImage(fileObj);
      onChange?.(fileObj);
    }
  };

  const onDrop = useCallback(
    (e: any) => {
      e.preventDefault();
      setIsDragOver(false);

      const file: File = e.dataTransfer?.files?.[0];
      if (!file) return;

      if (allowedTypes.length && !allowedTypes.includes(file.type)) {
        alert("Invalid image type!");
        return;
      }

      if (file.size / (1024 * 1024) > maxSizeMB) {
        alert(`Max ${maxSizeMB} MB allowed`);
        return;
      }

      const fileObj: ImageFile = {
        uri: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        mimeType: file.type,
        file,
      };

      setImage(fileObj);
      onChange?.(fileObj);
    },
    [allowedTypes, maxSizeMB, onChange],
  );

  const removeImage = () => {
    setImage(null);
    onChange?.(null);
  };

  return (
    <View style={{ marginBottom: 16 }}>
      <View
        style={[
          styles.container,
          { minHeight: containerHeight },
          error && styles.errorBorder,
          isDragOver && styles.dragOver,
          disabled && styles.disabledBg,
        ]}
        {...(Platform.OS === "web"
          ? {
              onDragOver: (e: any) => {
                e.preventDefault();
                setIsDragOver(true);
              },
              onDragLeave: () => setIsDragOver(false),
              onDrop,
            }
          : {})}
      >
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={pickImage}
          disabled={disabled}
          activeOpacity={0.7}
        >
          {/* LABEL */}
          {label && (
            <View
              style={[
                styles.labelWrapper,
                image ? styles.labelFloat : styles.labelInside,
              ]}
            >
              <Text style={styles.labelText}>
                {label}
                {required ? " *" : ""}
              </Text>
            </View>
          )}

          {image ? (
            <View style={styles.previewContainer}>
              <Image
                source={{ uri: image.uri }}
                style={styles.previewImage}
                resizeMode="contain"
              />

              {!disabled && (
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={removeImage}
                >
                  <Feather name="x" size={16} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Feather name="image" size={34} color="#9CA3AF" />
              <Text style={styles.uploadText}>Click or Drag Image</Text>
              <Text style={styles.subText}>PNG / JPG</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
};

export default FormImagePicker;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#6b7280",
    borderRadius: 10,
    backgroundColor: "#fff",
    position: "relative",
    marginTop: 6,
  },
  dragOver: {
    backgroundColor: "#eef2ff",
    borderColor: "#6366f1",
  },
  errorBorder: {
    borderColor: "#ef4444",
  },
  disabledBg: {
    backgroundColor: "#f3f4f6",
  },
  labelWrapper: {
    position: "absolute",
    left: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 6,
    zIndex: 10,
  },
  labelText: {
    fontSize: 12,
    color: "#6d28d9",
    fontWeight: "500",
  },
  labelInside: {
    top: 16,
  },
  labelFloat: {
    top: -10,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadText: {
    color: "#2563eb",
    fontWeight: "600",
    marginTop: 6,
  },
  subText: {
    color: "#6b7280",
  },
  previewContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
    paddingVertical: 5,
  },
  previewImage: {
    width: "100%",
    height: "100%",
    borderRadius: 6,
  },
  removeBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#fff",
    padding: 3,
    borderRadius: 12,
  },
});
