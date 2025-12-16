/**
 * Toast Context Provider
 * 전역에서 토스트 메시지를 표시할 수 있도록 하는 Context Provider
 */

import { Toast } from "@/components/ui/Toast";
import { Portal } from "@gorhom/portal";
import React, {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from "react";

interface ToastContextValue {
    showToast: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [message, setMessage] = useState<string>("");
    const [visible, setVisible] = useState<boolean>(false);
    const [duration, setDuration] = useState<number>(2000);

    const showToast = useCallback((msg: string, dur: number = 2000) => {
        setMessage(msg);
        setDuration(dur);
        setVisible(true);
    }, []);

    const handleHide = useCallback(() => {
        setVisible(false);
        // Clear message after animation completes
        setTimeout(() => {
            setMessage("");
        }, 300);
    }, []);

    const value = useMemo<ToastContextValue>(
        () => ({
            showToast,
        }),
        [showToast]
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <Portal hostName="toast">
                <Toast
                    message={message}
                    visible={visible}
                    onHide={handleHide}
                    duration={duration}
                />
            </Portal>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used within ToastProvider");
    return ctx;
}
