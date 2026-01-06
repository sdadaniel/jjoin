/**
 * 쪼인 상세 탭 관리 훅
 */

import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";

export function useJoinDetailTab() {
    const params = useLocalSearchParams<{ id: string; tab?: string }>();

    // 쿼리 파라미터에서 tab을 읽어서 초기 탭 설정
    const initialTab = (params.tab === "board" ? "board" : "home") as
        | "home"
        | "board";
    const [activeTab, setActiveTab] = useState<"home" | "board">(initialTab);

    const initializeTab = useCallback(() => {
        if (params.tab === "board") {
            setActiveTab("board");
        } else if (params.tab === "home" || !params.tab) {
            setActiveTab("home");
        }
    }, [params.tab]);

    // 쿼리 파라미터의 tab이 변경되면 탭 업데이트
    useEffect(() => {
        initializeTab();
    }, [initializeTab]);

    return {
        activeTab,
        setActiveTab,
    };
}
