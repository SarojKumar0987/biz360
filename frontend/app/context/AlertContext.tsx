import AppAlert from "@/components/custom/AppAlert";
import React, { createContext, useContext, useState } from "react";

const AlertContext = createContext<any>(null);

export const AlertProvider = ({ children }: any) => {
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: "success" | "error" | "info" | "proceed" | "skipped" | "warning";
    message: string;
    onClose: () => void;
    onConfirm: () => void;
    onProceed: () => void;
    onCancel: () => void;
    checkBoxText?: string;
    skipTitle?: string;
  }>({
    visible: false,
    type: "success",
    message: "",
    onClose: () => {},
    onConfirm: () => {},
    onProceed: () => {},
    onCancel: () => {},
    checkBoxText: undefined,
    skipTitle:"",
  });

  const showAlert = (options: {
    type: "success" | "error" | "info" | "proceed" | "skipped" | "warning";
    message: string;
    onClose?: () => void;
    onConfirm?: () => void | undefined;
    onProceed?: () => void | undefined;
    onCancel?: () => void | undefined;
    checkBoxText?: string;
    skipTitle?: string;
  }) => {
    setAlert({
      visible: true,
      type: options.type,
      message: options.message,
      onClose: options.onClose || (() => {}),
      onConfirm: options.onConfirm || (() => {}),
      onProceed: options.onProceed || (() => {}),
      onCancel: options.onCancel || (() => {}),
      checkBoxText: options.checkBoxText || undefined,
      skipTitle: options.skipTitle,
    });
  };

  const closeAlert = () => {
    alert.onClose?.();
    setAlert((prev) => ({ ...prev, visible: false }));
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <AppAlert
        visible={alert.visible}
        type={alert.type as any}
        message={alert.message}
        onClose={closeAlert}
        onConfirm={alert.onConfirm}
        onProceed={alert.onProceed}
        onCancel={alert.onCancel}
        checkBoxText={alert.checkBoxText}
        skipTitle={alert.skipTitle}
      />
    </AlertContext.Provider>
  );
};

export const useAppAlert = () => useContext(AlertContext);
