/**
 * 활동지역 선택 모달 컴포넌트 (단일 선택)
 * Figma 디자인 기반 지역 선택 UI - 오른쪽 영역은 라디오 버튼
 */

import { PortalModal, Radio, Tag } from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { REGIONS, SelectedRegion } from "@/constants/regions";
import { simplifyCityName } from "@/util/regions";
import { useEffect, useRef, useState } from "react";
import {
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface RegionSelectModalSingleProps {
    visible: boolean;
    selectedRegion: SelectedRegion | null;
    onClose: () => void;
    onApply: (region: SelectedRegion | null) => void;
}

export function RegionSelectModalSingle({
    visible,
    selectedRegion: initialSelectedRegion,
    onClose,
    onApply,
}: RegionSelectModalSingleProps) {
    const insets = useSafeAreaInsets();
    const [selectedRegionId, setSelectedRegionId] = useState<string>("seoul");
    const [selectedRegion, setSelectedRegion] = useState<SelectedRegion | null>(
        initialSelectedRegion
    );
    const prevVisibleRef = useRef(visible);

    // 모달이 열릴 때마다 초기 상태로 리셋 (false -> true로 변경될 때만)
    useEffect(() => {
        const wasVisible = prevVisibleRef.current;
        const isVisible = visible;

        // 모달이 닫혔다가 다시 열릴 때만 초기화
        if (!wasVisible && isVisible) {
            setSelectedRegion(initialSelectedRegion);
            // 선택된 지역이 있으면 해당 지역의 regionId로 이동
            if (initialSelectedRegion) {
                setSelectedRegionId(initialSelectedRegion.regionId);
            } else {
                // 선택된 지역이 없으면 기본값(seoul)으로 설정
                setSelectedRegionId("seoul");
            }
        }

        prevVisibleRef.current = visible;
    }, [visible, initialSelectedRegion]);

    const currentRegion =
        REGIONS.find((r) => r.id === selectedRegionId) || REGIONS[0];
    const currentDistricts = currentRegion.districts;

    // 지역이 선택되어 있는지 확인
    const isDistrictSelected = (district: string): boolean => {
        return (
            selectedRegion?.regionId === selectedRegionId &&
            selectedRegion?.district === district
        );
    };

    // 지역 선택 (단일 선택 - 라디오)
    const selectDistrict = (district: string) => {
        const fullName = `${currentRegion.name} ${district}`;
        setSelectedRegion({
            regionId: selectedRegionId,
            regionName: currentRegion.name,
            district,
            fullName,
        });
    };

    // 초기화
    const handleReset = () => {
        setSelectedRegion(null);
    };

    // 적용
    const handleApply = () => {
        onApply(selectedRegion);
        onClose();
    };

    return (
        <>
            <PortalModal
                visible={visible}
                animationType="slide"
                transparent={false}
                onRequestClose={onClose}
                title="활동지역"
            >
                <View style={styles.container}>
                    <View style={styles.regionContainer}>
                        {/* 왼쪽: 광역자치단체 */}

                        <ScrollView
                            style={styles.regionList}
                            showsVerticalScrollIndicator={false}
                        >
                            {REGIONS.map((region) => (
                                <Pressable
                                    key={region.id}
                                    style={[
                                        styles.regionItem,
                                        selectedRegionId === region.id &&
                                            styles.regionItemSelected,
                                    ]}
                                    onPress={() =>
                                        setSelectedRegionId(region.id)
                                    }
                                >
                                    <Text
                                        style={[
                                            styles.regionText,
                                            selectedRegionId === region.id &&
                                                styles.regionTextSelected,
                                        ]}
                                    >
                                        {region.name}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>

                        {/* 구분선 */}
                        <View style={styles.divider} />

                        {/* 오른쪽: 기초자치단체 (라디오 버튼) */}
                        <ScrollView
                            style={styles.districtList}
                            showsVerticalScrollIndicator={false}
                        >
                            {currentDistricts.map((district) => {
                                const isSelected = isDistrictSelected(district);
                                return (
                                    <Pressable
                                        key={district}
                                        style={[
                                            styles.districtItem,
                                            isSelected &&
                                                styles.districtItemSelected,
                                        ]}
                                        onPress={() => selectDistrict(district)}
                                    >
                                        <Radio
                                            selected={isSelected}
                                            onPress={() =>
                                                selectDistrict(district)
                                            }
                                        />
                                        <Text
                                            style={[
                                                styles.districtText,
                                                isSelected &&
                                                    styles.districtTextSelected,
                                            ]}
                                        >
                                            {district}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </ScrollView>
                    </View>

                    {/* 선택한 활동 지역 */}
                    <View style={styles.selectedContainer}>
                        <Text style={styles.selectedTitle}>
                            선택한 활동 지역
                        </Text>
                        <View style={styles.selectedList}>
                            {selectedRegion ? (
                                (() => {
                                    const parts =
                                        selectedRegion.fullName.split(" ");
                                    const city = simplifyCityName(parts[0]);
                                    const district = parts.slice(1).join(" ");
                                    const formattedLabel = `${city}•${district}`;

                                    return (
                                        <Tag
                                            label={formattedLabel}
                                            onPress={() =>
                                                setSelectedRegion(null)
                                            }
                                        />
                                    );
                                })()
                            ) : (
                                <Text style={styles.emptyText}>
                                    활동할 지역을 선택해주세요.
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* 하단 버튼 */}
                    <View
                        style={[
                            styles.buttonContainer,
                            {
                                paddingBottom: Math.max(
                                    insets.bottom,
                                    Platform.OS === "ios" ? 20 : 20
                                ),
                            },
                        ]}
                    >
                        <View style={styles.buttonRow}>
                            <Pressable
                                style={[styles.button, styles.resetButton]}
                                onPress={handleReset}
                            >
                                <Text style={styles.resetButtonText}>
                                    초기화
                                </Text>
                            </Pressable>
                            <Pressable
                                style={[
                                    styles.button,
                                    styles.applyButton,
                                    !selectedRegion &&
                                        styles.applyButtonDisabled,
                                ]}
                                onPress={handleApply}
                                disabled={!selectedRegion}
                            >
                                <Text
                                    style={[
                                        styles.applyButtonText,
                                        !selectedRegion &&
                                            styles.applyButtonTextDisabled,
                                    ]}
                                >
                                    적용
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </PortalModal>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    regionContainer: {
        flex: 1,
        flexDirection: "row",
    },
    regionList: {
        width: "50%",
        backgroundColor: Colors.white,
    },
    regionItem: {
        height: 48,
        paddingHorizontal: 20,
        justifyContent: "center",
        backgroundColor: Colors.white,
    },
    regionItemSelected: {
        backgroundColor: Colors.primary[100],
    },
    regionText: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    regionTextSelected: {
        color: Colors.primary[300],
        fontWeight: "600",
    },
    divider: {
        width: 1,
        backgroundColor: Colors.extra[300],
    },
    districtList: {
        width: "50%",
        backgroundColor: Colors.white,
    },
    districtItem: {
        height: 48,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        gap: 12,
    },
    districtItemSelected: {
        backgroundColor: Colors.primary[100],
    },
    districtText: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    districtTextSelected: {
        color: Colors.primary[300],
        fontWeight: "600",
    },
    selectedContainer: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
    selectedTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        marginBottom: 16,
    },
    selectedList: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        minHeight: 36,
    },
    emptyText: {
        ...Typography.bodyLarge,
        color: Colors.extra[400],
    },
    buttonContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
    buttonRow: {
        flexDirection: "row",
        gap: 12,
    },
    button: {
        flex: 1,
        height: 51,
        borderRadius: BorderRadius.md,
        alignItems: "center",
        justifyContent: "center",
    },
    resetButton: {
        flex: 1,
        backgroundColor: Colors.extra[200],
    },
    resetButtonText: {
        ...Typography.bodyLarge,
        color: Colors.extra[600],
        fontWeight: "600",
    },
    applyButton: {
        flex: 2,
        backgroundColor: Colors.primary[300],
    },
    applyButtonDisabled: {
        backgroundColor: Colors.extra[300],
    },
    applyButtonText: {
        ...Typography.bodyLarge,
        color: Colors.white,
        fontWeight: "600",
    },
    applyButtonTextDisabled: {
        color: Colors.extra[500],
    },
});
