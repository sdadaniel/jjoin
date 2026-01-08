import { supabase } from "@/util/supabase";

/**
 * Room 정보 타입
 */
export interface Room {
    id: number;
    name: string;
    file_url: string[];
    link_url: string | null;
    member_id: number;
    created_at: string;
    deleted_at: string | null;
    updated_at: string | null;
    category_id: number;
    description: string;
    max_members: number;
    region_code: string;
    approval_type: string;
    main_file_url: string;
    member_count: number;
}

/**
 * getRoomByMemberId 반환 타입
 * room_member 테이블에서 조회하므로 room이 중첩된 형태로 반환됨
 */
export type RoomByMemberIdResponse = {
    room: Room;
}[];

/**
 * insertRoom 파라미터 타입
 */
export interface InsertRoomParams {
    member_id: number;
    name: string;
    category_id: number;
    description: string;
    region_code: string;
    max_members: number;
    link_url?: string;
    file_url: string[];
    main_file_url: string;
}

/**
 * Member 정보 타입 (room_member의 member 관계)
 */
export interface Member {
    id: number;
    uuid: string;
    gender: string;
    file_url: string;
    nickname: string;
    birth_date: string;
    created_at: string;
    introduction: string | null;
    meeting_form: string;
    meeting_frequency: string;
    meeting_atmosphere: string;
}

/**
 * RoomMember 정보 타입
 */

export interface RoomMember {
    id: number;
    type: string;
    member: Member;

    reason: string | null;
    room_id: number;
    member_id: number;
    created_at: string;
    treated_at: string | null;
    updated_at: Date | null;
    approval_at: Date | null;
    terminated_at: Date | null;
    treat_member_id: number | null;
}

/**
 * getRoomByRoomId 반환 타입
 * room_member와 member_count를 포함한 Room 정보
 */
export interface RoomDetail extends Room {
    member_count: number;
    room_member: RoomMember[];
}

export type RoomDetailResponse = RoomDetail;

export class RoomService {
    async findRoomByCategoryId(
        category_dep1_name: string,
        category_dep2_name: string,
        limit: number = 3
    ): Promise<any> {
        let category_id: { id: number }[] | null = null;

        if (category_dep1_name && category_dep1_name !== "all") {
            let categoryQuery = supabase
                .from("category")
                .select("id")
                .eq("first_depth", category_dep1_name);

            if (category_dep2_name && category_dep2_name !== "all") {
                categoryQuery = categoryQuery.eq(
                    "second_depth",
                    category_dep2_name
                );
            }

            let { data, error: category_error } = await categoryQuery;

            if (category_error) {
                throw category_error;
            }

            category_id = data;
        }

        let query = supabase
            .from("room")
            .select(`*,member_count`)
            .is("deleted_at", null)
            .order("member_count", { ascending: false })
            .limit(limit);

        if (category_id && category_id.length > 0) {
            query = query.in(
                "category_id",
                category_id.map((c) => c.id)
            );
        }

        let { data: rooms, error } = await query;

        if (error) {
            throw error;
        }

        return rooms || [];
    }

    async getRoomByRoomId(id: number): Promise<RoomDetail> {
        let { data: room, error } = await supabase
            .from("room")
            .select(
                `*,room_member(*,member!JJOIN_MEMBER_member_id_fkey1(*)),member_count`
            )
            .is("deleted_at", null)
            .eq("id", id)
            .single();
        if (error) {
            throw error;
        }

        // room_member 배열에서 terminated_at가 null인 것만 필터링
        if (room && room.room_member) {
            room.room_member = room.room_member.filter(
                (member: RoomMember) => member.terminated_at === null
            );
            // 필터링된 member 개수로 member_count 업데이트
            room.member_count = room.room_member.length;
        }

        return room;
    }

    async getRoomByMemberId(id: number): Promise<RoomByMemberIdResponse> {
        let { data: room, error } = await supabase
            .from("room_member")
            .select(`room(*,member_count)`)
            .eq("member_id", id)
            .is("room.deleted_at", null)
            .is("terminated_at", null)
            .order("created_at", { ascending: false });
        if (error) {
            throw error;
        }

        return room as unknown as RoomByMemberIdResponse;
    }

    async findMemberByRoomId(id: number): Promise<any> {
        let { data: roomMember, error } = await supabase
            .from("room_member")
            .select(`member!JJOIN_MEMBER_member_id_fkey1(*)`)
            .is("room.deleted_at", null)
            .eq("room_id", id);
        if (error) {
            throw error;
        }

        return roomMember;
    }

    async insertRoom(insertRoom: InsertRoomParams): Promise<Room> {
        let { data: room, error } = await supabase
            .from("room")
            .insert([
                {
                    member_id: insertRoom.member_id,
                    name: insertRoom.name,
                    category_id: insertRoom.category_id,
                    description: insertRoom.description,
                    region_code: insertRoom.region_code,
                    max_members: insertRoom.max_members,
                    approval_type: "AUTO",
                    link_url: insertRoom.link_url,
                    file_url: insertRoom.file_url,
                    main_file_url: insertRoom.main_file_url,
                },
            ])
            .select()
            .single();

        if (error) {
            throw error;
        }

        if (room) {
            //잘만들어졌따는거니 room member 도 채워주기 아님 트리거 확인해볼것
            let { error } = await supabase.from("room_member").insert([
                {
                    room_id: room.id,
                    member_id: room.member_id,
                    type: "ADMIN",
                },
            ]);
            if (error) {
                throw error;
            }
        }
        return room;
    }

    async updateRoom(updateRoom: any): Promise<any> {
        console.log(updateRoom);
        let { data: room, error } = await supabase
            .from("room")
            .update({
                name: updateRoom.name,
                category_id: updateRoom.category_id,
                description: updateRoom.description,
                region_code: updateRoom.region_code,
                max_members: updateRoom.max_members,
                approval_type: "AUTO",
                link_url: updateRoom.link_url,
                file_url: updateRoom.file_url,
                main_file_url: updateRoom.main_file_url,
                updated_at: new Date().toISOString(),
            })
            .eq("id", updateRoom.id)
            .select();

        if (error) {
            throw error;
        }
        return room;
    }

    async deleteRoomByRoomId(id: number): Promise<any> {
        let { data: room, error } = await supabase
            .from("room")
            .update({
                deleted_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            })
            .eq("id", id)
            .select();

        if (error) {
            throw error;
        }

        return room;
    }

    async updateMemberByRMId(updateRoomMember: any): Promise<any> {
        let { data: roomMember, error } = await supabase
            .from("room_member")
            .update({
                type: updateRoomMember.type,
                treated_at: new Date().toISOString(),
                reason: updateRoomMember.reason,
                treat_member_id: updateRoomMember.treat_member_id,
            })
            .eq("member_id", updateRoomMember.member_id)
            .eq("room_id", updateRoomMember.room_id)
            .select();

        if (error) {
            throw error;
        }
        return roomMember;
    }
    async deleteMemberByRMId(deleteRoomMember: any): Promise<any> {
        let { data: roomMember, error } = await supabase
            .from("room_member")
            .update({
                type: "BANNED",
                reason: deleteRoomMember.reason,
                treat_member_id: deleteRoomMember.treat_member_id,
            })
            .eq("member_id", deleteRoomMember.member_id)
            .eq("room_id", deleteRoomMember.room_id)
            .select();

        if (error) {
            throw error;
        }
        return roomMember;
    }
    async transRoom(transRoom: any): Promise<any> {
        let { data: roomMember, error } = await supabase
            .from("room_member")
            .upsert([
                {
                    member_id: transRoom.giverId,
                    room_id: transRoom.id,
                    type: "NORMAL",
                    treated_at: new Date().toISOString(),
                },
                {
                    member_id: transRoom.takerId,
                    room_id: transRoom.id,
                    type: "ADMIN",
                    treated_at: new Date().toISOString(),
                },
            ])
            .select();

        if (error) {
            throw error;
        }
        return roomMember;
    }
    async joinRoom(joinRoomMember: {
        room_id: number;
        member_id: number;
    }): Promise<any> {
        let { data: roomMember, error } = await supabase
            .from("room_member")
            .insert({
                room_id: joinRoomMember.room_id,
                member_id: joinRoomMember.member_id,
                type: "NORMAL", //지금은 모두 자동승인
            })
            .select();

        if (error) {
            throw error;
        }
        return roomMember;
    }
    async exitRoom(exitRoomMember: any): Promise<any> {
        let { data: roomMember, error } = await supabase
            .from("room_member")
            .delete()
            .eq("room_id", exitRoomMember.room_id)
            .eq("member_id", exitRoomMember.member_id)
            .select();

        if (error) {
            throw error;
        }
        return roomMember;
    }
}

// 싱글톤 인스턴스
let roomServiceInstance: RoomService | null = null;

/**
 * RoomService 싱글톤 인스턴스 가져오기
 * 첫 호출 시 인스턴스를 생성하고, 이후 호출에서는 동일한 인스턴스를 반환합니다.
 * @deprecated roomService 인스턴스를 직접 import하여 사용하세요.
 */
export function getRoomService(): RoomService {
    if (!roomServiceInstance) {
        roomServiceInstance = new RoomService();
    }
    return roomServiceInstance;
}

// 싱글톤 인스턴스 직접 export
if (!roomServiceInstance) {
    roomServiceInstance = new RoomService();
}
export const roomService = roomServiceInstance;
