export interface User {
    id: number;
    uuid: string;
    nickname: string;
    gender: "male" | "female";
    birth_date: string;
    introduction: string | null;
    region_codes: string[];
    interests: string[];
    file_url: string;
    created_at: string;
    meeting_atmosphere: string;
    meeting_form: string;
    meeting_frequency: string;
    [key: string]: any;
}
