
import { supabase } from "@/util/supabase";

export class RoomService {
    async find(category_name: string|null, limit: number = 3 ): Promise<any> {
        
        if(category_name){
            let { data: category_id, error: category_error } = await supabase
            .from('category')
            .select('id')
            .eq('first_depth',category_name)
            
            if (category_error) {
                throw category_error
            }

            let { data: rooms, error } = await supabase
            .from('room')
            .select(`*,member_count`)
            .in('category_id',category_id?category_id:[])
            .is('deleted_at',null)
            .order('member_count',{ascending: false})
            .limit(limit)

            if (error) {
                throw error;
            }
            
            return rooms;
        } else {

            let { data: rooms, error } = await supabase
            .from('room')
            .select(`*,member_count`)
            .is('deleted_at',null)
            .order('member_count',{ascending: false})
            .limit(limit)
    
            if (error) {
                throw error;
            }
            
            return rooms;
        }
    }

    async getByRId(id: number): Promise<any> {
        
        let { data: room, error } = await supabase
        .from('room')
        .select(`*,room_member(*),member_count`)
        .is('deleted_at',null)
        .eq('id',id)
        if (error) {
            throw error;
        }
        
        return room;
    }

    async getByMId(id: number): Promise<any> {
        
        let { data: room, error } = await supabase
        .from('room_member')
        .select(`room(*)`)
        .eq('member_id',id)
        .is('room.deleted_at',null)
        if (error) {
            throw error;
        }
        
        return room;
    }

    async findMemberByRId(id: number): Promise<any> {
        
        let { data: roomMember, error } = await supabase
        .from('room_member')
        .select(`member!JJOIN_MEMBER_member_id_fkey1(*)`)
        .is('room.deleted_at',null)
        .eq('room_id',id)
        if (error) {
            throw error;
        }
        
        return roomMember;
    }

    async insertRoom(insertRoom: any): Promise<any> {
        let { data : room, error } = await supabase
        .from('room')
        .insert([
            {member_id:insertRoom.member_id
                ,name:insertRoom.name
                ,category_id:insertRoom.category_id
                ,description:insertRoom.description
                ,region_code:insertRoom.region_code
                ,max_members:insertRoom.max_members
                ,approval_type:"AUTO"
                ,link_url:insertRoom.link_url
                ,file_url:insertRoom.file_url
                ,main_file_url:insertRoom.main_file_url
            }
        ])
        .select().single()

        if (error) {
            throw error;
        }

        if (room) {
            //잘만들어졌따는거니 room member 도 채워주기 아님 트리거 확인해볼것
            let { error } = await supabase
            .from('room_member')
            .insert([
                {room_id:room.id
                    ,member_id:room.member_id
                    ,type:'ADMIN'
                }
            ])
            if(error){
                throw error;
            }
        }
        return room;
    }

    async updateRoom(updateRoom: any): Promise<any> {
        console.log(updateRoom)
        let {data: room, error} = await supabase
        .from('room')
        .update(
            {name:updateRoom.name
                ,category_id:updateRoom.category_id
                ,description:updateRoom.description
                ,region_code:updateRoom.region_code
                ,max_members:updateRoom.max_members
                ,approval_type:"AUTO"
                ,link_url:updateRoom.link_url
                ,file_url:updateRoom.file_url
                ,main_file_url:updateRoom.main_file_url
                ,updated_at:new Date().toISOString()
            }
        )
        .eq('id',updateRoom.id)
        .select()

        if(error) {
            throw error;
        }
        return room;
    }

    async deleteRoomById(id: number): Promise<any> {
        let {data: room, error} = await supabase
        .from('room')
        .update(
            {deleted_at:new Date().toISOString()
                ,updated_at:new Date().toISOString()}
        )
        .eq('id',id)
        .select()

        if(error) {
            throw error;
        }
        return room;
    }

    async updateMemberByRMId(updateRoomMember: any): Promise<any> {
        let {data: roomMember,error} = await supabase
        .from('room_member')
        .update(
            {
                type:updateRoomMember.type
                ,treated_at:new Date().toISOString()
                ,reason:updateRoomMember.reason
                ,treat_member_id:updateRoomMember.treat_member_id
            }
        )
        .eq('member_id',updateRoomMember.member_id)
        .eq('room_id',updateRoomMember.room_id)
        .select()

        if(error) {
            throw error;
        }
        return roomMember;
    }
    async deleteMemberByRMId(deleteRoomMember: any): Promise<any> {
        let {data: roomMember,error} = await supabase
        .from('room_member')
        .update(
            {type:'BANNED'
                ,reason:deleteRoomMember.reason
                ,treat_member_id:deleteRoomMember.treat_member_id
            }
        )
        .eq('member_id',deleteRoomMember.member_id)
        .eq('room_id',deleteRoomMember.room_id)
        .select()

        if(error) {
            throw error;
        }
        return roomMember;
    }
    async transRoom(transRoom: any): Promise<any> {
        let {data: roomMember, error} = await supabase
        .from('room_member')
        .upsert([
            { member_id:transRoom.giverId, room_id:transRoom.id , type: 'NORMAL'
                ,treated_at:new Date().toISOString()},
            { member_id: transRoom.takerId, room_id:transRoom.id , type: 'ADMIN'
                ,treated_at:new Date().toISOString()}
        ])
        .select()

        if(error) {
            throw error;
        }
        return roomMember;
    }
    async joinRoom(joinRoomMember: any): Promise<any> {
        let {data: roomMember, error} = await supabase
        .from('room_member')
        .insert({room_id:joinRoomMember.room_id
            ,member_id:joinRoomMember.member_id
            ,type:'NORMAL'//지금은 모두 자동승인
        })
        .select()

        if(error) {
            throw error;
        }
        return roomMember;
    }
    async exitRoom(exitRoomMember: any): Promise<any> {
        let {data: roomMember, error} = await supabase
        .from('room_member')
        .delete()
        .eq('room_id',exitRoomMember.room_id)
        .eq('member_id',exitRoomMember.member_id)
        .select()

        if(error) {
            throw error;
        }
        return roomMember;
    }
}
