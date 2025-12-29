import { supabase } from "@/util/supabase";

export class MemberService {
    async getByUuid(uuid: string): Promise<any> {
        let { data: member, error } = await supabase
            .from("member")
            .select(
                `
            *,
            member_region_code (
            region_code
            ),
            member_category (
            category_id
            )
        `
            )
            .eq("uuid", uuid)
            .single();

        if (error) {
            throw error;
        }
        return member;
    }

    async getCategories(): Promise<any> {
        let { data: category, error } = await supabase
            .from("category")
            .select("*");

        if (error) {
            throw error;
        }
        return category;
    }

    async getById(id: number): Promise<any> {
        let { data: member, error } = await supabase
            .from("member")
            .select(
                `
            *,
            member_region_code (
            region_code
            ),
            member_category (
            category_id
            )
        `
            )
            .eq("id", id)
            .single();

        if (error) {
            throw error;
        }
        return member;
    }

    async insertMember(insertMember: any): Promise<any> {
        const { data: member, error } = await supabase.rpc("insert_member", {
            uuid: insertMember.uuid,
            nickname: insertMember.nickname,
            gender: insertMember.gender,
            birth_date: insertMember.birth_date,
            region_code: insertMember.region_code,
            category_id: insertMember.category_id,
            file_url: insertMember.file_url,
            meeting_atmosphere: insertMember.meeting_atmosphere,
            meeting_form: insertMember.meeting_form,
            meeting_frequency: insertMember.meeting_frequency,
        });

        if (error) {
            throw error;
        }

        // RPC 함수가 빈 결과를 반환하는 경우를 처리
        if (!member || (Array.isArray(member) && member.length === 0)) {
            // RPC 함수가 성공했지만 데이터를 반환하지 않는 경우, uuid로 다시 조회
            return await this.getByUuid(insertMember.uuid);
        }

        return member;
    }

    async updateMember(updateMember: any): Promise<any> {
        console.log(updateMember);
        const { data: member, error } = await supabase.rpc("update_member", {
            update_id: updateMember.id,
            update_nickname: updateMember.nickname,
            update_gender: updateMember.gender,
            update_birth_date: updateMember.birth_date,
            update_region_code: updateMember.region_code,
            update_category_id: updateMember.category_id,
            update_file_url: updateMember.file_url,
            update_meeting_atmosphere: updateMember.meeting_atmosphere,
            update_meeting_form: updateMember.meeting_form,
            update_meeting_frequency: updateMember.meeting_frequency,
            update_introduction: updateMember.introduction,
        });

        if (error || !member.success) {
            throw member?.error || error;
        }
        return member;
    }
}

// 싱글톤 인스턴스
let memberServiceInstance: MemberService | null = null;

/**
 * MemberService 싱글톤 인스턴스 가져오기
 * 첫 호출 시 인스턴스를 생성하고, 이후 호출에서는 동일한 인스턴스를 반환합니다.
 * @deprecated memberService 인스턴스를 직접 import하여 사용하세요.
 */
export function getMemberService(): MemberService {
    if (!memberServiceInstance) {
        memberServiceInstance = new MemberService();
    }
    return memberServiceInstance;
}

// 싱글톤 인스턴스 직접 export
if (!memberServiceInstance) {
    memberServiceInstance = new MemberService();
}
export const memberService = memberServiceInstance;
