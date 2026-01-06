/**
 * 전역 확인 모달 상태 관리 스토어 (Zustand)
 */

import React from "react";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

export interface ConfirmModalConfig {
    visible: boolean;
    content?: React.ReactNode;
    leftText?: string;
    rightText?: string;
    leftVariant?: "fill" | "line";
    rightVariant?: "fill" | "line";
    leftColor?: "primary" | "extra";
    rightColor?: "primary" | "extra";
    leftButtonFlex?: number;
    rightButtonFlex?: number;
    onLeftPress?: () => void;
    onRightPress?: () => void;
}

interface ConfirmModalState {
    config: ConfirmModalConfig;
    show: (config: Omit<ConfirmModalConfig, "visible">) => void;
    hide: () => void;
}

const defaultConfig: ConfirmModalConfig = {
    visible: false,
    leftText: "확인",
    rightText: "취소",
    leftVariant: "fill",
    rightVariant: "line",
    leftColor: "primary",
    rightColor: "primary",
    leftButtonFlex: 1,
    rightButtonFlex: 1,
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
