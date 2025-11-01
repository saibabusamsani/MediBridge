import { View, Text, Image, StyleSheet } from 'react-native'
import React from 'react'
import { appColor } from '../assets/colors'
import { h, s, w } from '../checkList/responsive'

const BackgroundImage = () => {
   return(
           <View style={styles.container}>
            <View style={styles.imageContainer}>
              <Image style={styles.image} source={require('../assets/doctor-visit.png')}/>
              <Text style={styles.text}>CHECK YOUR VITALS </Text>
            </View>
          </View>
      )
}

export default BackgroundImage;
const styles=StyleSheet.create({
    container: {
        width: w(100),
        height: h(70),
        alignItems: 'center',
        justifyContent: 'center',
    },
    imageContainer:{
        width: '60%',
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image:{
        width: '100%', 
        height: '100%',
        resizeMode: 'contain' 
    },
    text:{
        color: appColor,
        fontSize:s(2.5),
        fontWeight: 'bold',
        marginTop: 25,
        textAlign: 'center',
        letterSpacing:1
    }
})