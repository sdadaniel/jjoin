/**
 * 활동지역 태그 컴포넌트 (레거시 호환성)
 * @deprecated Tag 컴포넌트를 사용하세요
 */

import { Tag, TagProps } from "./Tag";

export interface RegionTagProps extends TagProps {}

/**
 * @deprecated Tag 컴포넌트를 사용하세요
 */
export function RegionTag(props: RegionTagProps) {
    return <Tag {...props} />;
}
