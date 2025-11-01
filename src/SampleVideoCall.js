import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, TextInput, ActivityIndicator } from 'react-native';
import { RTCIceCandidate, RTCPeerConnection, RTCSessionDescription, RTCView, mediaDevices } from 'react-native-webrtc';
import io from 'socket.io-client';
import { appColor } from './assets/colors';
import * as Animatable from 'react-native-animatable';
import { BlinkingIcon } from './BlinkingIcon';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { connectToDoctorFalse } from './store/slices/FireBaseUpdateSlice';
import { UsbSerialManager, Parity } from "react-native-usb-serialport-for-android";
import CallDisconnectScreen from './CallDisconnectScreen';

const LOCAL_IP_ADDRESS = '192.168.0.22'; // change it
Animatable.initializeRegistryWithDefinitions({
  fadeInOut: {
    from: { opacity: 0 },
    0.5: { opacity: 1 },
    to: { opacity: 0 },
  },
});
const SampleVideoCall = ({ route }) => {
  // const roomName = route.params.data.doctorId;
  // const doctorName = route.params.data.doctorName;
  // const roomName = 'EMP9';
  const doctorName = 'harish';
  const Specialization = 'Intern';
  const usbSerialRef = useRef(null);

  const localStreamRef = useRef(null);  // Replace localStream variable with a useRef
  const rtcPeerConnectionRef = useRef(null);  // Replace rtcPeerConnection variable with a useRef
  const remoteDescriptionPromiseRef = useRef(null);
  const [remoteStream, setRemoteStream] = useState(null);
  let isCaller = false;
  const socketRef = useRef(null); // Create a useRef for the socket
  const [startVideoCall, setStartVideoCall] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Initial state is not muted
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [usbSerial, setUsbSerial] = useState(null);
  const [roomName, setRoomName] = useState('');
  const [isReconnecting, setIsReconnecting] = useState(false);
  const reconnectTimeoutRef = useRef(null);
  const [isCallDisconnected, setIsCallDisconnected] = useState(false);

  const navigation = useNavigation();
  // Assign the socket to the ref
  const dispatch = useDispatch();

  const roomNameRef = useRef(roomName);

  useEffect(() => {
    roomNameRef.current = roomName;
  }, [roomName]);

  const handleEndCall = (isSelfDisconnect) => {
    if (isSelfDisconnect) {
      socketRef.current.emit('leaveRoom', { room: roomName });
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }

    if (rtcPeerConnectionRef.current) {
      rtcPeerConnectionRef.current.getSenders().forEach(sender => {
        rtcPeerConnectionRef.current.removeTrack(sender);
      });
    }

    if (socketRef.current) {
      try {
        localStreamRef.current = null;
        setRemoteStream(null);
        setStartVideoCall(false);
        socketRef.current.disconnect();
        navigation.replace('HomePage2');
      } catch (error) {
        console.error('Error during disconnection:', error);
      }
    }
  };
  async function initSerialPort() {
    try {
      // Check for the available devices
      const devices = await UsbSerialManager.list();
      console.log('devices', devices);

      if (devices.length === 0) {
        //Alert.alert('No USB devices found');
        return;
      }

      // Filter devices based on productId and vendorId
      const desiredDevice = devices.find(device =>
        device.productId === 29987 && device.vendorId === 6790);

      if (!desiredDevice) {
        //Alert.alert('Desired USB device not found');
        return;
      }

      // Send request for the desired device
      const granted = await UsbSerialManager.tryRequestPermission(desiredDevice.deviceId);
      if (granted) {
        // Open the port for communication
        const usbSerialport = await UsbSerialManager.open(desiredDevice.deviceId, {
          baudRate: 9600,
          parity: Parity.None,
          dataBits: 8,
          stopBits: 1
        });
        setUsbSerial(usbSerial);
        usbSerialRef.current = usbSerialport;

        // Listen for incoming data
        // usbSerialport.onReceived((data) => {
        //     console.log(data);
        //   //  processData(data.data);
        // });
      } else {
        Alert.alert('USB permission denied');
      }
    } catch (err) {
      console.error(err);
    }
    // Return a cleanup function to unsubscribe from the listener

  }
  const sendData = async (data) => {

    if (usbSerialRef.current) {
      try {
        await usbSerialRef.current.send(data);
      } catch (e) {
        console.error(e)
      }
      try {
        await usbSerialRef.current.send(data);
      } catch (e) {
        console.error(e)
      }
    }
  }

  const disconnectSerialPort = async () => {
    try {
      if (usbSerial) {
        usbSerial.close();
        setIsConnected(false);
        // Set connection status to false
        console.log('USB Serial Port disconnected');
      }
    } catch (err) {
      console.error('Error disconnecting USB Serial Port:', err);
    }
  };


  useEffect(() => {
    // const socketConnection = io('https://testsocket.reachlife24.com');
    // const socketConnection = io('https://socket.reachlife24.com');

    const socketConnection = io('http://192.168.0.139:8000/');
    socketRef.current = socketConnection;
    initSerialPort();
    return () => {
      disconnectSerialPort();
      socketRef.current.disconnect();
      // dispatch(reConnectToDoctorFalse());

    };
  }, []);
  useEffect(() => {

    dispatch(connectToDoctorFalse());

    const initializeMediaStream = async () => {
      try {
        localStreamRef.current = await mediaDevices.getUserMedia({
          audio: true,
          video: {
            facingMode: 'user', // Use 'user' for front camera, 'environment' for rear camera
            width: { ideal: 1920 },
            height: { ideal: 1080 },

          },
        });
        console.log(localStreamRef.current.getAudioTracks());
      } catch (error) {
        console.error('Error accessing user media:', error);
      }
    };
    const iceServers = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }, // Default STUN server
        // {
        //   urls: `turn:${LOCAL_IP_ADDRESS}:3478`,
        //   username: "username",
        //   credential: "password"
        // }
      ],
    };


    const onIceCandidate = (e) => {
      console.log('ice candidate', e.candidate);
      if (e.candidate) {
        socketRef.current.emit('candidate', {
          type: 'candidate',
          label: e.candidate.sdpMLineIndex,
          id: e.candidate.sdpMid,
          candidate: e.candidate.candidate,
          room: roomName,
        });
      }
    };

    const setJitterBufferSizeAndEncoding = () => {
      rtcPeerConnectionRef.current.getSenders().forEach(sender => {
        const params = sender.getParameters();
        params.encodings.forEach(encoding => {
          //   encoding.maxBitrate = 2500 * 1000; // Set max bitrate to 2.5 Mbps

          // encoding.maxBitrate = 10000; // 80 Kbps
          // encoding.minBitrate = 10000; // Set min bitrate to ensure stability
          // encoding.bitratePriority = 0; // High priority for bitrate
          // encoding.networkPriority = 1; // High priority for network
          // Add jitter buffer size settings here if needed
        });
        sender.setParameters(params);
      });
    };


    // function monitorNetworkConditions(peerConnection) {
    //   setInterval(() => {
    //     peerConnection.getStats(null).then(stats => {
    //       stats.forEach(report => {
    //         if (report.type === 'candidate-pair' && report.state === 'succeeded') {
    //           const availableOutgoingBitrate = report.availableOutgoingBitrate;
    //           const roundTripTime = report.currentRoundTripTime;
    //           console.log(`Available Outgoing Bitrate: ${availableOutgoingBitrate}`);
    //           console.log(`Round Trip Time: ${roundTripTime}`);

    //           // Adjust bitrate based on network conditions
    //           adjustBitrateBasedOnNetworkConditions(availableOutgoingBitrate, roundTripTime);
    //         }
    //           if (report.type === 'remote-inbound-rtp') {
    //       const jitter = report.jitter;
    //       const packetsLost = report.packetsLost;
    //       const packetsReceived = report.packetsReceived;
    //       const packetLossRate = (packetsLost / (packetsLost + packetsReceived)) * 100;

    //       console.log(`Jitter: ${jitter}`);
    //       console.log(`Packet Loss Rate: ${packetLossRate}%`);
    //     }
    //       });
    //     });
    //   }, 2000); // Adjust the interval as needed
    // }

    // function adjustBitrateBasedOnNetworkConditions(availableBitrate, roundTripTime) {
    //   const videoTrack = localStreamRef.current.getVideoTracks()[0];
    //   const sender = rtcPeerConnectionRef.current.getSenders().find(s => s.track === videoTrack);
    //   const parameters = sender.getParameters();

    //   // Example logic to adjust bitrate
    //   if (availableBitrate < 500000 || roundTripTime > 0.3) {
    //     // Network is poor, reduce the bitrate
    //     parameters.encodings[0].maxBitrate = 300000; // Set lower bitrate
    //   } else if (availableBitrate > 1000000 && roundTripTime < 0.1) {
    //     // Network is good, increase the bitrate
    //     parameters.encodings[0].maxBitrate = 1000000; // Set higher bitrate
    //   } else {
    //     // Set a default or medium bitrate
    //     parameters.encodings[0].maxBitrate = 500000; // Set medium bitrate
    //   }

    //   sender.setParameters(parameters);
    // }

    const onAddStream = (e) => {
      setStartVideoCall(false);
      setRemoteStream(e.streams[0]);
      // Iterate over each track in the remote stream and print the constraints
      e.streams[0].getTracks().forEach((track) => {
        console.log('Track kind:', track.kind);
        console.log('Track constraints:', track._constraints);
      });
    };
    if (socketRef.current) {
      const socket = socketRef.current;
      socket.on('connect', () => {
        console.log('Connected to Socket.IO server');
      });

      socket.on('userDisconnected', () => {
        // Alert.alert('Disconnected', 'Disconnected from Socket.IO server');
        console.log("disconnected");
      });

      socket.on('created', () => {
        console.log('Received "created" event. Starting local stream and call.');
        initializeMediaStream();
        isCaller = true;
      });

      socket.on('joined', async () => {
        console.log('Received "joined" event. Starting local stream and call.');
        await initializeMediaStream();
        socket.emit('ready', roomName);
      });

      socket.on('offer', async (offer) => {
        if (!isCaller) {
          const peerConnection = new RTCPeerConnection(iceServers);
          rtcPeerConnectionRef.current = peerConnection;

          rtcPeerConnectionRef.current.onicecandidate = onIceCandidate;
          rtcPeerConnectionRef.current.ontrack = onAddStream;

          const localStream = localStreamRef.current;
          const audioTrack = localStream.getAudioTracks()[0];
          const videoTrack = localStream.getVideoTracks()[0];

          if (audioTrack) {
            rtcPeerConnectionRef.current.addTrack(audioTrack, localStream);
          }

          if (videoTrack) {
            rtcPeerConnectionRef.current.addTrack(videoTrack, localStream);
          }
          // setJitterBufferSizeAndEncoding(rtcPeerConnectionRef.current);

          await rtcPeerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(offer));

          // Process queued ICE candidates
          iceCandidateQueue.forEach(candidate => {
            rtcPeerConnectionRef.current.addIceCandidate(candidate)
              .catch(error => console.error("Error adding queued ICE candidate: ", error));
          });
          iceCandidateQueue = [];

          rtcPeerConnectionRef.current.createAnswer()
            .then(sessionDescription => {
              return rtcPeerConnectionRef.current.setLocalDescription(sessionDescription);
            })
            .then(() => {
              socket.emit('answer', {
                type: 'answer',
                sdp: rtcPeerConnectionRef.current.localDescription,
                room: roomName,
              });
            })
            .catch(error => console.error('Error creating or sending answer:', error));
        }
      });


      socket.on('answer', e => {
        if (isCaller && rtcPeerConnectionRef.current.signalingState === 'have-local-offer') {
          remoteDescriptionPromiseRef.current = rtcPeerConnectionRef.current.setRemoteDescription(
            new RTCSessionDescription(e)
          );
          remoteDescriptionPromiseRef.current.catch(error => console.log(error));
        }
      });

      let iceCandidateQueue = [];

      socket.on('candidate', e => {
        const candidate = new RTCIceCandidate({
          sdpMLineIndex: e.label,
          candidate: e.candidate,
        });

        if (rtcPeerConnectionRef.current && rtcPeerConnectionRef.current.remoteDescription) {
          rtcPeerConnectionRef.current.addIceCandidate(candidate)
            .catch(error => console.error("Error adding ICE candidate: ", error));
        } else {
          iceCandidateQueue.push(candidate);
        }
      });

      socket.on('setCaller', (callerId) => {
        isCaller = socket.id === callerId;
      });
      socket.on('ready', (e) => {
        if (isCaller) {
          const peerConnection = new RTCPeerConnection(iceServers);
          rtcPeerConnectionRef.current = peerConnection;

          rtcPeerConnectionRef.current.onicecandidate = onIceCandidate;
          rtcPeerConnectionRef.current.ontrack = onAddStream;

          const localStream = localStreamRef.current;
          const audioTrack = localStream.getAudioTracks()[0];
          const videoTrack = localStream.getVideoTracks()[0];

          if (audioTrack) {
            rtcPeerConnectionRef.current.addTrack(audioTrack, localStream);
          }

          if (videoTrack) {
            rtcPeerConnectionRef.current.addTrack(videoTrack, localStream);
          }

          // Set jitter buffer size and encoding parameters
          // setJitterBufferSizeAndEncoding(rtcPeerConnectionRef.current);

          rtcPeerConnectionRef.current.createOffer()
            .then((sessionDescription) => {
              return rtcPeerConnectionRef.current.setLocalDescription(sessionDescription);
            })
            .then(() => {
              socket.emit('offer', {
                type: 'offer',
                sdp: rtcPeerConnectionRef.current.localDescription,
                room: roomName,
              });
            })
            .catch(error => console.error('Error creating or sending offer:', error));
        }
      });




      // socket.on('leavingRoom', (e) => {
      //   console.log("leavingRoom:-", e);
      //   if (e== roomName) {
      //     handleEndCall();

      //     // if (e.isChildTabClosed) {
      //     //   sendData('05');
      //     //   handleEndCall();

      //     //   // navigation.replace('PathLabTests', { visitId: route.params.visitId });
      //     // } else {
      //     //   sendData('05');

      //     //   handleEndCall();
      //     // }
      //   }
      //   // const addedTests=e.addedTests;
      //   // console.log('flag',e.addedTests);
      //   // const addedTests=e.addedTests;
      // });
      socket.on('leavingRoom', (e) => {
        console.log('leavingRoom event', e);
        console.log('leavingRoom event', roomNameRef.current);


        if (e.room == roomNameRef.current) {
          if (e.addedTests) {
            sendData('05');
            handleEndCall();

            // navigation.replace('PathLabTests', { visitId: route.params.visitId });
          } else {
            sendData('05');

            handleEndCall();
          }
        }
        // const addedTests=e.addedTests;
        // console.log('flag',e.addedTests);
        // const addedTests=e.addedTests;
      });

      // Handle leavingRoom event
      // socketRef.current.on('leavingRoom', (e) => {
      //   console.log('leavingRoom:', e.room);
      //   console.log('leavingRoom:', roomName);

      //   if (e.room === roomName) {
      //     handleEndCall(false);
      //   }
      // });


    }
    return () => {

    };
  }, [socketRef]);

  useEffect(() => {
    const handleIceConnectionStateChange = (ev) => {
      let connection = ev.target;
      switch (connection.iceConnectionState) {
        case "checking":
          console.log("Peer connection checking");


        case "connected":
          console.log("Peer connection connected");
          clearReconnection();

        case "completed":
          console.log("Peer connection established");
          clearReconnection();

          // Handle peer connection established
          break;
        case "disconnected":
          console.log("Peer connection disconnected");
          handleReconnection();
          netWorkStatus();

          // Handle peer connection disconnected
          break;
        case "failed":
          console.log("Peer connection failed");
          // rtcPeerConnectionRef.current.restartIce();

          // rtcPeerConnectionRef.current.ic
          // Handle peer connection failure
          break;
        case "closed":
          console.log("Peer connection closed");
          // Handle peer connection closed
          break;
        default:
          break;
      }
    };



    if (rtcPeerConnectionRef.current) {
      rtcPeerConnectionRef.current.addEventListener("iceconnectionstatechange", handleIceConnectionStateChange);
    }


    return () => {
      if (rtcPeerConnectionRef.current) {
        rtcPeerConnectionRef.current.removeEventListener("iceconnectionstatechange", handleIceConnectionStateChange);
      }

    };
  }, [rtcPeerConnectionRef.current]);


  const handleReconnection = () => {
    setIsReconnecting(true);
  };
  const netWorkStatus = async () => {
    const isNetworkEnabled = await checkNetworkConnectivity();
    if (!isNetworkEnabled) {
      // Start polling every 5 seconds if network is not available
      const id = setInterval(async () => {
        const status = await checkNetworkConnectivity();
        if (status) {
          console.log('Network is back!');
          clearInterval(id); // Stop polling
          setIntervalId(null); // Clear interval ID
          // makeCall(); // Make the call when network is back
          console.log('rooom',roomName);
          socketRef.current.emit('joinRoom', roomName);
          clearReconnection();
        }
      }, 5000);
      setIntervalId(id); // Store interval ID

    }
  }

  useEffect(() => {
    if (isReconnecting) {
      reconnectTimeoutRef.current = setTimeout(() => {
        // makeCall();
        handleCallTermination();
      }, 40000); // 40 seconds
    } else {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [isReconnecting]);


  const clearReconnection = () => {
    setIsReconnecting(false);
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  };

  const handleCallTermination = () => {
    clearReconnection();

    // Implement call termination logic here
    console.log("Call terminated.");
    Alert.alert('call disconnected');
    // setIsCallDisconnected(true);

    // Example: rtcPeerConnectionRef.current.close();
  };



  const makeCall = async () => {
    // await AsyncStorage.setItem('doctorId', roomName);
    setStartVideoCall(true);
    socketRef.current.emit('joinRoom', roomName);
    sendData('04');
  };

  const toggleMute = () => {
    localStreamRef.current.getAudioTracks().forEach(track => {
      isMuted ? (track.enabled = false) : (track.enabled = true);
      isMuted ? setIsMuted(false) : setIsMuted(true);

    });
  }
  const toggleVideo = () => {
    setIsVideoOn((prevVideoOn) => {
      if (localStreamRef.current) {

        localStreamRef.current.getVideoTracks().forEach((track) => {
          console.log('video Track:', track);

          track.enabled = !prevVideoOn;
        });
      }
      // ...
      return !prevVideoOn;
    });

  };

  //Screens
  // const renderRemoteStream = () => {
  //   if (remoteStream) {
  //     return (
  //       <View style={styles.container}>
  //         <View style={styles.fullScreenRemoteStream}>
  //           <RTCView streamURL={remoteStream.toURL()} style={styles.remoteStream} />
  //         </View>
  //         <View style={styles.localStreamContainer}>
  //           <RTCView streamURL={localStreamRef.current?.toURL()} style={styles.localStream} />
  //         </View>
  //         {/* <View style={styles.localStreamContainer}>
  //           <RTCView streamURL={localStreamRef.current?.toURL()} style={styles.localStream} />
  //         </View> */}

  //         <View style={styles.buttonContainer}>
  //           <TouchableOpacity onPress={toggleMute} style={styles.controlButton}>
  //             <Image source={isMuted ? require('./assets/unmute.png') : require('./assets/mute.png')} style={styles.controlButton} />
  //           </TouchableOpacity>
  //           <TouchableOpacity onPress={toggleVideo} style={styles.controlButton}>
  //             <Image source={isVideoOn ? require('./assets/video_on.png') : require('./assets/video_off.png')} style={styles.controlButton} />
  //           </TouchableOpacity>


  //         </View>
  //       </View>
  //     );
  //   }

  //   return null;
  // };

  const renderRemoteStream = () => {
    if (isCallDisconnected) {
      return <CallDisconnectScreen />;
    }

    if (remoteStream) {
      return (
        <View style={styles.container}>
          <View style={styles.fullScreenRemoteStream}>
            <RTCView streamURL={remoteStream.toURL()} style={styles.remoteStream} />
          </View>
          <View style={styles.localStreamContainer}>
            <RTCView streamURL={localStreamRef.current?.toURL()} style={styles.localStream} />
          </View>
          {/* <View style={styles.localStreamContainer}>
                   <RTCView streamURL={localStreamRef.current?.toURL()} style={styles.localStream} />
                 </View> */}

          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={toggleMute} style={styles.controlButton}>
              <Image source={isMuted ? require('./assets/unmute.png') : require('./assets/mute.png')} style={styles.controlButton} />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleVideo} style={styles.controlButton}>
              <Image source={isVideoOn ? require('./assets/video_on.png') : require('./assets/video_off.png')} style={styles.controlButton} />
            </TouchableOpacity>


          </View>
          {isReconnecting && (
            <View style={styles.reconnectingOverlay}>
              <ActivityIndicator size="large" color="white" />
              <Text style={styles.reconnectingText}>Reconnecting...</Text>

            </View>
          )}
        </View>
      );
    }

    return null;
  };


  const renderStartVideoCallScreen = () => {
    if (!startVideoCall && !remoteStream) {
      return (
        <View style={styles.startScreenContainer}>
          <Text style={styles.text}>
            <BlinkingIcon /> Doctor Available
          </Text>
          <View style={styles.doctorInfoContainer}>
            <Image
              source={require('./assets/doctor_logo.png')}
              style={{ height: 100, width: 100, alignSelf: 'center' }}
            />
            {/* <View style={styles.titleContainer}>
              <Text style={styles.title}>Doctor Name </Text>
              <Text style={styles.colon}>: </Text>
              <Text style={styles.itemTitle}>{doctorName}</Text>
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>Specialization </Text>
              <Text style={styles.colon}>: </Text>
              <Text style={styles.itemTitle}>{Specialization}</Text>
            </View> */}
            <TextInput
              style={styles.input}
              placeholder="Enter room name"
              placeholderTextColor={'black'}
              value={roomName}

              onChangeText={setRoomName}
            />
            <TouchableOpacity onPress={makeCall}>
              <View style={styles.joinCallButton}>
                <Text style={styles.joinCallButtonText}>Join Call</Text>
              </View>
            </TouchableOpacity>
          </View>

        </View>

      )
    }
    return null;
  }

  const renderVideoCallConnectingScreen = () => {
    if (startVideoCall) {
      return (
        <View style={styles.startScreenContainer}>
          <View style={styles.inputTitleContainer}>
            <Animatable.Image
              animation="fadeInOut"  // You can customize the animation type as needed
              iterationCount="infinite"
              source={require('./assets/video_call.png')}
              style={{ width: 80, height: 80, marginTop: 10 }}
            />
            <Text style={styles.disconnectButtonText}> Please wait we will  {'\n'}connect you shortly...</Text>
          </View>
        </View>
      );
    }
    return null;
  };
  return (
    <View style={styles.container}>
      {renderStartVideoCallScreen()}
      {renderVideoCallConnectingScreen()}
      {renderRemoteStream()}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: appColor,
  },
  startScreenContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    padding: '2%',
    height: '85%',
    width: '94%',
    borderRadius: 20,
    marginTop: '2%',
  },
  localStreamContainer: {
    position: 'absolute',
    bottom: 10,
    right: 20,
    width: 120,
    height: 160,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#000',
  },
  remoteStream: {
    flex: 1,
  },
  callButton: {
    height: '80%',
    padding: 5,
    borderRadius: 5,
  },
  callButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold'
  },
  disconnectButton: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 5,
    marginTop: 20,
  },
  disconnectButtonText: {
    color: appColor,
    marginTop: '2%',
    fontWeight: 'bold',
    fontSize: 20,
    marginLeft: '3%',
  },
  inputTitleContainer: {
    alignItems: 'center',
    borderRadius: 5,
    padding: '2%',

  },

  inputTitle: {
    fontSize: 18,
    color: appColor,
    marginTop: '1%'
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',

  },
  controlButton: {
    width: 50,
    height: 50,
    marginStart: 20,
  },
  localStream: {
    width: '100%',
    height: '100%',
  },
  buttonText: {
    color: 'black',
    fontSize: 16,
    padding: 10,
  },
  joinCallButton: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginTop: 20,
    width: 150,
    padding: '5%',
    alignSelf: 'center',
  },
  joinCallButtonText: {
    color: appColor,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  text: {
    color: appColor,
    fontSize: 16,
    paddingStart: 0,
    fontWeight: 'bold',
    padding: 5,
    marginBottom: 5,
    alignSelf: 'center'
  },
  doctorInfoContainer: {
    backgroundColor: appColor,
    borderRadius: 20,
    padding: '20%',
    margin: '2%',
    // borderWidth:2,
    // borderColor:appColor,
    elevation: 5,
    height: '50%',
    alignItems: 'center',
    marginBottom: 20, // Adjust the margin as needed
  },
  titleContainer: {
    flexDirection: 'row',
    marginBottom: 6,
    width: '100%',
    marginTop: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    width: '50%',
    color: 'white',
    marginStart: '2%'
  },
  colon: {
    width: '8%',
    color: 'white'
  },
  itemTitle: {
    fontSize: 15,
    marginLeft: 4,
    width: '50%',
    color: 'white'
  },
  fullScreenRemoteStream: {
    backgroundColor: 'black',
    flex: 1,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    color: 'black',
    borderWidth: 1,
    marginBottom: 10,
    width: '80%',
    paddingHorizontal: 10,
    backgroundColor: 'white'
  },
  reconnectingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 2,
  },
  reconnectingText: {
    color: 'white',
    fontSize: 22,
    marginTop: 10,
  },
});

export default SampleVideoCall;