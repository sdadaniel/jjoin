import { Redirect } from "expo-router";

/**
 * (service) 그룹의 기본 라우트
 * 루트 경로 "/"로 접근 시 /home으로 리다이렉트
 */
export default function ServiceIndex() {
    return <Redirect href="/home" />;
}




