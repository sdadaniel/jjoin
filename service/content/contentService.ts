import { supabase } from "@/util/supabase";

export class ContentService {
    async findPostByRoomId(
        room_id: number,
        member_id: number,
        page: number = 0,
        size: number = 10
    ): Promise<any> {
        const offset = page * size;
        const limit = size;

        let { data: post, error } = await supabase
            .from("room_post")
            .select("*,member(*),my_count:post_likey(*),post_likey(count)")
            .eq("room_id", room_id)
            .is("deleted_at", null)
            .order("created_at", { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) {
            throw error;
        }

        return post;
    }
    async getPostById(id: number, member_id: number): Promise<any> {
        let { data: post, error } = await supabase
            .from("room_post")
            .select("*,member(*),my_count:post_likey(*),post_likey(count)")
            .eq("id", id)
            .is("deleted_at", null)
            .single();

        if (error) {
            throw error;
        }

        // my_count 필터링은 클라이언트 측에서 처리
        if (post?.my_count && Array.isArray(post.my_count)) {
            post.my_count = post.my_count.filter(
                (like: any) => like.member_id === member_id
            );
        }

        return post;
    }
    async insertPost(insertPost: any): Promise<any> {
        let { data: post, error } = await supabase
            .from("room_post")
            .insert([
                {
                    room_id: insertPost.room_id,
                    member_id: insertPost.member_id,
                    title: insertPost.title,
                    notice_yn: insertPost.notice_yn,
                    content: insertPost.content,
                    file_url: insertPost.file_url,
                },
            ])
            .select()
            .single();

        if (error) {
            throw error;
        }

        return post;
    }
    async updatePostById(updatePost: any): Promise<any> {
        let { data: post, error } = await supabase
            .from("room_post")
            .update({
                title: updatePost.title,
                notice_yn: updatePost.notice_yn,
                content: updatePost.content,
                file_url: updatePost.file_url,
                updated_at: new Date().toISOString(),
            })
            .eq("id", updatePost.id)
            .select();

        if (error) {
            throw error;
        }

        return post;
    }
    async deletePostById(id: number): Promise<any> {
        let { data: post, error } = await supabase
            .from("room_post")
            .update({
                updated_at: new Date().toISOString(),
                deleted_at: new Date().toISOString(),
            })
            .eq("id", id)
            .select();

        if (error) {
            throw error;
        }

        return post;
    }
    async findReplyByBId(id: number, member_id: number): Promise<any> {
        let { data: reply, error } = await supabase
            .from("reply")
            .select("*,member(*),my_count:reply_likey(*),reply_likey(count)")
            .eq("post_id", id)
            .is("deleted_at", null)
            .order("created_at", { ascending: true });

        if (error) {
            throw error;
        }

        // my_count 필터링은 클라이언트 측에서 처리
        if (reply && Array.isArray(reply)) {
            reply = reply.map((item: any) => {
                if (item?.my_count) {
                    item.my_count = item.my_count.filter(
                        (like: any) => like.member_id === member_id
                    );
                }
                return item;
            });
        }

        return reply;
    }
    async insertReply(insertReply: any): Promise<any> {
        let { data: reply, error } = await supabase
            .from("reply")
            .insert({
                post_id: insertReply.post_id,
                member_id: insertReply.member_id,
                content: insertReply.content,
                file_url: insertReply.file_url,
            })
            .select();
        if (error) {
            throw error;
        }
        return reply;
    }
    async updateReply(updateReply: any): Promise<any> {
        let { data: reply, error } = await supabase
            .from("reply")
            .update({
                content: updateReply.content,
                file_url: updateReply.file_url,
                updated_at: new Date().toISOString(),
            })
            .eq("id", updateReply.id)
            .select();
        if (error) {
            throw error;
        }
        return reply;
    }
    async deleteReply(id: number): Promise<any> {
        let { data: reply, error } = await supabase
            .from("reply")
            .update({
                updated_at: new Date().toISOString(),
                deleted_at: new Date().toISOString(),
            })
            .eq("id", id)
            .select();
        if (error) {
            throw error;
        }
        return reply;
    }

    async insertLikeyByType(
        type: string,
        rid: number,
        member_id: number
    ): Promise<any> {
        switch (type) {
            case "POST": {
                let { data: likey, error } = await supabase
                    .from("post_likey")
                    .insert([
                        {
                            member_id: member_id,
                            post_id: rid,
                        },
                    ])
                    .select();

                if (error) {
                    throw error;
                }
                return likey;
            }
            case "REPLY": {
                let { data: likey, error } = await supabase
                    .from("reply_likey")
                    .insert([
                        {
                            member_id: member_id,
                            reply_id: rid,
                        },
                    ])
                    .select();

                if (error) {
                    throw error;
                }
                return likey;
            }
            default:
                return null;
        }
    }

    async deleteLikeyByTypeAndId(type: string, id: number): Promise<any> {
        switch (type) {
            case "POST": {
                let { data: likey, error } = await supabase
                    .from("post_likey")
                    .delete()
                    .eq("id", id)
                    .select();

                if (error) {
                    throw error;
                }
                return likey;
            }
            case "REPLY": {
                let { data: likey, error } = await supabase
                    .from("reply_likey")
                    .delete()
                    .eq("id", id)
                    .select();

                if (error) {
                    throw error;
                }
                return likey;
            }
            default:
                return null;
        }
    }
}
