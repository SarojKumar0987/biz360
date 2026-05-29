import { usePathname, useRouter } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";

export default function IndiaRouteRewrite() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // "/in/pricing" → "/pricing"
    const newPath: any = pathname.replace(/^\/in/, "") || "/";

    router.replace(newPath);
  }, []);

  // blank screen while redirecting
  return <View />;
}
