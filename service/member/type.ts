export type categoryIdType = {
    categoryId: number;
};
export type regionCodeType = {
    region_code: string;
};

export interface User {
    id: number;
    uuid: string;
    nickname: string;
    gender: "M" | "F";
    birth_date: string;
    introduction: string | null;
    member_region_codes: regionCodeType[];
    member_category: categoryIdType[];
    file_url: string;
    created_at: string;
    meeting_atmosphere: string;
    meeting_form: string;
    meeting_frequency: string;
    [key: string]: any;
}
