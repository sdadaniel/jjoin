
import { supabase } from "@/util/supabase";

export class RoomService {
    async find(category_code: string|null, limit: number = 3 ): Promise<any> {
        
        let { data: rooms, error } = await supabase
        .from('room')
        .select(`*,room_member(count)`)
        .like('category_code',category_code?'%'+category_code+'%':'%%');
        //join을 통해 인원수는 확인가능하나 정렬조건까진 힘든거같음
        if (error) {
            throw error;
        }
        
        return rooms;
    }

    async getByRId(id: number): Promise<any> {
        
        let { data: room, error } = await supabase
        .from('room')
        .select(`*,room_member(*)`)
        .eq('id',id)
        //join을 통해 인원수는 확인가능하나 정렬조건까진 힘든거같음
        if (error) {
            throw error;
        }
        
        return room;
    }

    async findMemberByRId(id: number): Promise<any> {
        
        let { data: roomMember, error } = await supabase
        .from('room_member')
        .select(`*`)
        .eq('room_id',id)
        //join을 통해 인원수는 확인가능하나 정렬조건까진 힘든거같음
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
                ,category_code:insertRoom.category_code
                ,max_members:insertRoom.max_members
                //여기까지가 필수값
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
        let {data: room, error} = await supabase
        .from('room')
        .update(
            {name:updateRoom.name
                ,category_code:updateRoom.category_code
                ,max_members:updateRoom.max_members
                //여기까지가 필수값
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
            {deleted_at:new Date().toISOString()}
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
        .eq('id',updateRoomMember.id)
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
            {terminated_at:new Date().toISOString()
                ,reason:deleteRoomMember.reason
                ,treat_member_id:deleteRoomMember.treat_member_id
            }
        )
        .eq('id',deleteRoomMember.id)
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
            { id: transRoom.giverId , type: 'NORMAL'},
            { id: transRoom.takerId , type: 'ADMIN'}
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
        .update({terminated_at:new Date().toISOString()})
        .eq('id',exitRoomMember.id)
        .select()

        if(error) {
            throw error;
        }
        return roomMember;
    }
}
