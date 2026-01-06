/**
 * 글로벌 확인 모달 컴포넌트
 * confirmModalStore를 사용하여 전역에서 관리되는 확인 모달
 */

import { ConfirmModal } from "@/components/ui/modals/ConfirmModal";
import { useConfirmModalStore } from "@/store/confirmModalStore";

export function GlobalConfirmModal() {
    const { config, hide } = useConfirmModalStore();

    const handleClose = () => {
        if (config.onClose) {
            config.onClose();
        }
        hide();
    };

    const handleConfirm = () => {
        if (config.onConfirm) {
            config.onConfirm();
        }
        hide();
    };

    return (
        <ConfirmModal
            visible={config.visible}
            onClose={handleClose}
            onConfirm={handleConfirm}
            content={config.content}
            confirmText={config.confirmText}
            cancelText={config.cancelText}
            confirmVariant={config.confirmVariant}
            cancelVariant={config.cancelVariant}
            confirmColor={config.confirmColor}
            cancelColor={config.cancelColor}
            confirmButtonFlex={config.confirmButtonFlex}
            cancelButtonFlex={config.cancelButtonFlex}
        />
    );
}
