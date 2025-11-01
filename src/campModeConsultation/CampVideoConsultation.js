import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  BackHandler,
  ImageBackground,
  FlatList,
  TouchableWithoutFeedback,

} from 'react-native';
import {
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCView,
  mediaDevices,
} from 'react-native-webrtc';
import io from 'socket.io-client';
import { appColor } from '../assets/colors';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { campConnectToDoctorFalse, connectToDoctorFalse } from '../store/slices/FireBaseUpdateSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions, Animated, PanResponder } from 'react-native';

import {
  UsbSerialManager,
  Parity,
} from 'react-native-usb-serialport-for-android';
import networkSpeed from 'react-native-network-speed';
import { useTranslation } from 'react-i18next';
import FastImage from 'react-native-fast-image';
import { imageServerUrl, socketURI } from '../assets/constants';
import useZoomAnimation from '../utils/UseZoomAnimation';
import Tts from 'react-native-tts';
import { startAudioRecording, stopAudioRecordingAndProcess } from '../utils/AudioRecordingUtils';
import { translateText } from '../utils/GoogleTranslateApi';
import LinearGradient from 'react-native-linear-gradient';
import CustomVideoHeader from '../CustomVideoHeader';


const { width, height } = Dimensions.get("window");
const BOX_SIZE_WIDTH = 160; // Size of the box
const BOX_SIZE_HEIGHT = 200; // Size of the box

Animatable.initializeRegistryWithDefinitions({
  fadeInOut: {
    from: { opacity: 0 },
    0.5: { opacity: 1 },
    to: { opacity: 0 },
  },
});
const CampVideoConsultation = ({ route }) => {
  const doctorId = route.params.data.doctorId;
  const roomName = route.params.data.roomName;
  const selectedLanguage = route.params.selectedLanguage;
  const enableTranslation = route?.params?.enableTranslation;


  const TAG = 'VideoEvents';
  // const doctorName = route.params.data.doctorName;
  // const Specialization = 'Intern';
  const { doctorName, specializations, photo, patientImage, employeeGender  } = route.params.data;
  const { t, i18n } = useTranslation();
  const [imageError, setImageError] = useState(false);

  const usbSerialRef = useRef(null);

  const localStreamRef = useRef(null); // Replace localStream variable with a useRef
  const rtcPeerConnectionRef = useRef(null); // Replace rtcPeerConnection variable with a useRef
  const remoteDescriptionPromiseRef = useRef(null);
  const [remoteStream, setRemoteStream] = useState(null);
  let isCaller = false;
  const socketRef = useRef(null); // Create a useRef for the socket
  const [startVideoCall, setStartVideoCall] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Initial state is not muted
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [usbSerial, setUsbSerial] = useState(null);
  // const [networkSpeed, setNetworkSpeed] = useState(null);
  const [showNetworkWarning, setShowNetworkWarning] = useState(false);
  const [networkState, setNetworkState] = useState(null); // Network state
  const [isDoctorMuted, setIsDoctorMuted] = useState(false);

  const [isReconnecting, setIsReconnecting] = useState(false);
  const reconnectTimeoutRef = useRef(null);
  const [showVideoOffMessage, setShowVideoOffMessage] = useState(false);
  const scaleAnim = useZoomAnimation();
  const [isRecordingStarted, setIsRecordingStarted] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [translateModeOn, setTranslateModeOn] = useState(false);
  const [messages, setMessages] = useState([]); // To store chat messages
  const flatListRef = useRef(null);
  //Voce Detection
  const [isDetecting, setIsDetecting] = useState(false);
  const [status, setStatus] = useState('Press Start to Begin');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTtsSpeaking, setIsTtsSpeaking] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);
  const headerTimeoutRef = useRef(null);

  const handleTouch = () => {
    setIsHeaderVisible(true);
  
    if (headerTimeoutRef.current) {
      clearTimeout(headerTimeoutRef.current);
    }
  
    headerTimeoutRef.current = setTimeout(() => {
      setIsHeaderVisible(false);
    }, 3000); // Hide after 3 seconds
  };
  
  useEffect(() => {
    return () => {
      if (headerTimeoutRef.current) {
        clearTimeout(headerTimeoutRef.current);
      }
    };
  }, []);

  

// Get screen dimensions


  const pan = useRef(new Animated.ValueXY({ x: width / 2 - BOX_SIZE_WIDTH / 2, y: height - BOX_SIZE_HEIGHT - 100 })).current;

const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        let newX = gesture.moveX - BOX_SIZE_WIDTH / 2;
        let newY = gesture.moveY - BOX_SIZE_HEIGHT / 2;

        // Keep box within screen boundaries
        newX = Math.max(0, Math.min(newX, width - BOX_SIZE_WIDTH));
        newY = Math.max(0, Math.min(newY, height - BOX_SIZE_HEIGHT)-100);

        pan.setValue({ x: newX, y: newY });
      },
    })
  ).current;

const patientImageSource =
    patientImage && patientImage !== 'No Preview'
      ? { uri: `${imageServerUrl}${patientImage}` } // Use dynamic URL
      : require('../assets/profile.png'); // Fallback to local image

  const imageSource =
    photo === 'No Preview'
      ? require('../assets/profile.png') // Local dummy image
      : { uri: `${imageServerUrl}${photo}` }; // Server image URL
  const navigation = useNavigation();
  // Assign the socket to the ref
  const dispatch = useDispatch();
  const constraints = {
    audio: {
      echoCancellation: true, // Reduces echo
      noiseSuppression: true, // Reduces background noise
      autoGainControl: true, // Balances audio levels
      sampleRate: 48000, // Set higher sample rate for better quality
      sampleSize: 16, // 16-bit samples for good audio fidelity
      channelCount: 2, // Stereo audio
    },
    video: {
      facingMode: 'environment', // Use 'user' for front camera, 'environment' for rear camera
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 15 },
    },
  };

  useEffect(() => {
    const backAction = () => {
      Alert.alert(t('hold_on'), t('video_call_alert'), [
        {
          text: t('OK'),
          onPress: () => null,
          style: 'cancel',
        },
      ]);
      return true; // Prevent back navigation
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => {
      if (backHandler) {
        backHandler.remove();
      }
    };
  }, [remoteStream]);
  
  const handleEndCall = isSelfDisconnect => {
    if (isSelfDisconnect) {
      console.log(TAG, 'emitting leaveRoom');

      socketRef.current.emit('leaveRoom', roomName);
    }
    // Stop local media stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }

    // Remove tracks from RTCPeerConnection
    if (rtcPeerConnectionRef.current) {
      rtcPeerConnectionRef.current.getSenders().forEach(sender => {
        rtcPeerConnectionRef.current.removeTrack(sender);
      });
    }

    // Disconnect from the socket and leave the room
    if (socketRef.current) {
      try {
        localStreamRef.current = null;
        setRemoteStream(null);
        setStartVideoCall(false);
        socketRef.current.disconnect();

        navigation.replace('PrintOutScreen', {
          visitId: route.params.visitId,
          docId: doctorId,
        });
      } catch (error) {
        console.error('Error during disconnection:', error);
        // Add more specific error handling as needed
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
      const desiredDevice = devices.find(
        device => device.productId === 29987 && device.vendorId === 6790,
      );

      if (!desiredDevice) {
        //Alert.alert('Desired USB device not found');
        return;
      }

      // Send request for the desired device
      const granted = await UsbSerialManager.tryRequestPermission(
        desiredDevice.deviceId,
      );
      if (granted) {
        // Open the port for communication
        const usbSerialport = await UsbSerialManager.open(
          desiredDevice.deviceId,
          {
            baudRate: 9600,
            parity: Parity.None,
            dataBits: 8,
            stopBits: 1,
          },
        );
        setUsbSerial(usbSerial);
        usbSerialRef.current = usbSerialport;

        // Listen for incoming data
        usbSerialport.onReceived((data) => {
          //console.log(data);
          processData(data.data);
        });
      } else {
        Alert.alert('USB permission denied');
      }
    } catch (err) {
      console.error(err);
    }
    // Return a cleanup function to unsubscribe from the listener
  }
  const sendData = async data => {
    if (usbSerialRef.current) {
      try {
        await usbSerialRef.current.send(data);
      } catch (e) {
        console.error(e);
      }
    }
  };
  const processData = data => {
    let asciiString = '';
    for (let i = 0; i < data.length; i += 2) {
      asciiString += String.fromCharCode(parseInt(data.substr(i, 2), 16));
    }
    let parts = asciiString.split('/');
    console.log('part', parts);

    if (parts.length >= 2) {
      let firstPart = parts[0];
      let secondPart = parts[1];
      if (firstPart === '06') {
        startRecording();

      } else if (firstPart === '07') {
        stopRecording();
      }

    } else {
      console.error('Invalid data format:', data);
    }
  };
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
    const socketConnection = io(socketURI);
    //const socketConnection = io('https://testsocket.reachlife24.com');
    //  const socketConnection = io('https://staging.reachlife24.in');
  //  const socketConnection = io('https://shravani.reachlife24.com');
    //const socketConnection = io('http://192.168.0.116:8000/');
    //const socketConnection = io('http://192.168.0.158:8000/');
     //const socketConnection = io('http://192.168.1.19:8000/');
          //const socketConnection = io('http://192.168.0.40:8000/');

    socketRef.current = socketConnection;
    initSerialPort();
    return () => {
      disconnectSerialPort();
      
      socketRef.current.disconnect();
      sendData('05');
      // dispatch(reConnectToDoctorFalse());
    };
  }, []);

  useEffect(() => {
        if (transcription) {
          setMessages(prevMessages => [
            ...prevMessages,
            {type: 'local', text: transcription},
          ]);
        }
      }, [transcription]);
    
      useEffect(() => {
        if (translatedText) {
          setMessages(prevMessages => [
            ...prevMessages,
            {type: 'remote', text: translatedText},
          ]);
        }
      }, [translatedText]);

  useEffect(() => {
    dispatch(campConnectToDoctorFalse());

    // const initializeMediaStream = async () => {
    //   try {
    //     // Use constraints object to configure media stream
    //     localStreamRef.current = await mediaDevices.getUserMedia(constraints);
    //     console.log('Audio Tracks:', localStreamRef.current.getAudioTracks());
    //     console.log('Video Tracks:', localStreamRef.current.getVideoTracks());
    //   } catch (error) {
    //     console.error('Error accessing user media:', error);
    //   }
    // };
    const initializeMediaStreamForTranslation = async () => {
          try {
            localStreamRef.current = await mediaDevices.getUserMedia({
              audio: false,
              video: {
                facingMode: 'environment', // Use 'user' for front camera, 'environment' for rear camera
                width: {ideal: 1280},
                height: {ideal: 720},
              },
            });
            console.log(localStreamRef.current.getAudioTracks());
          } catch (error) {
            console.error('Error accessing user media:', error);
          }
        };
    
    const initializeMediaStream = async () => {
      try {
        localStreamRef.current = await mediaDevices.getUserMedia({
          audio: true,
          video: {
            facingMode: 'environment', // Use 'user' for front camera, 'environment' for rear camera
            width: { ideal: 1280 },
            height: { ideal: 720 },

          },
        });
        console.log(localStreamRef.current.getAudioTracks());
      } catch (error) {
        console.error('Error accessing user media:', error);
      }
    };

    const iceServers = {
      iceServers: [
        { urls: 'stun:52.140.52.186:3478' },
        {
          urls: 'turn:52.140.52.186:3478',
          username: 'deal',
          credential: 'deal@niw'
        },
        {
          urls: 'turn:52.140.52.186:5349?transport=tcp',
          username: 'deal',
          credential: 'deal@niw'
        }
      ]
    };

    const onIceCandidate = e => {
      if (e.candidate) {
        console.log(TAG, 'sending ice candidate');
        // console.log('media', localStreamRef.current.getVideoTracks());

        socketRef.current.emit('candidate', {
          type: 'candidate',
          label: e.candidate.sdpMLineIndex,
          id: e.candidate.sdpMid,
          candidate: e.candidate.candidate,
          room: roomName,
        });
      }
    };

    const onAddStream = e => {
      console.log(TAG, 'Adding stream');
      setStartVideoCall(false);
      setRemoteStream(e.streams[0]);
    };
    if (socketRef.current) {
      const socket = socketRef.current;
      socket.on('connect', () => {
        console.log(TAG, 'Connected to Socket.IO server');
      });

      socket.on('userDisconnected', () => {
        console.log(TAG, 'disconnected');
      });

      socket.on('created', () => {
        console.log(
          TAG,
          'Received created event. Starting local stream and call.',
        );
        initializeMediaStream();
        isCaller = true;
      });

      socket.on('joined', async () => {
        console.log(
          TAG,
          'Received joined event. Starting local stream and call.',
        );
        if (enableTranslation) {
          await initializeMediaStreamForTranslation();
        } else {
          await initializeMediaStream();
        }
        socket.emit('ready', roomName);
      });

      socket.on('offer', e => {
        if (!isCaller) {
          console.log(TAG, 'Received offer event.');

          const peerConnection = new RTCPeerConnection(iceServers);
          rtcPeerConnectionRef.current = peerConnection;

          rtcPeerConnectionRef.current.onicecandidate = onIceCandidate;
          rtcPeerConnectionRef.current.ontrack = onAddStream;

          const audioTracks = localStreamRef.current.getAudioTracks();
          const videoTracks = localStreamRef.current.getVideoTracks();

          audioTracks.forEach(track => {
            rtcPeerConnectionRef.current.addTrack(
              track,
              localStreamRef.current,
            );
          });

          videoTracks.forEach(track => {
            rtcPeerConnectionRef.current.addTrack(
              track,
              localStreamRef.current,
            );
          });

          if (rtcPeerConnectionRef.current.signalingState === 'stable') {
            remoteDescriptionPromiseRef.current =
              rtcPeerConnectionRef.current.setRemoteDescription(
                new RTCSessionDescription(e),
              );
            remoteDescriptionPromiseRef.current
              .then(() => rtcPeerConnectionRef.current.createAnswer())
              .then(sessionDescription => {
                // sessionDescription.sdp = setPreferredCodec(sessionDescription.sdp, 'VP8');
                rtcPeerConnectionRef.current.setLocalDescription(
                  sessionDescription,
                );
                socket.emit('answer', {
                  type: 'answer',
                  sdp: sessionDescription,
                  room: roomName,
                });
              })
              .catch(error => console.log(error));
          }
        }
      });

      socket.on('answer', e => {
        console.log(TAG, 'Received answer event');

        if (
          isCaller &&
          rtcPeerConnectionRef.current.signalingState === 'have-local-offer'
        ) {
          remoteDescriptionPromiseRef.current =
            rtcPeerConnectionRef.current.setRemoteDescription(
              new RTCSessionDescription(e),
            );
          remoteDescriptionPromiseRef.current.catch(error =>
            console.log(error),
          );
        }
      });

      socket.on('candidate', e => {
        console.log(TAG, 'Received candidate event');

        if (rtcPeerConnectionRef.current) {
          const candidate = new RTCIceCandidate({
            sdpMLineIndex: e.label,
            candidate: e.candidate,
          });

          rtcPeerConnectionRef.current
            .addIceCandidate(candidate)
            .catch(error =>
              console.error('Error adding ICE candidate: ', error),
            );
        }
      });

      socket.on('setCaller', callerId => {
        console.log(TAG, 'Received setCaller event');

        isCaller = socket.id === callerId;
      });
      socket.on('ready', e => {
        console.log(TAG, 'Received  ready event');

        if (isCaller) {
          const peerConnection = new RTCPeerConnection(iceServers);
          rtcPeerConnectionRef.current = peerConnection;

          rtcPeerConnectionRef.current.onicecandidate = onIceCandidate;
          rtcPeerConnectionRef.current.ontrack = onAddStream;

          const audioTrack = localStreamRef.current
            .getTracks()
            .find(track => track.kind === 'audio');
          const videoTrack = localStreamRef.current
            .getTracks()
            .find(track => track.kind === 'video');

          audioTrack.forEach(track => {
            rtcPeerConnectionRef.current.addTrack(
              track,
              localStreamRef.current,
            );
          });

          videoTrack.forEach(track => {
            rtcPeerConnectionRef.current.addTrack(
              track,
              localStreamRef.current,
            );
          });

          rtcPeerConnectionRef.current
            .createOffer()
            .then(sessionDescription => {
              rtcPeerConnectionRef.current.setLocalDescription(
                sessionDescription,
              );
              socket.emit('offer', {
                type: 'offer',
                sdp: sessionDescription,
                room: roomName,
              });
            })
            .catch(error => console.log(error));
        }
      });

      socket.on('leavingRoom', e => {
        console.log(TAG, 'Received leavingRoom event');
        sendData('05');
        handleEndCall();
      });
      // Handle when the other peer turns off their camera
      socket.on('cameraOff', () => {
        console.log('The other peer turned off their camera');
        setShowVideoOffMessage(true); // Set a state to show a message
      });

      // Handle when the other peer turns on their camera
      socket.on('cameraOn', () => {
        console.log('The other peer turned on their camera');
        setShowVideoOffMessage(false); // Remove the message
      });

      // Handle when the other peer turns off their camera
      socket.on('muteOn', () => {
        setIsDoctorMuted(true);
        //toggleMute();
        //setIsMuted(true); // Ensure the local state updates
        localStreamRef.current.getAudioTracks().forEach(track => {
          track.enabled = false;
        })
      });

      // Handle when the other peer turns on their camera
      socket.on('muteOff', async () => {
        setIsDoctorMuted(false);
        //setIsMuted(false); // Ensure the local state updates
  localStreamRef.current.getAudioTracks().forEach(track => {
    track.enabled = true;
  });
       // toggleMute();

      });
      socket.on('transcriptDoctorMessage', async e => {
        console.log(e);
        //below commented code for dynamic language iput
        //const text = await translateText(e.message, selectedLanguageRef.current);
        const text = await translateText(e.message, selectedLanguage);
        //console.log("selected language", selectedLanguageRef.current);
        speakTranslatedText(text);
        setTranslatedText(text);
      });
      // Handle when the other peer turns off their camera
      socket.on('translateModeOn', () => {
        setTranslateModeOn(true);
      });

      // Handle when the other peer turns on their camera
      socket.on('translateModeOff', () => {
        setTranslateModeOn(false);
      });

      socket.on('transcriptAllowPatientSpeaking',
        () => {
          // Start recording when the user starts speaking
          startRecording();

        });

      socket.on('transcriptDenyPatientSpeaking', () => {
        // Stop recording when the user stops speaking
        stopRecording();
      });

    }
  }, [socketRef]);

  useEffect(() => {
    const interval = setInterval(() => {
      networkSpeed.startListenNetworkSpeed(
        ({
          downLoadSpeed,
          downLoadSpeedCurrent,
          upLoadSpeed,
          upLoadSpeedCurrent,
        }) => {
          // console.log('--- Network Speed ---');
          // console.log('Download speed (Device): ' + downLoadSpeed + 'kb/s');
          if (downLoadSpeed < 150) {
            setShowNetworkWarning(true);
          } else {
            setShowNetworkWarning(false);
          }
          // console.log('Download speed (App): ' + downLoadSpeedCurrent + 'kb/s');
          // console.log('Upload speed (Device): ' + upLoadSpeed + 'kb/s');
          // console.log('Upload speed (App): ' + upLoadSpeedCurrent + 'kb/s');
        },
      );
    }, 5000); // Fetch speed data every 5 seconds (adjust interval as needed)

    // Clean up function to stop listening when component unmounts
    return () => {
      // clearInterval(interval);
      // networkSpeed.stopListenNetworkSpeed();
    };
  }, []);

  useEffect(() => {
    const handleIceConnectionStateChange = ev => {
      let connection = ev.target;
      switch (connection.iceConnectionState) {
        case 'checking':
          console.log('Peer connection checking');

        case 'connected':
          console.log('Peer connection connected');
          clearReconnection();

        case 'completed':
          console.log('Peer connection established');
          clearReconnection();

          // Handle peer connection established
          break;
        case 'disconnected':
          console.log('Peer connection disconnected');
          handleReconnection();

          // Handle peer connection disconnected
          break;
        case 'failed':
          console.log('Peer connection failed');
          // rtcPeerConnectionRef.current.ic
          // Handle peer connection failure
          break;
        case 'closed':
          console.log('Peer connection closed');
          // Handle peer connection closed
          break;
        default:
          break;
      }
    };

    if (rtcPeerConnectionRef.current) {
      rtcPeerConnectionRef.current.addEventListener(
        'iceconnectionstatechange',
        handleIceConnectionStateChange,
      );
    }

    return () => {
      if (rtcPeerConnectionRef.current) {
        rtcPeerConnectionRef.current.removeEventListener(
          'iceconnectionstatechange',
          handleIceConnectionStateChange,
        );
      }
    };
  }, [rtcPeerConnectionRef.current]);

  const handleReconnection = () => {
    setIsReconnecting(true);
  };

  useEffect(() => {
    if (isReconnecting) {
      reconnectTimeoutRef.current = setTimeout(() => {
        handleCallTermination();
      }, 15000); // 40 seconds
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
    socketRef.current.emit('emptyRoom', roomName);

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }

    // Remove tracks from RTCPeerConnection
    if (rtcPeerConnectionRef.current) {
      rtcPeerConnectionRef.current.getSenders().forEach(sender => {
        rtcPeerConnectionRef.current.removeTrack(sender);
      });
    }

    // Disconnect from the socket and leave the room
    if (socketRef.current) {
      try {
        localStreamRef.current = null;
         setRemoteStream(null);
         setStartVideoCall(false);
         socketRef.current.disconnect();
         //socketRef.current.close();
      } catch (error) {
        console.error('Error during disconnection:', error);
        // Add more specific error handling as needed
      }
    }

    sendData('05');

    // Implement call termination logic here
    console.log('Call terminated.');
    navigation.replace('CampCallDisconnectScreen', {
      visitId: route.params.visitId,
      patientId: route.params.patientId,
      docId: route.params.data.doctorId,
    });

    // setIsCallDisconnected(true);
  };

  const makeCall = async () => {
    console.log('make call.');
    await AsyncStorage.setItem('doctorId', doctorId);
    setStartVideoCall(true);
    socketRef.current.emit('joinRoom', roomName);
    sendData('04');
  };

  const toggleMute = () => {
    localStreamRef.current.getAudioTracks().forEach(track => {
      isMuted ? (track.enabled = false) : (track.enabled = true);
      isMuted ? setIsMuted(false) : setIsMuted(true);
    });
  };
  const toggleVideo = () => {
    setIsVideoOn(prevVideoOn => {
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach(track => {
          console.log('video Track:', track);

          track.enabled = !prevVideoOn;
        });
      }
      // ...
      return !prevVideoOn;
    });
  };

  const goBack = async () => {
    navigation.goBack();
  };
  const speakTranslatedText = (text) => {
    if (text.trim()) {
      Tts.speak(text, {
        onError: (error) => {
          console.error('TTS Error:', error);
          setIsSpeaking(false); // Reset speaking state to false on error
        },
      });
    } else {
      Alert.alert('Error', 'No text available to speak.');
    }
  };

  const startRecording = async () => {

    if (!isRecordingStarted) {
      setIsRecordingStarted(true);
      await startAudioRecording(); // Start recording audio
    }
  };
  const stopRecording = async () => {
    setIsRecordingStarted(false);
    try {
      const convertedText = await stopAudioRecordingAndProcess(selectedLanguage,); // Pass the selected language here
      socketRef.current.emit('transcriptPatientMessage', { room: roomName, message: convertedText });

      setTranscription(convertedText);

    } catch (error) {
      console.error("Error processing recording:", error);
    }

  };


  //screens
  const renderRemoteStream = () => {
    if (translateModeOn) {
      return (
        <View style={styles.overlayContainer}>
          {isRecordingStarted && (
            <View style={styles.recordingOverlay}>
              <View style={styles.recordingdoctorContainer}>
                <FastImage source={imageSource} style={styles.recordingdoctorImage} />
                <Text style={styles.recordingdoctorName}>{doctorName}</Text>
                <Text style={styles.recordingspecialization}>{specializations}</Text>
              </View>

              <TouchableOpacity
                // style={styles.recordigButton}
                onPress={isRecordingStarted ? stopRecording : startRecording}
              >
                <Animatable.Image
                  animation="pulse"
                  iterationCount="infinite"
                  source={require('../assets/startTranslation.png')}
                  style={styles.recordingIcon}
                />
              </TouchableOpacity>
            </View>
          )
          }
          {/* Remote Stream Display */}
          {/* Transcription and Translation */}
          <View style={styles.TranscriptionContainer}>
            <FlatList
              ref={flatListRef}
              data={messages} // Chat messages state
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={styles.messageWrapper}>
                  {/* Icon */}
                  <Image
                    source={
                      item.type === 'local'
                        ? patientImageSource // Local message icon
                        : imageSource // Remote message icon
                    }
                    style={styles.chatIcon}
                  />
                  <LinearGradient
                    colors={
                      item.type === 'local'
                        ? ['rgb(216, 240, 241)', 'rgb(231, 242, 247)'] // Light Teal to Light Mint for local message
                        : ['rgb(248, 245, 206)', 'rgb(248, 245, 206)']   // Light Pink to Light Lavender for remote message
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.messageBubble,
                      item.type === 'local' ? styles.localMessage : styles.remoteMessage,
                    ]}
                  >
                    <Text style={[
                      styles.messageText,
                      item.type === 'remote' && styles.remoteMessageText, // Apply bold style for remote messages
                    ]}>{item.text}</Text>
                    <View style={styles.micContainer}>
                      <TouchableOpacity onPress={() => speakTranslatedText(item.text)}
                      >
                        <Image
                          source={require('../assets/sound.png')} // Replace with your mic icon
                          style={styles.micIcon}
                        />
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              )}
              contentContainerStyle={styles.chatList}
            />
            onContentSizeChange={() => {
              setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
              }, 20);  // Ensures the latest message is fully visible
            }}
            onLayout={() => {
              setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
              }, 200);
            }}
          </View>
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Text style={styles.speakText}>
              Speak when the mic is active.
            </Text>
          </View>
          <View style={styles.recordingButtonContainerO}>
            <TouchableOpacity
              onPress={isRecordingStarted ? stopRecording : startRecording}
            >
              <Image
                source={isRecordingStarted ? require('../assets/startTranslation.png') : require('../assets/startTranslation.png')}
                style={styles.icon1}
              />
              {/* <Text style={styles.recordigButtonText}>
                {isRecordingStarted ? 'Stop Recording' : 'Start Recording'}
              </Text> */}
            </TouchableOpacity>
          </View>

          {remoteStream ? (

            <RTCView streamURL={remoteStream.toURL()} style={styles.remoteStreamw} />

          ) : null}
        </View>
      );
    }
    // Check if the video of the remote peer is off
    if (showVideoOffMessage) {
      return (
        <View style={styles.cameraOffContainer}>
          <View style={styles.card}>
            <FastImage
              source={imageSource}
              style={{ width: 150, height: 150, borderRadius:55 }}
              placeholder={{uri: '../assets/profile.png'}}
            />
            <View
              style={{
                backgroundColor: 'white',
                borderRadius: 50,
                paddingStart: 50,
                paddingRight: 50,
                alignItems: 'center',
                alignSelf: 'center',
              }}>
              <Text style={styles.name}>{doctorName}</Text>
              <View style={{width: '50%'}}>
                <Text style={styles.specialty}>{specializations}</Text>
              </View>
              {/* <Text style={styles.specialty}>Dermato-Endocrinology</Text> */}
            </View>

            {/* Optional: Rating section */}
            {/* <View style={styles.ratingContainer}>
              <Text style={styles.rating}>⭐ 4.5</Text>
            </View> */}

            <View style={styles.plusContainer}>
              <FastImage
                source={require('../assets/plus_symbol.gif')}
                style={styles.plusGif}
              />
            </View>

            <View style={styles.prescriptionContainer}>
              <Text style={styles.prescriptionText}>
                Wait For Prescription......
              </Text>
            </View>
          </View>
        </View>
      );
    }

    // If remote stream exists, render the video call UI
    if (remoteStream) {
      return (
        <View style={styles.container}>
          {/* Fullscreen remote stream */}
          <View style={styles.fullScreenRemoteStream}>
            <RTCView
              streamURL={remoteStream.toURL()}
              style={styles.remoteStream}
            />
          </View>
          <Animated.View
            style={[styles.remoteStreamContainer,  pan.getLayout() ]}
            {...panResponder.panHandlers}
            
          >
            <RTCView
              streamURL={remoteStream.toURL()}
              style={styles.localStream}
            />
          </Animated.View>

          {/* Local stream */}
          <View style={styles.localStreamContainer}>
            <RTCView
              streamURL={localStreamRef.current?.toURL()}
              style={styles.localStream}
            />
          </View>

          {/* Network warning message */}
          {showNetworkWarning && (
            <View style={styles.networkStatusContainer}>
              <Text style={styles.unstableConnectionText}>
                {t('unstable_connection')}
              </Text>
            </View>
          )}
          {isDoctorMuted && (
            <View style={styles.muteStatusContainer}>
              <Image
                source={require('../assets/multimedia.png')} // use the appropriate image path or URL
                style={styles.muteSymbol}

              />
              <Text style={styles.unstableConnectionText}>
                The doctor has muted your voice. Please wait.
                {/* {t('unstable_connection')} */}
              </Text>
            </View>
          )}
          {/* Video and mute control buttons */}
          <View style={styles.buttonContainer}>
          {!enableTranslation && (
            <TouchableOpacity onPress={toggleMute} style={styles.controlButton}>
              <Image
                source={
                  isMuted
                    ? require('../assets/unmute.png')
                    : require('../assets/mute.png')
                }
                style={styles.controlButton}
              />
            </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={toggleVideo}
              style={styles.controlButton}>
              <Image
                source={
                  isVideoOn
                    ? require('../assets/video_on.png')
                    : require('../assets/video_off.png')
                }
                style={styles.controlButton}
              />
            </TouchableOpacity>
          </View>

          {/* Reconnecting overlay */}
          {isReconnecting && (
            <View style={styles.reconnectingOverlay}>
              <ActivityIndicator size="large" color="white" />
              <Text style={styles.reconnectingText}>{t('reconnecting')}</Text>
            </View>
          )}
        </View>
      );
    }

    return null; // Fallback if there's no remote stream or video
  };

  const renderStartVideoCallScreen = () => {
    if (!startVideoCall && !remoteStream) {
      return (
        <ImageBackground
          source={require('../assets/homeBack.jpg')}
          style={styles.startScreenContainer}
        >
          <View style={styles.profileContainer}>
            <Image
              source={require('../assets/join_call_doctor.png')} // use the appropriate image path or URL
              style={styles.doctorImage}
            />
            <Text style={styles.doctorName}>{doctorName}</Text>
            <Text style={styles.itemTitle}>{specializations}</Text>


            {/* Display Specializations as a List */}

          </View>


          <TouchableOpacity   style={styles.callButton} onPress={makeCall}>
            <Text style={styles.buttonText}>Join Call</Text>
          </TouchableOpacity>
       

        </ImageBackground>
      );
    }
    return null;
  };

  const renderVideoCallConnectingScreen = () => {
    if (startVideoCall) {
      return (
        <ImageBackground
          source={require('../assets/homeBack.jpg')}
          style={styles.startScreenContainer}
        >

          <TouchableOpacity
            style={{
              position: 'absolute',
              top: 20, // Distance from the bottom edge of the screen
              left: 30, // Distance from the right edge of the screen
            }}
            onPress={goBack}>
            <Image
              source={require('../assets/back-button.png')}
              style={{ width: 30, height: 30, marginRight: 10 }}
            />
          </TouchableOpacity>

          {/* Top Circles */}
          <View style={styles.topCircles}>
            <Image
              source={require('../assets/circle.png')} // Use the medical cross image here
              style={styles.circle}
            />
            {/* Animated Medical Cross Icon with Zoom Effect */}
            <Animated.View style={[styles.iconContainer, { transform: [{ scale: scaleAnim }] }]}>
              <Image
                source={require('../assets/plus.png')} // Use the medical cross image here
                style={styles.icon}
              />
            </Animated.View>

            <Image
              source={require('../assets/circle.png')} // Use the medical cross image here
              style={styles.circle}
            />
          </View>


          {/* Text Message */}
          <Text style={styles.text1}>Please wait we will connect to your doctor shortly</Text>

          {/* Wave Pattern */}
          <Image source={require('../assets/wave.png')}
            style={styles.wave}
          />
        </ImageBackground>
      );
    }
    return null;
  };
  return (
    <TouchableWithoutFeedback onPress={handleTouch}>
    <View style={styles.container}>
      {isHeaderVisible && <CustomVideoHeader/>}
      {renderStartVideoCallScreen()}
      {renderVideoCallConnectingScreen()}
      {renderRemoteStream()}
    </View>
    </TouchableWithoutFeedback>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: appColor,
    width:"100%",
    height:"100%"
  },
  startScreenContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    height:"100%",
    width:"100%"
  },
  remoteStreamContainer: {
    position: 'absolute',
    top: 100,  // Adjust position
    left: 50,  // Adjust position
    width: 160, // Ensure proper width
    height: 200, // Ensure proper height
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#000',
    zIndex: 999,  // Ensures visibility
    elevation: 10, // Android elevation for layering
    borderRadius: 10,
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

  callButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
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
    textAlign: 'center',
  },
  inputTitleContainer: {
    alignItems: 'center',
    borderRadius: 5,
    padding: '2%',
  },

  inputTitle: {
    fontSize: 18,
    color: appColor,
    marginTop: '1%',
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
    color: 'white',
    fontSize: 30,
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
    alignSelf: 'center',
  },
  doctorInfoContainer: {
    backgroundColor: appColor,
    borderRadius: 20,
    padding: '10%',
    margin: '2%',
    // borderWidth:2,
    // borderColor:appColor,
    elevation: 5,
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
    color: 'white',
    marginStart: '2%',
  },
  colon: {
    width: '8%',
    color: 'white',
  },
  itemTitle: {
    fontSize: 15,
    marginLeft: 4,
    color: 'black',
  },
  fullScreenRemoteStream: {
    backgroundColor: 'black',
    flex: 1,
  },
  networkStatusContainer: {
    position: 'absolute',
    top: 20,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  networkSpeedText: {
    color: 'white',
    fontSize: 16,
  },
  unstableConnectionText: {
    color: 'red',
    fontSize: 16,
    marginTop: 5,
    textAlign: 'center',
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
  videoOffMessageContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    alignItems: 'center',
    zIndex: 1,
  },
  videoOffMessageText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  card: {
    width: 300,
    paddingVertical: 20,
    paddingHorizontal: 15,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  name: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#32879B',
    textAlign: 'center',
  },
  specialty: {
    fontSize: 10,
    color: '#555',
    marginBottom: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  rating: {
    fontSize: 14,
    color: '#444',
  },
  plusContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  plusGif: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
  },
  prescriptionContainer: {
    width: '100%',
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  prescriptionText: {
    fontSize: 14,
    color: '#004150',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  cameraOffContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: appColor,
  },
  profileContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  doctorImage: {
    width: 350,
    height: 350,
    marginBottom: 10,
  },
  doctorName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  specialization: {
    fontSize: 16,
    color: '#555',
    marginVertical: 2,
  },
  callText: {
    fontSize: 16,
    color: '#000',
    marginBottom: 20,
  },
  recordigButton: {
    padding: 10,
    // borderRadius: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: appColor,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: "center",
    shadowColor: "#ff000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,

    // Elevation for Android (controls shadow depth)
    elevation: 5, // Gives the button a 3D shadow effect

    // Optional: Adding border for a more refined 3D effect
    borderWidth: 2,
    borderColor: '#ddd', // Border color for a more realistic 3D look
  },

  callButton: {
    padding: 10,
    borderRadius: 20,
    width:200,
    backgroundColor: appColor,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf:"center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,

    // Elevation for Android (controls shadow depth)
    elevation: 5, // Gives the button a 3D shadow effect

    // Optional: Adding border for a more refined 3D effect
    borderWidth: 2,
    borderColor: '#ddd', // Border color for a more realistic 3D look
  },
  topCircles: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf:"center",
    position: 'absolute',
    top:100

  },
  circle: {
    width: 100,
    height: 100,
  },
  iconContainer: {
    marginHorizontal: 10,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 30,
    height: 30,
    // tintColor: 'white', // Make the icon white
  },
  text1: {
    fontSize: 40,
    textAlign: 'center',
    marginVertical: 20,
    color: '#1E4F6B', // Light blue text
  },
  wave: {
    position: 'absolute',
    bottom: 100,
    width: "100%",
    height: 300, // Adjust the height to match your wave image
  },
  muteStatusContainer:{
    position: 'absolute',
    bottom: 70,
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    backgroundColor:"white",
    alignSelf:"center",
    borderRadius:20
  },
  muteSymbol: {
    width: 100,
    height:100,
  },
  controls: {
    marginVertical: 20,
    alignItems: 'center',
  },
  chatContainer: {
    flex: 1,
    marginTop: 10,
  },
  chatMessage: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  TranscriptionContainer: {
    marginTop: '5%',
    borderColor: appColor,
    borderRadius: 10,
    height: "77%",
    width: '85%',
    position: 'relative', // Ensures proper stacking context
    zIndex: 1,
    backgroundColor: '#fcfafa',
    padding: 10,
    shadowColor: '#000', // Shadow color
    shadowOffset: { width: 0, height: 2 }, // Shadow position (horizontal, vertical)
    shadowOpacity: 0.2, // Shadow transparency
    shadowRadius: 3, // Shadow blur radius
    elevation: 5, // Android elevation for shadow
    padding: 10, // Ensure padding to make shadow visible
    borderRadius: 10,
  },
  overlayContainer: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgb(199, 223, 230)',
  },
  translationBox: {
    height: '100%', // Full height
    width: '100%', // Full width to match the screen
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },
  recordigButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    alignItems: 'center',
  },

  borderC: {
    borderWidth: 9,
    borderRadius: 10,
    borderColor: appColor,
  },
  remoteStreamw: {
    position: 'absolute',
    bottom: '1%',
    left: '4%',
    width: 120,
    height: 160,
    zIndex: 2,
    borderColor: appColor,
    borderWidth: 2,
    borderRadius: 10,
    borderColor: appColor,
    backgroundColor: '#000',
  },
  recordingButtonContainerO: {
    position: 'absolute',
    bottom: 10, // Position above the video control buttons

    right: 20,
    zIndex: 2,
    alignItems: 'center',
    marginBottom: 20,
  },
  remoteStreamWrapper: {
    position: 'absolute',
    left: 30, // Adjust to position from the right
    zIndex: 2,// Higher zIndex to display above the transcription container
    zIndex: 2,
    borderColor: appColor,
    borderWidth: 2,
    borderRadius: 10,
    backgroundColor: '#000',
    bottom: 10,
  },
  messageBubble: {
    padding: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderTopRightRadius: 20,
    alignSelf: 'flex-start',
    maxWidth: '85%',
    paddingHorizontal: 1,
  },
  localMessage: {
    alignSelf: 'flex-start',
    shadowColor: '#000', // Shadow color
    shadowOffset: { width: 0, height: 2 }, // Shadow position (horizontal, vertical)
    shadowOpacity: 0.2, // Shadow transparency
    shadowRadius: 3, // Shadow blur radius
    elevation: 5, // Android elevation for shadow
    backgroundColor: 'rgba(167, 235, 204, 1)', // Optional background color
    padding: 10, // Ensure padding to make shadow visible
    borderRadius: 10,
  },
  remoteMessage: {
    alignSelf: 'flex-start',
    fontWeight: 'bold',
    shadowColor: '#000', // Shadow color
    shadowOffset: { width: 0, height: 2 }, // Shadow position (horizontal, vertical)
    shadowOpacity: 0.2, // Shadow transparency
    shadowRadius: 3, // Shadow blur radius
    elevation: 5, // Android elevation for shadow
    backgroundColor: 'rgba(167, 235, 204, 1)', // Optional background color
    padding: 10, // Ensure padding to make shadow visible
    borderRadius: 10,
  },
  remoteMessageText: {
    fontWeight: 'bold', // Make the text bold
  },
  messageText: {
    textAlign: 'left',
    fontSize: 20,
    paddingTop: 12,
    paddingRight: 10,

    color: '#000',
    lineHeight: 28, // Add line height for better readability
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexWrap: 'wrap',
    paddingBottom: 15,
  },
  chatList: {
    flexGrow: 1,
    paddingHorizontal: 10,
  },
  messageContainer: {
    flexDirection: 'row', // Align icon and message bubble horizontally
    marginTop: 5,
    shadowColor: '#000',
    shadowOffset: { width: 5, height: 3 },
    shadowOpacity: 0,
    shadowRadius: 5,
    elevation: 6,
    position: 'relative',
  },
  chatIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderColor: appColor,
    marginTop: 2,
    marginRight: 1, // Space between icon and message
  },
  recordingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Semi-transparent background
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10, // Ensure it overlays other components
  },
  recordingIndicator: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'red',
    opacity: 0.8,
    marginBottom: 20,
  },
  recordingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  icon1: {
    width: 120,
    height: 120,
  },
  recordingIcon: {
    width: 300,
    height: 300,
  },
  speakText: {
    fontFamily: 'Cochin',
    fontSize: 20,
    color: '#000', // or any color you prefer
    marginTop: 15,
    textAlign: 'center',
    alignSelf: 'center',
    fontWeight: 'bold',
  },
  messageWrapper: {
    flexDirection: 'row',
    alignItems: 'flext-start',
    marginVertical: 5,
    Width: '85%', // Ensures the messages don't get too wide
    alignSelf: 'flex-start', // Default align for incoming messages
  },
  recordingdoctorContainer: {
    alignItems: 'center',
    marginBottom: 20,
    width: '90%',
  },
  recordingdoctorImage: {
    width: 120,
    height: 120,
    borderRadius: 60, // Make it circular
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#fff',
  },
  recordingdoctorName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(212, 119, 177, 0.96)', // Add text shadow for better contrast
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  recordingspecialization: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginVertical: 2,
    textShadowColor: 'rgba(37, 33, 36, 0.96)', // Add text shadow for better contrast
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  recordingCard: {
    width: '85%',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',

  },
  micIcon: {
    width: 24,
    height: 24,
    marginLeft: 10,  // Space between text and mic icon
    tintColor: '#03e3fc', // Adjust icon color if needed
  },
  micContainer: {
    position: "absolute",
    right: 5,
    bottom: 0,
    paddingTop: 20,
    marginTop: 25,  // Adds space between text and mic icon
  },
});

export default CampVideoConsultation;
