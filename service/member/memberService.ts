
import { supabase } from "@/util/supabase";

export class MemberService {
    async getByUuid(uuid: string): Promise<any> {
        let { data: member, error } = await supabase
        .from('member')
        .select('*')
        .eq('uuid', uuid)
        .single();

        if (error) {
            throw error;
        }
        return member;
    }

    async getById(id: number): Promise<any> {
        let {data: member, error} = await supabase
        .from('member')
        .select('*')
        .eq('id',id)
        .single();

        if(error) {
            throw error;
        }
        return member;
    }

    async insertMember(insertMember: any): Promise<any> {
        const { data: member, error } = await supabase
        .from('member')
        .insert([
            { uuid: insertMember.uuid
                ,nickname: insertMember.nickname
                ,gender: insertMember.gender
                ,birth_date: insertMember.birth_date
                ,region_codes: insertMember.region_codes
                ,interests: insertMember.interests
                ,file_url: insertMember.file_url
                ,meeting_atmosphere: insertMember.meeting_atmosphere
                ,meeting_form: insertMember.meeting_form
                ,meeting_frequency: insertMember.meeting_frequency
            },
        ])
        .select()

        if(error) {
            throw error;
        }
        return member;
    }

    async updateMember(updateMember: any): Promise<any> {
        const { data: member, error } = await supabase
        .from('member')
        .update({ nickname: updateMember.nickname
            ,gender: updateMember.gender
            ,birth_date: updateMember.birth_date
            ,region_codes: updateMember.region_codes
            ,interests: updateMember.interests
            ,file_url: updateMember.file_url
            ,meeting_atmosphere: updateMember.meeting_atmosphere
            ,meeting_form: updateMember.meeting_form
            ,meeting_frequency: updateMember.meeting_frequency })
        .eq('id', updateMember.id)
        .select()

        if(error) {
            throw error;
        }
        return member;
    }
}
