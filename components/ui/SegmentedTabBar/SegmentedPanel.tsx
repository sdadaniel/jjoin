import { View } from "react-native";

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
        <View style={{ display: value === active ? "flex" : "none" }}>
            {children}
        </View>
    );
};

export default SegmentedPanel;
