/**
 * 활동지역 선택 모달 컴포넌트
 * Figma 디자인 기반 지역 선택 UI
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { REGIONS, SelectedRegion } from "@/constants/regions";
import { useToast } from "@/context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import {
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Checkbox } from "./Checkbox";
import { PortalModal } from "./PortalModal";

export interface RegionSelectModalProps {
    visible: boolean;
    selectedRegions: SelectedRegion[];
    onClose: () => void;
    onApply: (regions: SelectedRegion[]) => void;
    maxRegions?: number; // 기본값: 3
}

export function RegionSelectModal({
    visible,
    selectedRegions: initialSelectedRegions,
    onClose,
    onApply,
    maxRegions = 3,
}: RegionSelectModalProps) {
    const insets = useSafeAreaInsets();
    const [selectedRegionId, setSelectedRegionId] = useState<string>("seoul");
    const [selectedRegions, setSelectedRegions] = useState<SelectedRegion[]>(
        initialSelectedRegions
    );

    const { showToast } = useToast();

    // 초기 선택 지역이 변경되면 내부 상태 업데이트
    useEffect(() => {
        setSelectedRegions(initialSelectedRegions);
        // 선택된 지역이 있으면 첫 번째 선택된 지역의 regionId로 이동
        if (initialSelectedRegions.length > 0) {
            setSelectedRegionId(initialSelectedRegions[0].regionId);
        }
    }, [initialSelectedRegions]);

    // 모달이 열릴 때 선택된 지역이 있으면 해당 지역으로 이동
    useEffect(() => {
        if (visible && initialSelectedRegions.length > 0) {
            setSelectedRegionId(initialSelectedRegions[0].regionId);
        }
    }, [visible, initialSelectedRegions]);

    const currentRegion =
        REGIONS.find((r) => r.id === selectedRegionId) || REGIONS[0];
    const currentDistricts = currentRegion.districts;

    // 지역이 선택되어 있는지 확인
    const isDistrictSelected = (district: string): boolean => {
        return selectedRegions.some(
            (r) => r.regionId === selectedRegionId && r.district === district
        );
    };

    // 지역 선택/해제
    const toggleDistrict = (district: string) => {
        const fullName = `${currentRegion.name} ${district}`;
        const isSelected = isDistrictSelected(district);

        if (isSelected) {
            // 해제
            setSelectedRegions(
                selectedRegions.filter(
                    (r) =>
                        !(
                            r.regionId === selectedRegionId &&
                            r.district === district
                        )
                )
            );
        } else {
            // 선택 (최대 개수 체크)
            if (selectedRegions.length >= maxRegions) {
                showToast(`최대 ${maxRegions}개까지 선택할 수 있어요`);
                return;
            }
            setSelectedRegions([
                ...selectedRegions,
                {
                    regionId: selectedRegionId,
                    regionName: currentRegion.name,
                    district,
                    fullName,
                },
            ]);
        }
    };

    // 선택한 지역 삭제
    const removeRegion = (index: number) => {
        setSelectedRegions(selectedRegions.filter((_, i) => i !== index));
    };

    // 초기화
    const handleReset = () => {
        setSelectedRegions([]);
    };

    // 적용
    const handleApply = () => {
        onApply(selectedRegions);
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

                        {/* 오른쪽: 기초자치단체 */}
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
                                        onPress={() => toggleDistrict(district)}
                                    >
                                        <Checkbox
                                            checked={isSelected}
                                            onPress={() =>
                                                toggleDistrict(district)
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
                            {selectedRegions.length === 0 ? (
                                <Text style={styles.emptyText}>
                                    활동할 지역을 1개 이상 선택해주세요.
                                </Text>
                            ) : (
                                selectedRegions.map((region, index) => (
                                    <View
                                        key={index}
                                        style={styles.selectedChip}
                                    >
                                        <Text style={styles.selectedChipText}>
                                            {region.fullName}
                                        </Text>
                                        <Pressable
                                            onPress={() => removeRegion(index)}
                                            style={styles.removeButton}
                                        >
                                            <MaterialIcons
                                                name="close"
                                                size={16}
                                                color={Colors.extra[700]}
                                            />
                                        </Pressable>
                                    </View>
                                ))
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
                                    selectedRegions.length === 0 &&
                                        styles.applyButtonDisabled,
                                ]}
                                onPress={handleApply}
                                disabled={selectedRegions.length === 0}
                            >
                                <Text
                                    style={[
                                        styles.applyButtonText,
                                        selectedRegions.length === 0 &&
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
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: Platform.OS === "ios" ? 54 : 20,
        paddingBottom: 16,
        height: 54,
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[200],
    },
    backButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        textAlign: "center",
    },
    headerSpacer: {
        width: 24,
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
        height: 45,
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
    selectedChip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.extra[100],
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: BorderRadius.md,
        gap: 8,
    },
    selectedChipText: {
        ...Typography.bodyMedium,
        color: Colors.extra[700],
    },
    removeButton: {
        width: 16,
        height: 16,
        alignItems: "center",
        justifyContent: "center",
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
