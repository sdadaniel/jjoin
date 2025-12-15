import { supabase } from "@/util/supabase";
import { User } from "./type";

export async function fetchMemberByUuid(uuid: string): Promise<User | null> {
    try {
        const { data, error } = await supabase
            .from("member")
            .select("*")
            .eq("uuid", uuid)
            .maybeSingle();

        if (error || !data) return null;

        return {
            id: data.id,
            uuid: data.uuid,
            nickname: data.nickname,
            gender: data.gender,
            birth_date: data.birth_date,
            introduction:
                data.introduction === "NULL" ? null : data.introduction,
            region_codes: data.region_codes || [],
            interests: data.interests || [],
            file_url: data.file_url,
            created_at: data.created_at,
            meeting_atmosphere: data.meeting_atmosphere,
            meeting_form: data.meeting_form,
            meeting_frequency: data.meeting_frequency,
        };
    } catch (error) {
        console.error({ fetchMemberByUuid: error });
        return null;
    }
}
