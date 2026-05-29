import React, { useEffect, useState } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import FormImagePicker from "../formsComponents/FormImagePicker";

interface Props {
  label: string;
  value?: any[];
  disabled?: boolean;
  onChange: (files: any[]) => void;
}

const MultiFileUploadInput: React.FC<Props> = ({
  label,
  value = [],
  onChange,
  disabled,
}) => {
  const [files, setFiles] = useState<any[]>([null]);

  const { width } = useWindowDimensions();

  useEffect(() => {
    setFiles(Array.isArray(value) && value.length > 0 ? value : [null]);
  }, [value]);

  const updateFile = (index: number, file: any) => {
    const updated = [...files];
    updated[index] = file;
    setFiles(updated);
    onChange(updated);
  };

  const addFile = () => {
    const updated = [...files, null];
    setFiles(updated);
    // onChange(updated);
  };

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    onChange(updated);
  };

  return (
    <View>
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Text className="text-base font-semibold">{label}</Text>

        <TouchableOpacity
          disabled={disabled}
          onPress={addFile}
          className="border rounded-full px-4 py-2"
        >
          <Text className="text-red-500 font-semibold">+ Add more</Text>
        </TouchableOpacity>
      </View>

      {/* Files Grid */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        {files.map((file, index) => {
          const itemWidth =
            width < 768
              ? "100%" // Mobile = 1
              : width < 1024
                ? "48%" // Tablet = 2
                : "31.5%"; // Laptop/Desktop = 3

          return (
            <View
              key={index}
              style={{
                width: itemWidth,
                marginBottom: 20,
                position: "relative",
              }}
            >
              <FormImagePicker
                label={`Upload File ${index + 1}`}
                value={file}
                disabled={disabled}
                containerHeight={150}
                onChange={(val) => updateFile(index, val)}
              />

              {files.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeFile(index)}
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    zIndex: 999,
                    backgroundColor: "#fff",
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  }}
                >
                  <Text className="text-red-500 font-medium">Remove</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default MultiFileUploadInput;
