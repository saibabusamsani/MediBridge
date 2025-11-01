import React from 'react';
import {
  Modal,
  View,
  TouchableWithoutFeedback,
  StyleSheet,
  Animated,
  Dimensions,
  Text,
} from 'react-native';
import { h, s, w } from '../checkList/responsive';
import QRCode from 'react-native-qrcode-svg';


const QRModal = ({ open, onClose,patientId}) => {
  return (
      <Modal
          visible={open}
          animationType="slide"
          transparent
          onRequestClose={onClose}
      >
          <TouchableWithoutFeedback onPress={onClose}>
              <View style={styles.overlay}>
                  <TouchableWithoutFeedback>
                      <Animated.View style={styles.modalContent}>

                          <View style={styles.qrContainer}>
                              <QRCode value={patientId} size={250} color="rgba(23, 100, 96, 1)" />
                              <Text style={styles.text}>Scan this QR code</Text>
                          </View>
                      </Animated.View>
                  </TouchableWithoutFeedback>
              </View>
          </TouchableWithoutFeedback>
      </Modal>
  );
};

export default QRModal;

const styles = StyleSheet.create({
  overlay: {
    flex:1,
    backgroundColor: 'rgba(37, 32, 32, 0.4)',
    justifyContent: "center",
    alignItems:"center"
  },
  modalContent: {
    backgroundColor: 'red',
    elevation: 5,
    height:h(70),
    width:w(80),
    backgroundColor:"white",
    justifyContent:"center",
    alignItems:"center"
    
  },
  text:{
    color:"rgba(23, 100, 96, 1)",
    fontWeight:600,
    fontSize:s(3)
  },
  qrContainer:{
    justifyContent:"center",
    alignItems:'center',
    gap:"10%"
  }

});
