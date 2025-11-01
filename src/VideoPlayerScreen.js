import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  ActivityIndicator,
  Animated, Easing
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Image } from 'react-native-animatable';
import * as Animatable from 'react-native-animatable';

const languageVideos = {
  Telugu: 'https://leadwinner.com/ftp/maytelugu.m3u8',
  English: 'https://leadwinner.com/ftp/mayenglish.m3u8',
  Hindi: 'https://leadwinner.com/ftp/hindimay.m3u8',
  Tamil: 'https://leadwinner.com/ftp/maytamil.m3u8',
  Marathi: 'https://leadwinner.com/ftp/marathimay.m3u8',
  Bengali: 'https://leadwinner.com/ftp/maybengali.m3u8',
  Gujarathi: 'https://leadwinner.com/ftp/gujarathimay.m3u8',
  Malayalam: 'https://leadwinner.com/ftp/maymalayalam.m3u8',
  Kannada: 'https://leadwinner.com/ftp/maykannada.m3u8',
  French: 'https://leadwinner.com/ftp/mayfrench.m3u8',
  Spanish: 'https://leadwinner.com/ftp/mayspanish.m3u8',
};

const VideoPlayerScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const nextScreen = route.params?.nextScreen || 'HomePage2';
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const languages = Object.keys(languageVideos);
  const [selectedVideo, setSelectedVideo] = useState(languageVideos.Telugu);
  
  const [selectedLanguage, setSelectedLanguage] = useState('Telugu');
  const videoFadeAnim = useRef(new Animated.Value(1)).current;


  const [loading, setLoading] = useState(true);

  const handleSkip = () => navigation.replace(nextScreen);
  const handleLanguageSelect = (lang) => {
    // Fade out video
    Animated.timing(videoFadeAnim, {
      toValue: 0,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setSelectedLanguage(lang);
      setSelectedVideo(languageVideos[lang]);
      setLoading(true);
  
      // Fade in after video URL is set
      Animated.timing(videoFadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };
  

  const videoHtml = `
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <style>
        body, html {
          margin: 0;
          padding: 0;
          height: 100%;
          background-color: black;
        }
        video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      </style>
    </head>
    <body style="margin:0;background:black;">
      <video 
      autoplay 
      playsinline 
      preload="auto" 
      poster="https://leadwinner.com/ftp/thumbnail.jpg"
      onplay="window.ReactNativeWebView.postMessage('playing')"
      onended="window.ReactNativeWebView.postMessage('done')">
        <source src="${selectedVideo}" type="application/x-mpegURL" />
        Your browser does not support the video tag.
      </video>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      {/* {loading && (
        <View style={styles.spinnerContainer}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      )} */}
      {loading && (
  <View style={styles.spinnerContainer}>
    <Image
      source={{ uri: 'https://leadwinner.com/ftp/thumbnail.jpg' }}
      style={styles.fallbackThumbnail}
      resizeMode="cover"
    />
    <ActivityIndicator size="large" color="#000" style={{ position: 'absolute' }} />
  </View>
)}
<Animated.View style={[styles.webViewWrapper, { opacity: videoFadeAnim }]}>

      <WebView
        originWhitelist={['*']}
        source={{ html: videoHtml }}
        onLoadStart={() => setLoading(true)}
        //onLoad={() => setLoading(false)}
        //onLoadEnd={() => setLoading(false)}
        onMessage={(event) => {
          if (event.nativeEvent.data === 'playing') {
            setLoading(false);
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start();
          }
          if (event.nativeEvent.data === 'done') {
            navigation.replace(nextScreen);
          }
        }}
        style={styles.webView}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        javaScriptEnabled
      />
      </Animated.View>

      {/* Animated Overlay */}
      <Animated.View pointerEvents="none" style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.Image
          source={{ uri: 'https://leadwinner.com/ftp/thumbnail.jpg' }}
          style={styles.fallbackThumbnail}
          resizeMode="cover"
        />
        <ActivityIndicator size="large" color="#000" style={styles.activityIndicator} />
      </Animated.View>

      <View style={styles.bottomBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.languageScroll}>
          {languages.map((lang, index) => {
  const isSelected = selectedLanguage === lang;
  return (
    <Animatable.View
      key={index}
      animation={isSelected ? 'pulse' : undefined}
      duration={500}
      style={[
        styles.languageButtonWrapper,
        isSelected && styles.languageButtonSelected,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.languageButton,
          isSelected && styles.languageButtonSelected,
        ]}
        onPress={() => handleLanguageSelect(lang)}
      >
        <Text
          style={[
            styles.languageText,
            isSelected && styles.languageTextSelected,
          ]}
        >
          {lang}
        </Text>
      </TouchableOpacity>
    </Animatable.View>
  );
})}

        </ScrollView>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default VideoPlayerScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webView: {
    flex: 1,
  },
  spinnerContainer: {
    //...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    //backgroundColor: '#f0e9e9',
    zIndex: 10,
  },
  skipButton: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    backgroundColor: '#d1e7ed',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    zIndex: 100,
  },
  skipText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 20,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 40,
    paddingLeft: 40,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 100,
  },
  languageScroll: {
    flexGrow: 0,
  },
  languageButton: {
    backgroundColor: '#d1e7ed',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginRight: 8,
  },
  languageText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  fallbackThumbnail: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  languageButtonSelected: {
    backgroundColor: '#005f73', // darker shade to highlight
  },
  
  languageTextSelected: {
    color: '#ffffff', // make text white for contrast
  },
  languageButtonWrapper: {
    borderRadius: 20,
    marginRight: 8,
  },
  
  languageButton: {
    backgroundColor: '#d1e7ed',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  
  languageButtonSelected: {
    backgroundColor: '#005f73',
  },
  
  languageText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  
  languageTextSelected: {
    color: '#ffffff',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    zIndex: 100,
  },
  activityIndicator: {
    position: 'absolute',
  },
  webViewWrapper: {
    flex: 1,
  },  
  
});
