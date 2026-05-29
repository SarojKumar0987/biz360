import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/Button";

export default function WelcomeScreen() {
  const [name, setName] = useState("");

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-center items-center p-6">
        <Text className="text-3xl font-bold text-blue-600 mb-4">
          Welcome 👋
        </Text>
        <TextInput
          className="
    w-full sm:max-w-sm md:max-w-md lg:max-w-lg 
    text-lg text-gray-600 mb-8 text-center 
    border border-gray-300 rounded-md px-4 py-2
  "
          placeholder="Type something..."
          value={name}
          onChangeText={setName}
        />

        <Text className="text-gray-700 mb-4">
          You typed: {name || "Nothing yet"}
        </Text>

        <Button onPress={() => console.log("Submitted:", name)}>Submit</Button>
      </View>
    </SafeAreaView>
  );
}
