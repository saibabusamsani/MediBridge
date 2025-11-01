import React, { useCallback, useEffect, useRef } from "react";
import { Dimensions, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { appColor } from "../assets/colors";
import { p, w,h,px } from "../checkList/responsive";

const Patientcard = React.memo(({ item, onReconsult, editingCardId, setEditingCardId, barCodeMap, setBarCodeMap }) => {

  const debounceRef = useRef(null);
  const inputRef = useRef(null);

  const handleChangeText = (text) => {
  if (debounceRef.current) clearTimeout(debounceRef.current);
  debounceRef.current = setTimeout(() => {
    setBarCodeMap((prev) => ({ ...prev, [item.id]: text }));
  }, 500);
};


  const onPress = useCallback(() => {
    onReconsult(item);
  }, [item, onReconsult]);

const handleSave = () => {
  setEditingCardId(null);
};
const handleEdit=(id)=>{
   setEditingCardId(id)
}

 useEffect(() => {
    if (editingCardId === item.id) {
      const timeout = setTimeout(() => {
        inputRef.current?.focus();
      }, 100); 
      return () => clearTimeout(timeout);
    }
  }, [editingCardId, item.id]); 

  return (
    <TouchableOpacity onPress={onPress}>
      <View style={styles.card}>
        <View style={styles.innerCard}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Order ID </Text>
            <Text style={styles.colon}>: </Text>
            <Text style={styles.itemTitle}>{item.mediBuddyOrderId}</Text>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Patient Name </Text>
            <Text style={styles.colon}>: </Text>
            <Text style={styles.itemTitle}>{item.mediBuddyPatientName}</Text>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Age </Text>
            <Text style={styles.colon}>: </Text>
            <Text style={styles.itemTitle}>{item.mediBuddyPatientAge}</Text>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Gender </Text>
            <Text style={styles.colon}>: </Text>
            <Text style={styles.itemTitle}>{item.mediBuddyPatientGender}</Text>
          </View>
          {
            editingCardId===item.id&&
                    <View style={{flexDirection:"row",width:"95%",alignItems:"center",gap:"3%"}}>
                <TextInput
                   ref={inputRef}
                  style={{
                    borderWidth: 1,
                    width: "70%",
                    borderRadius: 5,
                    height: h(4),
                    borderColor: appColor,
                    paddingVertical: 0,
                    ...px(2),
                  }}
                  defaultValue={barCodeMap[item.id] || ""}
                  onChangeText={handleChangeText}
                />

                      <TouchableOpacity style={{backgroundColor:"rgba(20, 124, 172, 1)",...p(1),...px(2),borderRadius:5}} onPress={handleSave}>
                          <Text style={{color:"white",fontWeight:600}}>Save</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={()=>setEditingCardId(null)}>
                          <Text style={{fontWeight:600,color:"red"}}>Cancel</Text>
                      </TouchableOpacity>
                      

                    </View>
          }
          <TouchableOpacity style={{position:"absolute",top:"5%",right:"5%"}} onPress={() => handleEdit(item.id)}>
            <Image source={require("../assets/edit.png")} style={{height:w(6),width:w(6)}}/>
          </TouchableOpacity>
         
        </View>

      </View>
    </TouchableOpacity>
  );
});
export default Patientcard;

const styles=StyleSheet.create({
     card: {
            borderRadius: 8,
            borderColor: appColor,
            borderWidth: 2,
            elevation: 3,
            alignItems: 'center',
            justifyContent: 'center',
            shadowOffset: { width: 1, height: 1 },
            shadowColor: 'black',
            shadowOpacity: 0.3,
            width: Dimensions.get('window').width - 50,
            backgroundColor: appColor,
            marginTop: '5%',
        },
        innerCard: {
            margin: '2%',
            backgroundColor: 'white',
            borderTopLeftRadius: 30,
            borderBottomRightRadius: 30,
            ...p(3),
            alignItems: 'center',
            justifyContent: 'center',
          
           
          
        },
        titleContainer: {
            flexDirection: 'row',
            marginBottom: 10,
            width: '100%',
        },
        title: {
            fontSize: 15,
            fontWeight: 'bold',
            width: '40%',
            color: 'black',
            marginStart: '2%',
        },
        colon: {
            width: '8%',
            color: 'black',
        },
        itemTitle: {
            fontSize: 13,
            marginLeft: 4,
            width: '50%',
            color: 'black',
        },
})