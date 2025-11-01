import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ImageBackground,
  Animated,
} from 'react-native';
import Tts from 'react-native-tts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import checkNetworkConnectivity from '../utils/NetworkUtils';
import requestBluetooth from '../utils/BluetoothUtils';
import LinearGradient from 'react-native-linear-gradient';
import { circle, h, ml, mr, mt, p, pl, s, w } from './responsive';
import Snackbar from 'react-native-snackbar';
import StatusIndicator from './StatusIndicator';
import { t } from 'i18next';


const statusIcons = {
  success: require('../assets/verify.png'),
  pending: require('../assets/wrong.png'),
  loading:require("../assets/loading1.png")
};

const CheckList = () => {
  const navigation = useNavigation();

  const [cameraState, setCameraState] = useState({
    imgPath: '',
    base64Image:"",
    takeCamera:false,
  });

const opacityRefs = useRef({});

const [blinking, setBlinking] = useState(false);

  


  const [checklistItems, setChecklistItems] = useState([
    { key: 'wifi', label: t('internet_connection'), icon: require('../assets/wifi-1.png'), status: 'loading' },
    { key: 'bluetooth', label: t('blutooth_enabled'), icon: require('../assets/bluetooth.png'), status: 'loading' },
    { key: 'sound', label: t('sound_checking'), icon: require('../assets/sound.png'), status: 'loading' },
    { key: 'camera', label: t('camera_checking'), icon: require('../assets/camera1.png'), status: 'loading' },
  ])

  useFocusEffect(
    useCallback(() => {
      const fetchImage = async () => {
        const img = await AsyncStorage.getItem('capturedImage');
        const base64Image = await AsyncStorage.getItem('capturedImageBase64');
        if (img) {
          setCameraState(
            {
            imgPath: `file://${img}`,
            base64Image,
            takeCamera:false
          });

          setChecklistItems((prev) =>
            prev.map((item) =>
              item.key === 'camera'
                ? {
                    ...item,
                    status: 'success',
                  }
                : item
            )
          );
          
          await AsyncStorage.removeItem('capturedImage');
          await AsyncStorage.removeItem('capturedImageBase64');
        }
      };
      fetchImage();
    }, [])
  );

  const checkSoundWorking = async () => {
    return new Promise((resolve) => {
      Tts.stop();
      setTimeout(() => {
        Alert.alert(
          'Sound Check',
          'Did you hear the sound?',
          [
            { text: 'No', onPress: () => resolve(false), style: 'cancel' },
            { text: 'Yes', onPress: () => resolve(true) },
          ],
          { cancelable: false }
        );
      }, 1000);
      Tts.speak('Did you hear the sound?');
    });
  };

  const checkAndUpdateItem = async (key) => {
    let status = 'pending';
    if (key === 'wifi') {
      status = (await checkNetworkConnectivity()) ? 'success' : 'pending';

    } else if (key === 'bluetooth') {
      status = (await requestBluetooth()) ? 'success' : 'pending';
    } else if (key === 'sound') {
      status = (await checkSoundWorking()) ? 'success' : 'pending';
    }
    else if(key==='camera')
    {
      setCameraState((prev)=>{
        return({
          ...prev,
          takeCamera:true
        })
      })
    }

    setChecklistItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, status } : item))
    );
    
  };

  const runChecklist = async () => {
    setChecklistItems((prev) =>
      prev.map((item) => ({ ...item, status: 'loading' }))
    );
    setCameraState({ cameraBtn: 'Take Picture', imgPath: '' });

    setCameraState(prev => ({
    ...prev,
    enableTrail: true,
    imgPath: '',
    takeCamera: false
  }))

    const keys = ['wifi', 'bluetooth', 'sound','camera'];
    for (let key of keys) {
      await checkAndUpdateItem(key);
      await new Promise((res) => setTimeout(res, 1000));
    }
  };




  useEffect(() => {
    runChecklist();
  }, []);

  const handleCamera = () => navigation.navigate('FaceDetection');
const isAllConnected = () => checklistItems.every(item => item.status === 'success');

const handleTrail = () => {
  const allOk = isAllConnected();

  if (!allOk) {
    startBlink();
    Snackbar.show({
      text: 'Incomplete checklist please refresh to try again',
      duration: Snackbar.LENGTH_SHORT,
      backgroundColor: 'red',
      textColor: 'white',
    });
    return;
  }

  navigation.navigate('SensorVitalsDemo', {
    capturedImage: cameraState.base64Image,
  });
};


const startBlink = () => {
  setBlinking(true);

  checklistItems.forEach((item) => {
    if (item.status === 'pending') {
      if (!opacityRefs.current[item.key]) {
        opacityRefs.current[item.key] = new Animated.Value(1); 
      }
      opacityRefs.current[item.key].stopAnimation();

      const blinkAnim = Animated.loop(
        Animated.sequence([
          Animated.timing(opacityRefs.current[item.key], {
            toValue: 0.3, 
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(opacityRefs.current[item.key], {
            toValue: 1, 
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );

   
      blinkAnim.start();
      setTimeout(() => {
        blinkAnim.stop();
        opacityRefs.current[item.key].setValue(1); 
        setBlinking(false);
      }, 3000);
    }
  });
};







  return (
    <ImageBackground source={require('../assets/homeBack.jpg')} style={styles.background} >
     
      <View style={styles.container}>
        <View style={{backgroundColor:"white",justifyContent:"center",alignItems:"center",height:h(8),width:w(40),borderRadius:10}}>
          <Image source={require("../assets/reach_icon.png")} style={{height:h(7),width:h(20),...mt(2)}}/>
        </View>
        <Text style={styles.title}>{t("checklist_title")}</Text>
        <View style={{gap:"5%",height:h(26),...mt(2)}}>
          {checklistItems.map((item, id) => (

            <Animated.View
              key={id}
              style={{
                opacity:
                  checklistItems[id].status === 'pending'
                    ? (opacityRefs.current[item.key] || new Animated.Value(1))
                    : 1,
              }}
            >


              <LinearGradient colors={["#449BB9", "#1F4653"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.itemRow} >
                <Image source={item.icon} style={styles.icon} />
                <Text style={styles.itemText}>{item.label}</Text>

                <StatusIndicator source={statusIcons[item.status]} status={item.status} />
              </LinearGradient>
            </Animated.View>

          ))}
        </View>

        
        
        
    
       
         
        
          {!cameraState.takeCamera&&cameraState.imgPath && 
          (

            <View>
                  <View style={{alignItems:"center"}}>
              <Image
                source={{ uri: cameraState.imgPath }}
                style={{ width: h(25), height: w(40), transform: [{ rotate: '0deg' }],borderRadius:10 ,borderWidth:1,borderColor:"white"}}
              />
                </View>
                   <View style={{flexDirection:"row",gap:"7%",justifyContent:"space-between",alignItems:"center",...mt(7),width:w(70)}}>
                
                  <TouchableOpacity onPress={handleCamera}>
                    <LinearGradient colors={["#449BB9", "#1F4653"]} style={styles.retake} >
                      <Image source={require("../assets/camera3.png")} style={{height:h(2.5),width:w(5)}}/>
                      <Text style={{color:"white",letterSpacing:2,fontSize:s(1.5),fontWeight:600}}>{t("retake")}</Text>

                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleTrail} >
                    <LinearGradient colors={isAllConnected()?["#449BB9", "#1F4653"]:["rgb(255, 61, 61)","rgb(217, 91, 91)"]} style={styles.trail} >
                   
                    <Text style={{color:"white",letterSpacing:2,fontWeight:600,fontSize:s(1.5),...ml(7)}}>{t("trial")}</Text>
                    <View style={{borderLeftWidth:1,borderLeftColor:"white",height:h(4),borderRadius:5,justifyContent:"center",flex:.7,alignItems:"center"}}>
                      <Image source={require("../assets/fast-forward.png")} style={{height:h(2.5),width:w(5),tintColor:"white"}}/>
                    </View>
                    </LinearGradient>
                  </TouchableOpacity>
                  </View>

                </View>

              
          )}

          
           {cameraState.takeCamera&& (
            <TouchableOpacity onPress={handleCamera}>
              <LinearGradient  style={styles.cameraBtn} colors={['#55C2Dc', '#265A7F']}>
                <Image source={require('../assets/camera3.png')} style={{ height: h(6), width: w(12) }} />

              </LinearGradient>

            </TouchableOpacity>
           
          )}
     
      </View>
      <View style={{justifyContent:"center",alignItems:"center"}}>

      <TouchableOpacity style={{...mt(3)}} onPress={runChecklist}>
        <Image source={require("../assets/refresh.png")} style={{height:h(7),width:h(7)}}/>
      </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
        flex: 1,
        flexDirection:"column",
        backgroundColor:"rgb(215, 249, 247)"
        
  },
  container: {
    alignItems:"center",
    ...mt(7),
    gap:"2%"
  },
  title: {
    fontSize: s(2.2),
    fontWeight: 'bold',
    textAlign: 'center',
    color:"#265a75",
    letterSpacing:1,
    ...mt(4)
  
  },
  itemRow: {
    width:w(70),
    flexDirection: 'row',
    alignItems: 'center',
    ...p(2),
    justifyContent: 'space-between',
    borderRadius:15,
    borderWidth:1,
    borderColor:"white",
    ...pl(4)
   
  },
  icon: {
    width: w(5),
    height:h(2.5),
    ...mr(3),
    tintColor:"white"
  },
  itemText: {
    flex: 1,
    fontSize: s(1.5),
    color: '#333',
    color:"white",
    letterSpacing:1
  },
  statusIcon: {
    width: w(5),
    height: h(2.5),
  },

  footer: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  cameraBtn:{
   ...circle(28),
    justifyContent:"center",
    alignItems:"center",
    borderColor:"rgb(48, 47, 47)",
    borderWidth:2,
    ...mt(8)

  },
  retake:{
    flexDirection:"row",
  
    borderWidth:1,
    borderColor:"white",
    justifyContent:"center",
    alignItems:"center",
    gap:"10%",
    borderRadius:15,
    height:h(4),
    
  },
  trail:{
      flexDirection:"row",
    borderWidth:1,
    borderColor:"white",
    justifyContent:"space-between",
    alignItems:"center",
    borderRadius:15,
    height:h(4),
    width:w(30),
    gap:"5%",
    
    
  }
});

export default CheckList;
