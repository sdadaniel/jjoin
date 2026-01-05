/**
 * Room 데이터를 JoinItem으로 변환하는 유틸 함수
 */

import { formatRegionCodes } from "@/util/regions";
import { JoinItem } from "../types";

type Category = {
    id: number | string;
    first_depth?: string | null;
    second_depth?: string | null;
    name?: string;
};

type Room = {
    id: number | string;
    category_id: number | string;
    name: string;
    description?: string | null;
    region_code?: string | null;
    member_count?: number | null;
    max_members?: number | null;
    main_file_url?: string | null;
    file_url?: string[] | null;
};

export function transformRoomToJoinItem(
    room: Room,
    categories?: Category[] | null
): JoinItem {
    // category 정보 찾기
    const category = categories?.find(
        (cat) => cat.id === room.category_id || cat.id.toString() === room.category_id.toString()
    );
    const categoryName = category
        ? `${category.first_depth || ""}•${category.second_depth || ""}`
        : "기타";

    // location 변환
    const location = room.region_code
        ? formatRegionCodes([room.region_code])
        : "";

    // status 변환
    const memberCount = room.member_count || 0;
    const maxMembers = room.max_members || 0;
    const status =
        memberCount >= maxMembers
            ? `${maxMembers}/${maxMembers} 모집완료`
            : `${memberCount}/${maxMembers} 모집중`;

    // image 변환
    const image =
        room.main_file_url ||
        (room.file_url && room.file_url.length > 0
            ? room.file_url[0]
            : null);

    return {
        id: room.id.toString(),
        category: categoryName,
        title: room.name,
        description: room.description || "",
        location: location,
        status: status,
        image: image,
    };
}
