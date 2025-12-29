/**
 * 카테고리 목록 관리 스토어 (Zustand)
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

export interface Category {
    id: number;
    name: string;
    [key: string]: any;
}

interface CategoriesState {
    categories: Category[] | null;
    setCategories: (categories: Category[]) => void;
}

export const useCategoriesStore = create<CategoriesState>()(
    devtools(
        persist(
            (set) => ({
                categories: null,
                setCategories: (categories) =>
                    set({ categories }, false, "setCategories"),
            }),
            {
                name: "categories-storage",
                storage: createJSONStorage(() => AsyncStorage),
            }
        ),
        { name: "CategoriesStore" }
    )
);
