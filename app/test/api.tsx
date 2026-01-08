import { getAuthService } from "@/service/auth";
import { ContentService } from "@/service/content/contentService";
import { memberService } from "@/service/member/memberService";
import { RoomService } from "@/service/room/roomService";
import { useUserStore } from "@/store";
import { useRouter } from "expo-router";
import { Button, ScrollView, Text, View } from "react-native";

export default function HomeScreen() {
    const router = useRouter();
    const { user } = useUserStore();
    const authService = getAuthService();

    const onSignOut = async () => {
        try {
            await authService.signOut();
            router.replace("/auth/sign-in");
        } catch (error) {
            console.error("Sign out error:", error);
        }
    };
    /**
     * member service
     */
    const onGetByUuid = async () => {
        try {
            // uuid로 member 확인
            const result = await memberService.getByUuid(
                "41922ce6-2e7a-480a-8177-0abc2118da03"
            );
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
    const onInsertMember = async () => {
        try {
            // id uuid 로 member 확인했는데 데이터미존재시 uuid 가지고 넣어야겟지?
            const result = await memberService.insertMember({
                uuid: "a6611563-c6c9-439c-b8a0-565a893eee03",
                nickname: "홓호9",
                gender: "M",
                birth_date: "1993-02-04",
                region_code: ["1110000000", "1120000000", "1140000000"],
                category_id: [1, 2],
                file_url: "aaaaaaaa",
                meeting_atmosphere: "aaaa",
                meeting_form: "bbb",
                meeting_frequency: "cc",
            });
            console.log(
                "onInsertMemeber 결과:",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.error("on Insert Memeber error:", error);
        }
    };

    const onUpdateMember = async () => {
        try {
            // 수정이 필요할땐 id 값을 통해 수정
            const result = await memberService.updateMember({
                id: 46,
                nickname: "홓호99",
                gender: "M",
                birth_date: "1993-02-04",
                region_code: ["1110000000", "1120000000"],
                category_id: [1, 2],
                file_url: "aaaaaaaa",
                meeting_atmosphere: "aaaa",
                meeting_form: "bbb",
                meeting_frequency: "cc",
            });
            console.log(
                "onUpdateMember 결과:",
                JSON.stringify(result, null, 2)
            );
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
            const result = await roomService.findRoomByCategoryId(null, 5);
            console.log("onFind 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("on Find error:", error);
        }
    };
    const onGetByRid = async () => {
        try {
            const result = await roomService.getRoomByRoomId(10);
            console.log("onGetByRid 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onGetByRid error:", error);
        }
    };
    const onGetByMid = async () => {
        try {
            const result = await roomService.findRoomsByMemberId(46);
            console.log("onGetByMid 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onGetByRid error:", error);
        }
    };
    const onFindMemberByRid = async () => {
        try {
            const result = await roomService.findMemberByRoomId(11);
            console.log(
                "onFindMemberByRid 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onFindMemberByRid error:", error);
        }
    };
    const onInsertRoom = async ({
        member_id,
        name,
        category_id,
        description,
        region_code,
        max_members,
        file_url,
        main_file_url,
    }: {
        member_id: number;
        name: string;
        category_id: number;
        description: string;
        region_code: string;
        max_members: number;
        file_url: string[];
        main_file_url: string;
    }) => {
        try {
            const result = await roomService.insertRoom({
                member_id,
                name,
                category_id,
                description,
                region_code,
                max_members,
                file_url,
                main_file_url,
                // 아래 2개는 현재 고정값
                link_url: null,
                approval_type: "AUTO",
            });
            console.log("onInsertRoom 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onInsertRoom error:", error);
        }
    };
    const onUpdateRoom = async () => {
        try {
            const result = await roomService.updateRoom({
                id: 13,
                name: "테스트",
                category_id: 2,
                description: "설명dd테스트",
                region_code: "1100000000",
                max_members: 5,
                approval_type: "AUTO",
                link_url: "testurl",
                file_url: ["aaa", "bbb", "ccc"],
                main_file_url: "",
            });
            console.log("onUpdateRoom 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onUpdateRoom error:", error);
        }
    };
    const onDeleteRoomById = async () => {
        try {
            const result = await roomService.deleteRoomByRoomId(6);
            console.log(
                "onDeleteRoomById 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onDeleteRoomById error:", error);
        }
    };
    const onUpdateMemberByRMId = async () => {
        try {
            const result = await roomService.updateMemberByRoomMemberId({
                id: 2,
                type: "NORMAL",
                reason: "합격!",
                treat_member_id: 11,
            });
            console.log(
                "onUpdateMemberByRMId 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onUpdateMemberByRMId error:", error);
        }
    };
    const onDeleteMemberByRMId = async () => {
        try {
            const result = await roomService.deleteMemberByRoomMemberId({
                id: 2,
                reason: "나가.",
                treat_member_id: 11,
            });
            console.log(
                "onDeleteMemberByRMId 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onDeleteMemberByRMId error:", error);
        }
    };
    const onTransRoom = async () => {
        try {
            const result = await roomService.transRoom({
                giverId: 1,
                takerId: 2,
            });
            console.log("onTransRoom 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onTransRoom error:", error);
        }
    };
    const onJoinRoom = async () => {
        try {
            const result = await roomService.joinRoom({
                room_id: 1,
                member_id: 8,
            });
            console.log("onJoinRoom 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onJoinRoom error:", error);
        }
    };
    const onExitRoom = async () => {
        try {
            const result = await roomService.exitRoom({ id: 1 });
            console.log("onExitRoom 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onExitRoom error:", error);
        }
    };

    /**
     * content service
     */
    const contentService = new ContentService();
    const onFindPostByRoomId = async () => {
        try {
            const result = await contentService.findPostByRoomId(11, 43);
            console.log(
                "onFindPostByRoomId 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onFindPostByRoomId error:", error);
        }
    };

    const onGetPostById = async () => {
        try {
            const result = await contentService.getPostById(2, 44);
            console.log(
                "onGetPostById 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onGetPostById error:", error);
        }
    };

    const onInsertPost = async () => {
        try {
            const result = await contentService.insertPost({
                room_id: 11,
                member_id: 43,
                title: "t테스트게시글",
                notice_yn: false,
                content: "dkdkdkd",
                file_url: ["aa", "bb", "ccc"],
            });
            console.log("onInsertPost 결과: ", JSON.stringify(result, null, 2));
        } catch (error) {
            console.log("onInsertPost error:", error);
        }
    };

    const onUpdatePostById = async () => {
        try {
            const result = await contentService.updatePostById({
                id: 3,
                title: "t테스트게시글update",
                notice_yn: false,
                content: "dkdkdkd",
                file_url: ["aa", "bb", "ccc"],
            });
            console.log(
                "onUpdatePostById 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onUpdatePostById error:", error);
        }
    };

    const onDeletePostById = async () => {
        try {
            const result = await contentService.deletePostById(3);
            console.log(
                "onUpdatePostById 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onUpdatePostById error:", error);
        }
    };

    const onFindReplyByBId = async () => {
        try {
            const result = await contentService.findReplyByBId(2, 11);
            console.log(
                "onFindReplyByBId 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onFindReplyByBId error:", error);
        }
    };

    const onInsertReply = async () => {
        try {
            const result = await contentService.insertReply({
                post_id: 2,
                member_id: 11,
                content: "aaaaa",
                file_url: "",
            });
            console.log(
                "onInsertReply 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onInsertReply error:", error);
        }
    };

    const onUpdateReply = async () => {
        try {
            const result = await contentService.updateReply({
                id: 5,
                content: "bbbbb",
                file_url: "",
            });
            console.log(
                "onUpdateReply 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onUpdateReply error:", error);
        }
    };

    const onDeleteReply = async () => {
        try {
            const result = await contentService.deleteReply(5);
            console.log(
                "onDeleteReply 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onDeleteReply error:", error);
        }
    };

    const onInsertLikeyByType = async () => {
        try {
            const result = await contentService.insertLikeyByType(
                "POST",
                2,
                11
            );
            //const result = await contentService.insertLikeyByType("REPLY",3,11)
            console.log(
                "onInsertLikeyByType 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onInsertLikeyByType error:", error);
        }
    };

    const onDeleteLikeyByTypeAndId = async () => {
        try {
            const result = await contentService.deleteLikeyByTypeAndId(
                "POST",
                3
            );
            console.log(
                "onDeleteLikeyById 결과: ",
                JSON.stringify(result, null, 2)
            );
        } catch (error) {
            console.log("onDeleteLikeyById error:", error);
        }
    };

    return (
        <View
            className="flex-1 items-center justify-center"
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <ScrollView>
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
                    <Button title="get by mid" onPress={onGetByMid} />
                    <Button
                        title="find members by rid"
                        onPress={onFindMemberByRid}
                    />
                    <Button title="insert room" onPress={onInsertRoom} />
                    <Button title="update room" onPress={onUpdateRoom} />
                    <Button
                        title="delete room by id"
                        onPress={onDeleteRoomById}
                    />
                    <Button
                        title="update member by rmid"
                        onPress={onUpdateMemberByRMId}
                    />
                    <Button
                        title="delete member by rmid"
                        onPress={onDeleteMemberByRMId}
                    />
                    <Button title="trans room" onPress={onTransRoom} />
                    <Button title="join room" onPress={onJoinRoom} />
                    <Button title="exit room" onPress={onExitRoom} />

                    {/* <Button title="delete By Id" onPress={onDeleteById} /> */}
                </View>
                <View>
                    <Text>------------------CONTENT----------------</Text>
                    <Button title="findBoard" onPress={onFindPostByRoomId} />
                    <Button title="getBoardById" onPress={onGetPostById} />
                    <Button title="insertBoard" onPress={onInsertPost} />
                    <Button
                        title="updateBoardById"
                        onPress={onUpdatePostById}
                    />
                    <Button
                        title="deleteBoardById"
                        onPress={onDeletePostById}
                    />
                    <Button title="findReplyByBId" onPress={onFindReplyByBId} />
                    <Button title="insertReply" onPress={onInsertReply} />
                    <Button title="updateReply" onPress={onUpdateReply} />
                    <Button title="deleteReply" onPress={onDeleteReply} />
                    <Button
                        title="insertLikeyByType"
                        onPress={onInsertLikeyByType}
                    />
                    <Button
                        title="deleteLikeyById"
                        onPress={onDeleteLikeyByTypeAndId}
                    />
                </View>
            </ScrollView>
        </View>
    );
}
