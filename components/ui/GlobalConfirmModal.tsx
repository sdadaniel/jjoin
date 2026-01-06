/**
 * 글로벌 확인 모달 컴포넌트
 * confirmModalStore를 사용하여 전역에서 관리되는 확인 모달
 */

import { ConfirmModal } from "@/components/ui/modals/ConfirmModal";
import { useConfirmModalStore } from "@/store/confirmModalStore";

export function GlobalConfirmModal() {
    const { config, hide } = useConfirmModalStore();

    const handleRightPress = () => {
        if (config.onRightPress) {
            config.onRightPress();
        }
        hide();
    };

    const handleLeftPress = () => {
        if (config.onLeftPress) {
            config.onLeftPress();
        }
        hide();
    };

    return (
        <ConfirmModal
            visible={config.visible}
            onClose={handleRightPress}
            onConfirm={handleLeftPress}
            content={config.content}
            leftText={config.leftText}
            rightText={config.rightText}
            leftVariant={config.leftVariant}
            rightVariant={config.rightVariant}
            leftColor={config.leftColor}
            rightColor={config.rightColor}
            leftButtonFlex={config.leftButtonFlex}
            rightButtonFlex={config.rightButtonFlex}
        />
    );
}
