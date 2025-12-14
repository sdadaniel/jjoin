import { getAuthService } from "@/service/auth";
import { MemberService } from "@/service/member/memberService";
import { RoomService } from "@/service/room/roomService";
import { useUserStore } from "@/store";
import { useRouter } from "expo-router";
import { Button, Text, View } from "react-native";

export default function HomeScreen() {
    const router = useRouter();
    const { user } = useUserStore();
    const authService = getAuthService();

    const onSignOut = async () => {
        try {
            await authService.signOut();
            router.replace("/auth/login");
        } catch (error) {
            console.error("Sign out error:", error);
        }
    };
/**
 * member service 
 */
    const memberService = new MemberService();
    const onGetByUuid = async () => {
        try {
            // uuid로 member 확인 
            const result = await memberService.getByUuid("41922ce6-2e7a-480a-8177-0abc2118da03");
            console.log("onGetByUuid 결과:", JSON.stringify(result, null, 2));
        } catch (error) {
            console.error("Get by uuid error:", error);
        }
    };
    const onGetById = async () => {
        try {
            // member id 로 member 확인
            const result = await memberService.getById(11);
            console.log("onGetById 결과:", JSON.stringify(result, null, 2));
        } catch (error) {
            console.error("Get by id error:", error);
        }
    };
    const onInsertMember= async () => {
        try {
            // id uuid 로 member 확인했는데 데이터미존재시 uuid 가지고 넣어야겟지?
            const result = await memberService.insertMember(
                { uuid: "a6611563-c6c9-439c-b8a0-565a893eee96"
                    ,nickname: "홓호"
                    ,gender: "M"
                    ,birth_date: "1993-02-04"
                    ,region_codes: ["1110000000","1120000000","1140000000"]
                    ,interests: ["aaaa","bbbb","cccc"]
                    ,file_url: "aaaaaaaa"
                    ,meeting_atmosphere: "aaaa"
                    ,meeting_form: "bbb"
                    ,meeting_frequency: "cc"
                });
            console.log("onInsertMemeber 결과:", JSON.stringify(result, null, 2));
        } catch (error) {
            console.error("on Insert Memeber error:", error);
        }
    };
    const onUpdateMember = async () => {
        try {
            // 수정이 필요할땐 id 값을 통해 수정
            const result = await memberService.updateMember(
                { id: 11
                    ,nickname: "홓호"
                    ,gender: "M"
                    ,birth_date: "1993-02-04"
                    ,region_codes: ["1110000000","1120000000","1140000000"]
                    ,interests: ["aaaa","bbbb","cccc"]
                    ,file_url: "aaaaaaaa"
                    ,meeting_atmosphere: "aaaa"
                    ,meeting_form: "bbb"
                    ,meeting_frequency: "cc"
                });
            console.log("onUpdateMember 결과:", JSON.stringify(result, null, 2));
        } catch (error) {
            console.error("on Update Member error:", error);
        }
    };

/**
 * room service
 */
    const roomService = new RoomService();
    const onFind = async () => {
        try {
            const result = await roomService.find(null,5)
            console.log("onFind 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("on Find error:", error);
        }
    }
    const onGetByRid = async () => {
        try {
            const result = await roomService.getByRId(1)
            console.log("onGetByRid 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onGetByRid error:", error);
        }
    }
    const onFindMemberByRid = async () => {
        try {
            const result = await roomService.findMemberByRId(1)
            console.log("onFindMemberByRid 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onFindMemberByRid error:", error);
        }
    }
    const onInsertRoom = async () => {
        try {
            const result = await roomService.insertRoom(
                {member_id: 11
                    ,name:"두번더 테스트"
                    ,category_code:"AAABBB"
                    ,max_members:100
            })
            console.log("onInsertRoom 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onInsertRoom error:", error);
        }
    }
    const onUpdateRoom = async () => {
        try {
            const result = await roomService.updateRoom(
                {id: 6
                    ,name:"두번더 테스트"
                    ,category_code:"AAABBB"
                    ,max_members:100
            })
            console.log("onUpdateRoom 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onUpdateRoom error:", error);
        }
    }
    const onDeleteRoomById = async () => {
        try {
            const result = await roomService.deleteRoomById(6)
            console.log("onDeleteRoomById 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onDeleteRoomById error:", error);
        }
    }
    const onUpdateMemberByRMId = async () => {
        try {
            const result = await roomService.updateMemberByRMId(
                {id:2
                    ,type:'NORMAL'
                    ,reason:'합격!'
                    ,treat_member_id:11
                }
            )
            console.log("onUpdateMemberByRMId 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onUpdateMemberByRMId error:", error);
        }
    }
    const onDeleteMemberByRMId = async () => {
        try {
            const result = await roomService.deleteMemberByRMId(
                {id:2
                    ,reason:'나가.'
                    ,treat_member_id:11
                }
            )
            console.log("onDeleteMemberByRMId 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onDeleteMemberByRMId error:", error);
        }
    }
    const onTransRoom = async () => {
        try {
            const result = await roomService.transRoom(
                {giverId:1
                    ,takerId:2
                }
            )
            console.log("onTransRoom 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onTransRoom error:", error);
        }
    }
    const onJoinRoom = async () => {
        try {
            const result = await roomService.joinRoom(
                {room_id:1
                    ,member_id:8
                }
            )
            console.log("onJoinRoom 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onJoinRoom error:", error);
        }
    }
    const onExitRoom = async () => {
        try {
            const result = await roomService.exitRoom(
                {id:1}
            )
            console.log("onExitRoom 결과: ",JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onExitRoom error:", error);
        }
    }
    return (
        <View
            className="flex-1 items-center justify-center"
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <View>
                <Text>Login Success</Text>
            </View>

            <Button title="Sign Out" onPress={onSignOut} />
            
            <View>
                <Text>------------------MEMBER----------------</Text>
                <Button title="get By Uuid" onPress={onGetByUuid} />
                <Button title="get By Id" onPress={onGetById} />
                <Button title="insert Member" onPress={onInsertMember} />
                <Button title="update Member" onPress={onUpdateMember} />
                    
                {/* <Button title="delete By Id" onPress={onDeleteById} /> */}
            </View>
            <View>
                <Text>----------------------ROOM----------------</Text>
                <Button title="findRoom" onPress={onFind} />
                <Button title="get by rid" onPress={onGetByRid} />
                <Button title="find members by rid" onPress={onFindMemberByRid} />
                <Button title="insert room" onPress={onInsertRoom} />
                <Button title="update room" onPress={onUpdateRoom} />
                <Button title="delete room by id" onPress={onDeleteRoomById} />  
                <Button title="update member by rmid" onPress={onUpdateMemberByRMId} />
                <Button title="delete member by rmid" onPress={onDeleteMemberByRMId} />
                <Button title="trans room" onPress={onTransRoom} />
                <Button title="join room" onPress={onJoinRoom} />
                <Button title="exit room" onPress={onExitRoom} />
                    
                {/* <Button title="delete By Id" onPress={onDeleteById} /> */}
            </View>
            <View>
                {/* <Text>------------------CONTENT----------------</Text>
                <Button title="findBoard" onPress={()=>{}} />
                <Button title="getBoardById" onPress={()=>{}} />
                <Button title="insertBoard" onPress={()=>{}} /> 
                <Button title="updateBoard" onPress={()=>{}} />
                <Button title="deleteBoardById" onPress={()=>{}} /> 
                <Button title="insertReply" onPress={()=>{}} /> 
                <Button title="updateReply" onPress={()=>{}} /> 
                <Button title="deleteReply" onPress={()=>{}} /> 
                <Button title="insertLikey" onPress={()=>{}} /> 
                <Button title="deleteLikey" onPress={()=>{}} />  */}
            </View>
        </View>
    );
}
