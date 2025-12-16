/**
 * 사용자 인증 상태 관리 스토어 (Zustand)
 */

import { User } from "@/service/member/type";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

interface UserState {
    user: User | null;
    setUser: (user: User | null) => void;
}

export const useUserStore = create<UserState>()(
    devtools(
        persist(
            (set) => ({
                user: null,
                setUser: (user) => set({ user }, false, "setUser"),
            }),
            {
                name: "user-storage",
                storage: createJSONStorage(() => AsyncStorage),
            }
        ),
        { name: "UserStore" }
    )
);
