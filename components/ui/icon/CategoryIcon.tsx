import { Image, View } from "react-native";
import { SvgUri } from "react-native-svg";

export type CategoryIconName =
    | "sport"
    | "outdoor"
    | "social"
    | "hobby"
    | "culture"
    | "self"
    | "etc";

export interface CategoryIconProps {
    name: CategoryIconName;
    size?: number;
    disabled?: boolean;
}

// SVG 자산 매핑
const iconMap: Record<CategoryIconName, number> = {
    sport: require("@/assets/icons/category/sport.svg"),
    outdoor: require("@/assets/icons/category/outdoor.svg"),
    social: require("@/assets/icons/category/social.svg"),
    hobby: require("@/assets/icons/category/hobby.svg"),
    culture: require("@/assets/icons/category/culture.svg"),
    self: require("@/assets/icons/category/self.svg"),
    etc: require("@/assets/icons/category/etc.svg"),
};

export function CategoryIcon({
    name,
    size = 36,
    disabled = false,
}: CategoryIconProps) {
    const asset = iconMap[name];
    const uri = Image.resolveAssetSource(asset)?.uri;

    if (!uri) {
        return null;
    }

    const iconSize = size * 0.72; // 살짝 여백을 두어 사각 배경 안에 배치

    // 비활성 시엔 투명도만 낮추어 처리
    return (
        <View
            style={{
                width: size,
                height: size,
                borderRadius: size * 0.25,
                backgroundColor: "#F5F5F5",
                alignItems: "center",
                justifyContent: "center",
                opacity: disabled ? 0.5 : 1,
            }}
        >
            <SvgUri uri={uri} width={iconSize} height={iconSize} />
        </View>
    );
}
