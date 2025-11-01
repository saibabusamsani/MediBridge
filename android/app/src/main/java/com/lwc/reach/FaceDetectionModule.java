package com.lwc.reach;
import androidx.annotation.NonNull;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;

import android.graphics.Bitmap;
import android.net.Uri;
import java.io.File;
import java.io.IOException;
import java.util.List;

public class FaceDetectionModule extends ReactContextBaseJavaModule {
    public FaceDetectionModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @NonNull
    @Override
    public String getName() {
        return "FaceDetection";
    }

    @ReactMethod
    public void detectFaces(String imagePath, Promise promise) {
        try {
            InputImage image = InputImage.fromFilePath(getReactApplicationContext(), Uri.fromFile(new File(imagePath)));

            // Configure Face Detection
            FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                    .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                    .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
                    .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL)
                    .build();

            FaceDetector detector = FaceDetection.getClient(options);

            detector.process(image)
                    .addOnSuccessListener(faces -> {
                        // Process the detected faces
                        promise.resolve(faces.size());
                    })
                    .addOnFailureListener(e -> {
                        promise.reject("FACE_DETECTION_FAILED", e.getMessage());
                    });
        } catch (IOException e) {
            promise.reject("IMAGE_PROCESSING_ERROR", e.getMessage());
        }
    }
}
