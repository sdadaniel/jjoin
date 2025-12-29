import regionsGuData from "@/const/regions-gu.json";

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
 * 시/도 이름을 간단한 형식으로 변환 (예: "서울특별시" → "서울")
 */
export function simplifyCityName(cityName: string): string {
    return cityName.replace(/특별자치도|특별시|광역시|도/g, "").trim();
}

/**
 * region_codes 배열을 한국어 주소 문자열로 변환
 * @param regionCodes 지역 코드 배열 (예: ["1111000000", "1114000000"])
 * @returns 한국어 주소 문자열 (예: "서울•종로구/서울•강서구")
 */
export function formatRegionCodes(regionCodes?: string[] | null): string {
    if (!regionCodes || regionCodes.length === 0) {
        return "지역 정보 없음";
    }

    const data = regionsGuData as RegionGuData[];
    const formattedNames: string[] = [];

    for (const code of regionCodes) {
        // regions-gu.json에서 해당 코드를 찾기
        for (const cityData of data) {
            const district = cityData.districts.find((d) => d.code === code);
            if (district) {
                // fullName을 파싱하여 "시/도•구/시/군" 형식으로 변환
                const parts = district.fullName.split(" ");
                if (parts.length >= 2) {
                    const city = simplifyCityName(parts[0]);
                    const districtName = parts.slice(1).join(" ");
                    formattedNames.push(`${city}•${districtName}`);
                } else {
                    // 예외 처리: 형식이 예상과 다를 경우
                    formattedNames.push(district.fullName);
                }
                break;
            }
        }
    }

    if (formattedNames.length === 0) {
        return "지역 정보 없음";
    }

    return formattedNames.join(" / ");
}
