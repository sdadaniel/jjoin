import { PortalHost } from "@gorhom/portal";
import { Modal, ModalProps, StyleSheet, View } from "react-native";

export type PortalModalProps = ModalProps;

export function PortalModal({ children, ...modalProps }: PortalModalProps) {
    return (
        <Modal {...modalProps}>
            <View style={styles.portalHostWrapper} pointerEvents="box-none">
                <PortalHost name="toast" />
            </View>
            {children}
        </Modal>
    );
}

const styles = StyleSheet.create({
    portalHostWrapper: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
    },
});
