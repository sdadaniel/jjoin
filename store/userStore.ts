/**
 * 사용자 인증 상태 관리 스토어 (Zustand)
 */

import { User } from "@/service/member/type";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface UserState {
    user: User | null;
    setUser: (user: User | null) => void;
}

export const useUserStore = create<UserState>()(
    devtools(
        (set) => ({
            user: null,
            setUser: (user) => set({ user }, false, "setUser"),
        }),
        { name: "UserStore" }
    )
);
