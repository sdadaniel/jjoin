/**
 * 카테고리 목록 관리 훅
 * 카테고리 목록을 API에서 가져와 스토리지에 저장하고 관리합니다.
 *
 * 동작 방식:
 * 1. categories가 스토리지에 있으면 스토리지의 값을 사용
 * 2. categories가 없으면 API를 호출하여 한 번만 초기화하고 스토리지에 저장
 * 3. 이후에는 스토리지에 저장된 값을 계속 사용
 */

import { memberService } from "@/service/member/memberService";
import { useCategoriesStore } from "@/store/categoriesStore";
import { useEffect, useRef } from "react";

export function useCategories() {
    const { categories, setCategories } = useCategoriesStore();
    const isLoadingRef = useRef(false);

    useEffect(() => {
        // categories가 없고, 현재 로딩 중이 아니면 API 호출
        if (!categories && !isLoadingRef.current) {
            isLoadingRef.current = true;
            memberService
                .getCategories()
                .then((res) => {
                    setCategories(res);
                })
                .catch((error) => {
                    console.error("카테고리 목록 가져오기 실패:", error);
                })
                .finally(() => {
                    isLoadingRef.current = false;
                });
        }
    }, [categories, setCategories]);

    return {
        categories,
    };
}
