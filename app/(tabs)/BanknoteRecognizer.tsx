import React, { useState, useRef } from 'react';
import { View, Text, Button, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, Camera } from 'expo-camera';
import axios from 'axios';
import axiosRetry from 'axios-retry';
import * as Speech from 'expo-speech'; // Text-to-Speach

export default function CameraScreen() {
    const [facing, setFacing] = useState<CameraType>('back'); // BACK Camera State
    const [permission, requestPermission] = useCameraPermissions(); // Permission for using the Camera
    const [photoUri, setPhotoUri] = useState<string | null>(null); // CAPTURED PHOTO State
    const cameraRef = useRef<Camera | null>(null); // Ref for camera
    const [recognizedBanknote, setRecognizedBanknote] = useState(null); // Recognition State
    const [resultImage, setResultImage] = useState<string | null>(null); // Result image state
    const [loading, setLoading] = useState(false); // Loading State
    const [errorMessage, setErrorMessage] = useState<string | null>(null); // ErrorMessage State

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

    // Configure axios-retry
    axiosRetry(axios, {
        retries: 3, // Number of retries
        retryDelay: (retryCount) => { return retryCount * 1000 }, // Delay between retries in milliseconds,
        retryCondition: (error) => {return axiosRetry.isNetworkOrIdempotentRequestError(error)},
    });

    async function recognizeBanknote(photoUri: string) {
        if (!photoUri) return;

        setLoading(true);
        setErrorMessage(null); // Reset Error Message
    
        try {
            // Create a FormData object
            const formData = new FormData();
            formData.append('file', {
                uri: photoUri,         // URI of the captured photo
                type: 'image/jpeg',     // MIME type of the image
                name: 'photo.jpg',      // Filename for the file
            });
    
            // Axios POST request to the FastAPI backend
            const axiosResponse = await axios({
                method: 'POST',
                url: 'http://172.16.133.101:8000/recognize/',
                data: formData, // Send the formData
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                timeout: 5000,
            });
    
            //const recognizedBanknote = axiosResponse.data.recognized_banknote;
            const resultImage = `data:image/jpeg;base64,${axiosResponse.data.image}`;
            console.log(axiosResponse.data);
            setRecognizedBanknote(axiosResponse.data.recognized_banknote); // Update state with recognition result
            setResultImage(resultImage);

            if (axiosResponse.data.recognized_banknote) {
                const banknoteLabel = axiosResponse.data.recognized_banknote[0]?.label;
                speakRecognition(banknoteLabel); // Call the TTS function
            }

        } catch (error) {
            console.error("Error recognizing banknote:", error);
            setErrorMessage("Something went wrong, please try again.")
        }
        finally{
            setLoading(false)
        }
    }

    // Function to speak the recognition result
    const speakRecognition = (text: string) => {
    if (text) {
        Speech.speak(`Recognized banknote is: ${text}`, { pitch: 1.2, rate: 0.9, language: 'en' });
    } else {
        Speech.speak("No banknote detected.", { pitch: 1.2, rate: 0.9, language: 'en' });
    }
    };
    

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
                {resultImage ? <Image source={{ uri: resultImage }} style={styles.photo} /> : (photoUri && <Image source={{ uri: photoUri }} style={styles.photo} />)}
            </View>
            <Text style={styles.recognitionText}>
                {photoUri ?
                    (recognizedBanknote && recognizedBanknote.length > 0 ? `Recognized banknote is:\n ${recognizedBanknote[0]?.label}` : "No detection.")
                    : "No image taken yet."}
            </Text>

            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0000ff" />
                    <Text style={styles.loadingText}>Processing...</Text>
                </View>
            )}

            <Modal
                visible={!!errorMessage}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setErrorMessage(null)}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.errorMessage}>{errorMessage}</Text>
                        <TouchableOpacity style={styles.retryButton} onPress={() => setErrorMessage(null)}>
                            <Text style={styles.retryButtonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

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
    },
    // ----------------------------------------------- LOADING COMPONENTS STYLE -----------------------------------------------
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)', // Semi-transparent background
    },
    loadingText: {
        marginTop: 10,
        fontSize: 20,
        color: '#000',
    },
    // ----------------------------------------------- ERROR MESSAGE COMPONENTS STYLE -----------------------------------------------
    modalBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
    },
    modalContainer: {
        width: '80%',
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 10,
        alignItems: 'center',
    },
    errorMessage: {
        fontSize: 18,
        color: 'red',
        textAlign: 'center',
        marginBottom: 20,
    },
    retryButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#005f73',
        borderRadius: 5,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 18,
    },
});
