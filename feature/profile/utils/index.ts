/**
 * 프로필 관련 유틸리티 함수
 */

import regionsGuData from "@/const/regions-gu.json";
import { SelectedRegion } from "@/constants/regions";

interface RegionGuDistrict {
    code: string;
    district: string;
    fullName: string;
}

interface RegionGuData {
    city: string;
    districts: RegionGuDistrict[];
}

/**
 * 선택한 지역의 code 배열을 추출
 * @param regions 선택된 지역 배열
 * @returns 지역 code 배열
 */
export const getRegionCodes = (regions: SelectedRegion[]): string[] => {
    const codes: string[] = [];
    const data = regionsGuData as RegionGuData[];

    for (const region of regions) {
        for (const cityData of data) {
            const regionNameNormalized = region.regionName
                .replace(/특별자치도|특별시|광역시|도/g, "")
                .trim();
            const cityNameNormalized = cityData.city
                .replace(/특별자치도|특별시|광역시|도/g, "")
                .trim();

            if (regionNameNormalized === cityNameNormalized) {
                const district = cityData.districts.find(
                    (d: RegionGuDistrict) => d.district === region.district
                );
                if (district) {
                    codes.push(district.code);
                    break;
                }
            }
        }
    }

    return codes;
};

/**
 * region_codes 배열을 SelectedRegion 배열로 변환
 * @param regionCodes 지역 코드 배열
 * @returns SelectedRegion 배열
 */
export const convertRegionCodesToSelectedRegions = (
    regionCodes: string[]
): SelectedRegion[] => {
    const data = regionsGuData as RegionGuData[];
    const selectedRegions: SelectedRegion[] = [];

    for (const code of regionCodes) {
        for (const cityData of data) {
            const district = cityData.districts.find(
                (d) => d.code === code
            );
            if (district) {
                // fullName을 파싱하여 regionName과 district 추출
                const parts = district.fullName.split(" ");
                if (parts.length >= 2) {
                    const regionName = parts[0];
                    const districtName = parts.slice(1).join(" ");
                    
                    // REGIONS에서 regionId 찾기
                    const regionId = cityData.city
                        .replace(/특별자치도|특별시|광역시|도/g, "")
                        .toLowerCase()
                        .replace(/\s+/g, "-");

                    selectedRegions.push({
                        regionId,
                        regionName,
                        district: districtName,
                        fullName: district.fullName,
                    });
                }
                break;
            }
        }
    }

    return selectedRegions;
};

