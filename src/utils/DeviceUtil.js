import AsyncStorage from "@react-native-async-storage/async-storage";

export const checkAllDevicesConnected = async () => {
  try {
    const bloodPressure = await AsyncStorage.getItem("modelName");
    const glucoseDeviceId = await AsyncStorage.getItem("glucoseDeviceId");
    const spO2DeviceId = await AsyncStorage.getItem("spO2DeviceId");
    const weightScaleDeviceId = await AsyncStorage.getItem("weightScaleDeviceId");
    const temperatureDeviceId = await AsyncStorage.getItem("temperatureDeviceId");

    return   bloodPressure && spO2DeviceId && weightScaleDeviceId && temperatureDeviceId && glucoseDeviceId;


  } catch (error) {
    console.error("Error checking devices:", error);
    return false;
  }
};
