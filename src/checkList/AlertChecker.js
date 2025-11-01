let alertShown = false;

export const shouldShowAlert = () => !alertShown;

export const markAlertShown = () => {
  alertShown = true;
};
