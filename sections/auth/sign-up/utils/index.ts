/**
 * 회원가입 관련 유틸리티 함수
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
 * 선택한 지역을 문자열로 변환
 * @param regions 선택된 지역 배열
 * @returns 지역 이름들을 쉼표로 구분한 문자열
 */
export const formatRegions = (regions: SelectedRegion[]): string => {
    return regions.map((r) => r.fullName).join(", ");
};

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
