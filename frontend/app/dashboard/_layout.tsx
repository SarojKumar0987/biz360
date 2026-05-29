import DashboardInnerLayout from "@/components/dashboard/DashboardInnerLayout";
import { Slot } from "expo-router";
import React from "react";
import { Dimensions } from "react-native";
// import { Provider as PaperProvider } from "react-native-paper";
import ProtectedRoute from "../../components/ProtectedRoute";
import { SidebarProvider } from "../context/SidebarContext";

const SCREEN_WIDTH = Dimensions.get("window").width;
const isMobile = SCREEN_WIDTH < 1024;

// function DashboardInnerLayout() {
//   const { contentOffset, widthAnim } = useSidebar();

//   return (
//     <SafeAreaView className="flex-1 flex-row bg-gray-100">
//       {/* --- SIDEBAR --- */}
//       <SafeAreaView
//         className={isMobile ? "z-40" : "z-70"}
//         style={{
//           position: "absolute",
//           top: 0,
//           bottom: 0,
//           left: 0,
//           width: isMobile ? SCREEN_WIDTH * 0 : 250,
//           elevation: 20,
//         }}
//       >
//         <Sidebar />
//       </SafeAreaView>

//       {/* --- MAIN CONTENT --- */}
//       <Animated.View
//         className="flex-1"
//         style={{
//           transform: isMobile ? [] : [{ translateX: contentOffset }],
//           width: isMobile ? "100%" : widthAnim,
//         }}
//       >
//         {/* Header */}
//         <SafeAreaView className="absolute top-0 left-0 right-0 z-40">
//           <Header />
//         </SafeAreaView>

//         {/* Page Content */}
//         <SafeAreaView style={{ flex: 1, paddingTop: 60 }}>
//           <ScrollView
//             style={{ flex: 1 }}
//             contentContainerStyle={{
//               paddingHorizontal: 20,
//               paddingTop: 20,
//               paddingBottom: 40,
//               minHeight: "100%",
//             }}
//             showsVerticalScrollIndicator={true}
//           >
//             <Slot />
//           </ScrollView>
//         </SafeAreaView>
//       </Animated.View>
//     </SafeAreaView>
//   );
// }

export default function DashboardLayout() {
  return (
    <SidebarProvider>
      {/* <PaperProvider> */}
      <ProtectedRoute>
        <DashboardInnerLayout>
          <Slot />
        </DashboardInnerLayout>
      </ProtectedRoute>
      {/* </PaperProvider> */}
    </SidebarProvider>
  );
}
