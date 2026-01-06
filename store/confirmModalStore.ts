/**
 * 전역 확인 모달 상태 관리 스토어 (Zustand)
 */

import React from "react";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

export interface ConfirmModalConfig {
    visible: boolean;
    content?: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: "fill" | "line";
    cancelVariant?: "fill" | "line";
    confirmColor?: "primary" | "extra";
    cancelColor?: "primary" | "extra";
    confirmButtonFlex?: number;
    cancelButtonFlex?: number;
    onConfirm?: () => void;
    onClose?: () => void;
}

interface ConfirmModalState {
    config: ConfirmModalConfig;
    show: (config: Omit<ConfirmModalConfig, "visible">) => void;
    hide: () => void;
}

const defaultConfig: ConfirmModalConfig = {
    visible: false,
    confirmText: "확인",
    cancelText: "취소",
    confirmVariant: "fill",
    cancelVariant: "line",
    confirmColor: "primary",
    cancelColor: "primary",
    confirmButtonFlex: 1,
    cancelButtonFlex: 1,
};

export const useConfirmModalStore = create<ConfirmModalState>()(
    devtools(
        (set) => ({
            config: defaultConfig,
            show: (config) =>
                set(
                    {
                        config: {
                            ...defaultConfig,
                            ...config,
                            visible: true,
                        },
                    },
                    false,
                    "showConfirmModal"
                ),
            hide: () =>
                set(
                    (state) => ({
                        config: {
                            ...state.config,
                            visible: false,
                        },
                    }),
                    false,
                    "hideConfirmModal"
                ),
        }),
        { name: "ConfirmModalStore" }
    )
);
