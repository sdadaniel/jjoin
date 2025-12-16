/**
 * 쪼인 만들기 폼 상태 관리 Context
 */

import { SelectedRegion } from "@/constants/regions";
import { createContext, ReactNode, useContext, useState } from "react";

export interface SelectedCategory {
    mainCategory: string;
    subCategory: string;
}

export interface MakeJoinFormData {
    // 쪼인명 (2-30자)
    title: string;
    setTitle: (value: string) => void;

    // 카테고리 (대카테고리-소카테고리)
    selectedCategory: SelectedCategory | null;
    setSelectedCategory: (value: SelectedCategory | null) => void;

    // 활동지역 (1-5개)
    selectedRegions: SelectedRegion[];
    setSelectedRegions: (value: SelectedRegion[]) => void;

    // 모임소개 (500자 제한)
    description: string;
    setDescription: (value: string) => void;

    // 대표사진 (최대 5장)
    images: string[];
    setImages: (value: string[]) => void;

    // 최대정원 (2-300명)
    maxParticipants: string;
    setMaxParticipants: (value: string) => void;

    // 에러 상태
    errors: Record<string, string>;
    setError: (field: string, message: string) => void;
    clearError: (field: string) => void;
    clearAllErrors: () => void;

    // 유효성 검사
    isFormValid: boolean;
    validateForm: () => void;
}

const MakeJoinContext = createContext<MakeJoinFormData | undefined>(undefined);

export function MakeJoinProvider({ children }: { children: ReactNode }) {
    const [title, setTitle] = useState("");
    const [selectedCategory, setSelectedCategory] =
        useState<SelectedCategory | null>(null);
    const [selectedRegions, setSelectedRegions] = useState<SelectedRegion[]>(
        []
    );
    const [description, setDescription] = useState("");
    const [images, setImages] = useState<string[]>([]);
    const [maxParticipants, setMaxParticipants] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    const setError = (field: string, message: string) => {
        setErrors((prev) => ({ ...prev, [field]: message }));
    };

    const clearError = (field: string) => {
        setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    };

    const clearAllErrors = () => {
        setErrors({});
    };

    // 유효성 검사 함수
    const validateForm = () => {
        clearAllErrors();

        // 쪼인명 검사
        if (title.trim().length === 0) {
            setError("title", "쪼인명을 입력해주세요");
        } else if (title.trim().length < 2) {
            setError("title", "2자 이상 입력해주세요");
        } else if (title.trim().length > 30) {
            setError("title", "30자 이내로 작성해주세요");
        }

        // 카테고리 검사
        if (!selectedCategory) {
            setError("category", "카테고리를 선택해주세요");
        }

        // 활동지역 검사
        if (selectedRegions.length === 0) {
            setError("regions", "활동지역을 선택해주세요");
        } else if (selectedRegions.length > 5) {
            setError("regions", "활동지역은 최대 5개까지 선택할 수 있어요");
        }

        // 모임소개 검사
        if (description.trim().length === 0) {
            setError("description", "모임소개를 입력해주세요");
        }

        // 대표사진 검사
        if (images.length === 0) {
            setError("images", "대표사진을 선택해주세요");
        }

        // 최대정원 검사
        if (maxParticipants.trim().length === 0) {
            setError("maxParticipants", "최대정원을 입력해주세요");
        } else {
            const maxParticipantsNum = parseInt(maxParticipants, 10);
            if (
                isNaN(maxParticipantsNum) ||
                maxParticipantsNum < 2 ||
                maxParticipantsNum > 300
            ) {
                setError(
                    "maxParticipants",
                    "최대 정원은 2명 이상, 300명 이하로 설정할 수 있어요"
                );
            }
        }
    };

    // 유효성 검사
    const isFormValid = (() => {
        // 필수 필드 체크
        if (title.trim().length < 2 || title.trim().length > 30) return false;
        if (!selectedCategory) return false;
        if (selectedRegions.length < 1 || selectedRegions.length > 5)
            return false;
        if (description.trim().length === 0) return false;
        if (images.length === 0) return false;
        const maxParticipantsNum = parseInt(maxParticipants, 10);
        if (
            isNaN(maxParticipantsNum) ||
            maxParticipantsNum < 2 ||
            maxParticipantsNum > 300
        )
            return false;

        // 에러가 있으면 false
        if (Object.keys(errors).length > 0) return false;

        return true;
    })();

    const value: MakeJoinFormData = {
        title,
        setTitle,
        selectedCategory,
        setSelectedCategory,
        selectedRegions,
        setSelectedRegions,
        description,
        setDescription,
        images,
        setImages,
        maxParticipants,
        setMaxParticipants,
        errors,
        setError,
        clearError,
        clearAllErrors,
        isFormValid,
        validateForm,
    };

    return (
        <MakeJoinContext.Provider value={value}>
            {children}
        </MakeJoinContext.Provider>
    );
}

export function useMakeJoin() {
    const context = useContext(MakeJoinContext);
    if (context === undefined) {
        throw new Error("useMakeJoin must be used within a MakeJoinProvider");
    }
    return context;
}
