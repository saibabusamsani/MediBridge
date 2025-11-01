import React from "react";

const PaymentFailed = () => {

    const translateY = useRef(new Animated.Value(1000)).current; 

    useEffect(() => {
        // Animate the view to slide up from bottom to center
        Animated.timing(translateY, {
            toValue: 0, // Move to the center (0 offset)
            duration: 1000, // Duration of the animation
            useNativeDriver: true, // Use native driver for better performance
        }).start();
    }, [translateY]);

    return(
        <View style={styles.container}>
        <Animated.View style={[styles.innerView, { transform: [{ translateY }] }]}>
            <Image source={require('../assets/check.png')} style={styles.imgIcon} />
            <Text style={styles.textStyle}>Payment Successful</Text>
        </Animated.View>
    </View>
    )
}
const styles = StyleSheet.create({

    container : {
        flex:1,
        width:'100%',
        height:'100%'
    },
    innerView : {
        width:'100%',
        height:'100%',
        alignItems:'center',
        justifyContent:'center'
    },
    imgIcon : {
        width:'43%',
        height:'20%'
    },
    textStyle : {
        fontSize:25,
        color:appColor,
        marginTop:20,
    }
}
)
export default PaymentFailed;