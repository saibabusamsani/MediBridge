import React from "react";
import { Button, StyleSheet, View } from "react-native";
import RNPrint from 'react-native-print';
import RNHTMLtoPDF from 'react-native-html-to-pdf';

const PrintScreen = () =>{

    const printPDF = async() =>{
      try {
        // Convert HTML to PDF
        const results = await RNHTMLtoPDF.convert({
          html: '<h1>Custom converted PDF Document</h1>',
          fileName: 'test',
          base64: true,
        });

        console.log('PDF created at:', results.filePath); // Log the file path for debugging

        // Print the PDF
        await RNPrint.print({ filePath: results.filePath });
        console.log('Printing initiated',results.filePath); // Log success message

      } catch (error) {
        console.error('Error during PDF creation or printing:', error); // Log any errors
        alert(`An error occurred: ${error.message}`); // Display an alert with the error message
      }
    }

    return (
        <View style={styles.container}>
          <Button onPress={printPDF} title="Print PDF" />
        </View>
      );

}

const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#F5FCFF',
    },
  });
export default PrintScreen;
