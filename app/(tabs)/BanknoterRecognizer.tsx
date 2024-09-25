import React, { useState, useRef } from 'react';
import { View, Button, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, Camera } from 'expo-camera';

export default function CameraScreen() {
    const [facing, setFacing] = useState<CameraType>('back');
    const [permission, requestPermission] = useCameraPermissions();
    const [photoUri, setPhotoUri] = useState<string | null>(null); // State for captured photo
    const cameraRef = useRef<Camera | null>(null); // Ref for camera

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.container}>
                <Text style={styles.message}>We need your permission to show the camera</Text>
                <Button onPress={requestPermission} title="Grant Permission" />
            </View>
        );
    }

    async function takePicture() {
        if (cameraRef.current) {
            const photo = await cameraRef.current.takePictureAsync();
            setPhotoUri(photo.uri); // Set the photo URI
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.note}> Take a photo of the banknote for recognition </Text>
            <View style={styles.cameraContainer}>
                <CameraView style={styles.camera} ref={cameraRef} facing={facing} />
            </View>
            <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.button} onPress={takePicture}>
                    <Text style={styles.buttonText}>Take a photo</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.photoContainer}>
                {photoUri && <Image source={{ uri: photoUri }} style={styles.photo} />}
            </View>
            <Text style={styles.recognitionText}>
                {photoUri ? "Recognized banknote is:\n 50 BGN" : "No photo taken yet."}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
    },
    note: {
        margin: 30,
        color: "black",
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
