import CreateAccountSteps from "@/components/createAccount/CreateAccountSteps";
import MobileNumberScreen from "@/components/createAccount/MobileNumberScreen";
import Header from "@/components/Header";
import React, { useState } from "react";
import { Dimensions, ScrollView, View } from "react-native";

const { height } = Dimensions.get("window");

const signup = () => {
  const [steps, setSteps] = useState(1);

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, minHeight: height - 80 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-1 bg-white">
        <Header />
        <View className="flex-1 w-full items-center justify-center">
          {steps === 1 ? (
            <CreateAccountSteps nextSteps={() => setSteps(2)} />
          ) : steps === 2 ? (
            <MobileNumberScreen />
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
};

export default signup;
