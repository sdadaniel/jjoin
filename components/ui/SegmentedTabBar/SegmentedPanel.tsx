import { StyleSheet, View } from "react-native";

const SegmentedPanel = ({
    value,
    active,
    children,
}: {
    value: string;
    active: string;
    children: React.ReactNode;
}) => {
    return (
        <View
            style={[
                styles.container,
                { display: value === active ? "flex" : "none" },
            ]}
        >
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default SegmentedPanel;
