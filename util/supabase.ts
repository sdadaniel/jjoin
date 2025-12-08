import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import "react-native-url-polyfill/auto";

// 안드로이드 에뮬레이터에서는 10.0.2.2를 사용해야 호스트 머신에 접근 가능
// iOS 시뮬레이터와 실제 기기는 127.0.0.1 사용 가능
const getSupabaseUrl = () => {
    if (Platform.OS === "android") {
        // 안드로이드 에뮬레이터의 경우
        return "http://10.0.2.2:44321";
    }
    // iOS 시뮬레이터 및 실제 기기
    return "http://127.0.0.1:44321";
};

export const supabase = createClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL || "",
    process.env.EXPO_PUBLIC_EXPO_PUBLISHABLE_KEY || "", // anon key (publishable key와 동일)
    {
        auth: {
            storage: AsyncStorage,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false,
        },
    }
);
