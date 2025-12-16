/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 */

import { InterestsForm } from "@/feature/profile/components";
import { useSignUp } from "./context/SignUpContext";

export function SignUpStep3() {
    const { selectedInterests, setSelectedInterests } = useSignUp();

    return (
        <InterestsForm
            selectedInterests={selectedInterests}
            onSelectedInterestsChange={setSelectedInterests}
            maxInterests={999} // 회원가입은 제한 없음 (매우 큰 숫자)
        />
    );
}
