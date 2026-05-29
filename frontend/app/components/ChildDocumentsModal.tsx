// ChildDocumentsModal.tsx

import { BASE_URL } from "@/utility/siteConfig";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Download, FileImage, FileText, X } from "lucide-react-native";
import React from "react";
import {
    FlatList,
    Linking,
    Platform,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type Props = {
  onClose: () => void;
  label?: string;
  rowData?: any;
};

const ChildDocumentsModal = ({ rowData, onClose }: Props) => {
  const mediaList = rowData?.media || [];

  const getFileName = (url: string) => {
    return url?.split("/").pop() || "Document";
  };

  const getFileType = (url: string) => {
    const lowerUrl = url?.toLowerCase();

    if (
      lowerUrl.endsWith(".jpg") ||
      lowerUrl.endsWith(".jpeg") ||
      lowerUrl.endsWith(".png")
    ) {
      return "image";
    }

    if (lowerUrl.endsWith(".pdf")) {
      return "pdf";
    }

    return "file";
  };

  const handleDownload = async (url: string) => {
    try {
      const fullUrl = `${BASE_URL}${url}`;

      // WEB
      if (Platform.OS === "web") {
        const link = document.createElement("a");
        link.href = fullUrl;
        link.download = url.split("/").pop() || "document";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }

      // MOBILE
      const fileName = url.split("/").pop() || "document";

      const fileUri = FileSystem.documentDirectory + fileName;

      const downloadResumable = FileSystem.createDownloadResumable(
        fullUrl,
        fileUri,
      );

      const result = await downloadResumable.downloadAsync();

      if (result?.uri) {
        await Sharing.shareAsync(result.uri);
      }
    } catch (error) {
      console.log("Download Error:", error);

      // fallback
      Linking.openURL(`${url}`);
    }
  };

  return (
    <View className="rounded-3xl bg-white ">
      <View className="mb-5 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-[#111827]">Documents</Text>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onClose()}
          className="rounded-full bg-[#F3F4F6] p-2"
        >
          <X size={20} color="#111827" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={mediaList}
        numColumns={2}
        columnWrapperStyle={{
          //   justifyContent: "space-start",
          gap: 12,
          marginBottom: 12,
          flexWrap: "wrap",
        }}
        keyExtractor={(item, index) => `${item}-${index}`}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const type = getFileType(item);

          return (
            <View className="w-[24%] rounded-2xl border border-[#E5E7EB] p-4">
              {/* Top Icon */}
              <View className="mb-4 self-center rounded-full bg-[#F3F4F6] p-3">
                {type === "image" ? (
                  <FileImage size={24} color="#2563EB" />
                ) : (
                  <FileText size={24} color="#4B5563" />
                )}
              </View>

              {/* Download */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleDownload(item)}
                className="flex-row items-center justify-center rounded-xl bg-[#EEF2FF] px-3 py-2"
              >
                <Download size={18} color="#4F46E5" />

                <Text className="ml-2 text-xs font-medium text-[#4F46E5]">
                  Download
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={() => (
          <View className="items-center py-10">
            <Text className="text-sm text-[#6B7280]">No documents found</Text>
          </View>
        )}
      />
    </View>
  );
};

export default ChildDocumentsModal;
