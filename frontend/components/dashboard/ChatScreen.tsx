import { Entypo, Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";
import * as DocumentPicker from "expo-document-picker";
import React, { useRef, useState } from "react";
import {
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";

interface Message {
  id: string;
  sender: "me" | "them";
  text?: string;
  attachment?: string;
  time: string;
  label: string;
}

const ChatScreen = () => {
  const { width, height } = useWindowDimensions();
  const isMobile = width < 768;

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "them",
      text: "Hi, how can I help?",
      time: dayjs().format("hh:mm A"),
      label: "Support",
    },
  ]);

  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<any>(null);

  const listRef = useRef<FlatList>(null);

  /* ---------------- SEND MESSAGE ---------------- */
  const sendMessage = () => {
    if (!input.trim() && !attachment) return;

    const msg: Message = {
      id: Date.now().toString(),
      sender: "me",
      text: input,
      attachment: attachment?.uri,
      time: dayjs().format("hh:mm A"),
      label: "You",
    };

    setMessages((prev) => [...prev, msg]);
    setInput("");
    setAttachment(null);

    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 80);
  };

  /* ---------------- PICK FILE ---------------- */
  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    if (!res.canceled) setAttachment(res.assets[0]);
  };

  /* ---------------- RENDER MESSAGE ---------------- */
  const renderItem = ({ item }: { item: Message }) => {
    const isMe = item.sender === "me";

    return (
      <View
        style={{
          alignSelf: isMe ? "flex-end" : "flex-start",
          maxWidth: "75%",
          marginBottom: 14,
        }}
      >
        <View
          style={{
            backgroundColor: isMe ? "#2563eb" : "#f1f5f9",
            padding: 12,
            borderRadius: 18,
          }}
        >
          {item.text && (
            <Text style={{ color: isMe ? "#fff" : "#111" }}>{item.text}</Text>
          )}

          {item.attachment && (
            <Image
              source={{ uri: item.attachment }}
              style={{
                width: 200,
                height: 140,
                borderRadius: 10,
                marginTop: 8,
              }}
            />
          )}
        </View>

        <Text
          style={{
            fontSize: 10,
            color: "#64748b",
            marginTop: 4,
            textAlign: isMe ? "right" : "left",
          }}
        >
          {item.time}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f8fafc" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 70 : 0}
    >
      <View style={{ flex: 1 }}>
        {/* ---------------- HEADER ---------------- */}
        <View
          style={{
            padding: 16,
            borderBottomWidth: 1,
            borderColor: "#e5e7eb",
            backgroundColor: "#fff",
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Entypo name="chat" size={20} color="#2563eb" />
          <Text style={{ fontSize: 18, fontWeight: "600" }}>Support Chat</Text>
        </View>

        {/* ---------------- CHAT AREA (FIXED HEIGHT) ---------------- */}
        <View
          style={{
            height: height - 177,
          }}
        >
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 120,
            }}
          />
        </View>

        {/* ---------------- FIXED INPUT BAR ---------------- */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            borderTopWidth: 1,
            borderColor: "#e5e7eb",
            padding: 10,
          }}
        >
          {attachment && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 6,
              }}
            >
              <Text
                style={{
                  flex: 1,
                  fontSize: 12,
                }}
                numberOfLines={1}
              >
                {attachment.name}
              </Text>

              <TouchableOpacity onPress={() => setAttachment(null)}>
                <Ionicons name="close" size={18} color="red" />
              </TouchableOpacity>
            </View>
          )}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <TouchableOpacity onPress={pickFile}>
              <Ionicons name="add" size={22} color="#64748b" />
            </TouchableOpacity>

            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask anything..."
              multiline
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: "#e5e7eb",
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: isMobile ? 8 : 10,
                maxHeight: 46,
              }}
            />

            <TouchableOpacity
              onPress={sendMessage}
              style={{
                backgroundColor: "#2563eb",
                width: 42,
                height: 42,
                borderRadius: 21,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;
