import React, { useState, useRef } from 'react';
import { View, Text, Button, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, Camera } from 'expo-camera';
import axios from 'axios';

export default function CameraScreen() {
    const [facing, setFacing] = useState<CameraType>('back'); // BACK Camera State
    const [permission, requestPermission] = useCameraPermissions(); // Permission for using the Camera
    const [photoUri, setPhotoUri] = useState<string | null>(null); // CAPTURED PHOTO State
    const cameraRef = useRef<Camera | null>(null); // Ref for camera
    const [recognizedBanknote, setRecognizedBanknote] = useState(null); // Recognition State

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.permissionContainer}>
                <View style={styles.messageBox}>
                    <Text style={styles.message}>Needs permission to use the camera</Text>
                </View>
                <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
                    <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    async function takePhoto() {
        if (cameraRef.current) {
            const photo = await cameraRef.current.takePictureAsync();
            setPhotoUri(photo.uri); // Set the photo URI
            await recognizeBanknote(photo.uri); // Call the Recognition function
        }
    }

    async function recognizeBanknote(photoUri : string) {
        if (!photoUri) return;
        
        const response = await fetch(photoUri);
        const blob = await response.blob(); // Convert the URI to Blob

        const formData = new FormData();
        formData.append('file', blob, 'photo.jpg'); // Add blob to FormData with a filename
    
        try {
            const response = await axios.post('http://172.16.133.101:8000/recognize/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
    
            const recognizedBanknote = response.data.recognized_banknote;
            console.log(recognizedBanknote);
            setRecognizedBanknote(recognizedBanknote); // Update state with the recognition result
            // Handle/display recognized banknote information here
        } catch (error) {
            console.error("Error recognizing banknote:", error);
        }

    }
    

    return (
        <View style={styles.container}>
            <Text style={styles.note}> Take a photo of the banknote for recognition </Text>
            <View style={styles.cameraContainer}>
                <CameraView style={styles.camera} ref={cameraRef} facing={facing} />
            </View>
            <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.button} onPress={takePhoto}>
                    <Text style={styles.buttonText}>{photoUri ? "Retake a photo" : "Take a photo"}</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.photoContainer}>
                {photoUri && <Image source={{ uri: photoUri }} style={styles.photo} />}
            </View>
            <Text style={styles.recognitionText}>
                {recognizedBanknote ? `Recognized banknote is:\n ${recognizedBanknote[0].label}` : "No photo taken yet."}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#89CFF0',
        alignItems: 'center',
    },
    // ----------------------------------------------- PERMISSION COMPONENTS STYLE -----------------------------------------------
    permissionContainer: {
        flex: 1,
        justifyContent: 'center', // Center the content vertically
        alignItems: 'center', // Center the content horizontally
        backgroundColor: '#89CFF0',
    },
    messageBox: {
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        padding: 15,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5, // For Android shadow
    },
    message: {
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '600',
        color: '#333',
    },
    permissionButton: {
        backgroundColor: '#007bff', // Blue background color
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5, // Android shadow
        marginTop: 10,
    },
    permissionButtonText: {
        fontSize: 20,
        color: '#fff', // White text
        fontWeight: 'bold',
        textAlign: 'center',
    },
    // ----------------------------------------------- BANKNOTE RECOGNIZER COMPONENTS STYLE -----------------------------------------------
    note: {
        margin: 30,
        marginTop: 40,
        color: "#fff",
        fontSize: 30,
        fontWeight: "bold",
        textAlign: 'center'
    },
    cameraContainer: {
        flex: 0.4, // Adjust this value as needed (0.7 means 70% of the height)
        width: '100%', // Full width
        padding: 30,
        paddingTop: 0,
        paddingBottom: 10
    },
    camera: {
        flex: 1,
    },
    buttonContainer: {
        flex: 0.2, // Adjust this value as needed (0.2 means 20% of the height)
        width: '100%', // Full width
        justifyContent: 'center', // Center the button vertically
        alignItems: 'center', // Center the button horizontally
        backgroundColor: 'transparent', // Background color for the button container
    },
    button: {
        width: '75%', // Adjust button width as needed
        borderRadius: 4,
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#005f73', // Button color
        marginVertical: 5, // Space between buttons
    },
    buttonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    photoContainer: {
        flex: 0.4, // Adjust space for the photo display
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
        paddingTop: 10,
    },
    photo: {
        width: '100%', // Adjust width as needed
        height: '100%', // Adjust height as needed
    },
    recognitionText: {
        color: "green",
        fontSize: 30,
        fontWeight: "bold",
        marginBottom: 30,
        textAlign: "center"
    }
});
