import { UsbSerialManager, UsbSerial, Parity } from "react-native-usb-serialport-for-android";
import { ScrollView, Alert, Button , View, Text, TouchableOpacity} from "react-native";
import { useLayoutEffect, useState } from "react";

const SensorScreen = () => {
  const [usbSerial, setUsbSerial] = useState(null);
  const [distance, setDistance] = useState(null);

  useLayoutEffect(() => {
    initSerialPort()
  },[])


  async function initSerialPort() {
    try {
      // check for the available devices
      const devices = await UsbSerialManager.list();
      if (devices.length === 0) {
        Alert.alert('No USB devices found');
        return;
      }
      // Send request for the first available device
      const granted = await UsbSerialManager.tryRequestPermission(devices[0].deviceId);
      if (granted) {
        // open the port for communication
        const usbSerialport = await UsbSerialManager.open(devices[0].deviceId, { baudRate: 9600, parity: Parity.None, dataBits: 8, stopBits: 1 });
        setUsbSerial(usbSerialport);
        usbSerialport.onReceived((data) => {
          console.log(data);
        //  processData(data.data);  // Process the received data
        });   
       } else {
        Alert.alert('USB permission denied');
      }
    } catch (err) {
      console.error(err);
    }
  }
  
  const processData = (data) => {
    console.log("Received data:", data); // Log received data
    // Convert hexadecimal data to ASCII string
    const asciiData = hexToAscii(data);
    setDistance(asciiData);
   
    
  };
  
  // Function to convert hexadecimal string to ASCII
  const hexToAscii = (hexString) => {
    let asciiString = '';
    for (let i = 0; i < hexString.length; i += 2) {
      asciiString += String.fromCharCode(parseInt(hexString.substr(i, 2), 16));
    }
    return asciiString;
    console.log(asciiString);
  };
  
  async function sendData(data) {
    if (usbSerial) {
      try {
        await usbSerial.send(data)
      } catch(e) {
        console.error(e)
      }
    }
  }
const handlePress = async() =>{
sendData('0x01');
}
 
  return (
<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
{usbSerial && usbSerial.deviceId && (
  <Text>{usbSerial.deviceId}</Text>
)}
      <Text style={{ fontSize: 24,color:'black' }}>Distance: {distance} cm</Text>
      <TouchableOpacity onPress={handlePress}> 
      <Text style={{ fontSize: 24,color:'black' }}>start</Text>

      </TouchableOpacity>


  <Text>hhhh</Text>
</View>
  );
};
 
export default SensorScreen;


// import { ScrollView, Alert, Button, View, Text } from "react-native";
// import { useLayoutEffect, useState } from "react";

// const SensorScreen = () => {
//   const [distance, setDistance] = useState(null);

//   useLayoutEffect(() => {
//     // Static data to simulate received data
//     const staticData = "FF010D0A"; // Replace this with your static data
//     processData(staticData);
//   }, []);

//   const processData = (data) => {
//     // Convert hexadecimal data to ASCII string
//     const asciiData = hexToAscii(data);
//     setDistance(asciiData);

//     // Split the ASCII string into lines
//     const lines = asciiData.split('\n');
  
//     // Iterate through each line to find the distance value
//     lines.forEach((line) => {
//       if (line.startsWith('Distance:')) {
//         // Extract the distance value from the line
//         const distanceStr = line.substring(10).trim();
//         const distance1 = parseFloat(distanceStr);
  
//         // Update the state with the distance value
//         setDistance(distance1);
//       }
//     });
//   };

//   const hexToAscii = (hexString) => {
//     let asciiString = '';
//     for (let i = 0; i < hexString.length; i += 2) {
//       const hexCharCode = parseInt(hexString.substr(i, 2), 16); // Convert the substring to decimal
//       asciiString += String.fromCharCode(hexCharCode); // Convert decimal to ASCII character
//     }
//     return asciiString;
//   };

//   return (
//     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//       {/* Display USB device ID if available */}
//       <Text>{distance}</Text>

//       {/* Display distance */}
//       <Text style={{ fontSize: 24, color: 'black' }}>Distance: {distance} cm</Text>

//       {/* Placeholder text */}
//       <Text>hhhh</Text>
//     </View>
//   );
// };

// export default SensorScreen;
