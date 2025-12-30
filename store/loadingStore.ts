/**
 * 전역 로딩 상태 관리 스토어 (Zustand)
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface LoadingState {
    isLoading: boolean;
    setLoading: (loading: boolean) => void;
}

export const useLoadingStore = create<LoadingState>()(
    devtools(
        (set) => ({
            isLoading: false,
            setLoading: (loading) =>
                set({ isLoading: loading }, false, "setLoading"),
        }),
        { name: "LoadingStore" }
    )
);
