import React from 'react';
import { View, Image, StyleSheet, SafeAreaView, TouchableOpacity, Alert, Text } from 'react-native';
import { deletePhotoFromGalleryStorage } from '../utils/PhotoStorage'; 


export default function PhotoViewerScreen({ route, navigation }) {
    const { uri, obraId, onDelete } = route.params; 

    const handleDelete = () => {
        Alert.alert(
            "Confirmar Exclusão",
            "Deseja apagar esta foto permanentemente? Esta ação é irreversível.",
            [
                { text: "Cancelar", style: "cancel" },
                { 
                    text: "APAGAR", 
                    style: "destructive", 
                    onPress: async () => {
                        try {
                            await deletePhotoFromGalleryStorage(obraId, { uri });
                            
                            if (onDelete) {
                                await onDelete(); 
                            }
                            
                            navigation.goBack();
                            Alert.alert("Sucesso", "Foto removida.");

                        } catch (e) {
                            Alert.alert("Erro de Exclusão", e.message || "Não foi possível remover a foto.");
                            console.error("Erro ao deletar em PhotoViewer:", e);
                        }
                    } 
                }
            ]
        );
    };

    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity onPress={handleDelete} style={{ marginRight: 15 }}>
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>APAGAR FOTO</Text>
                </TouchableOpacity>
            ), 
            title: 'Visualizar Foto'
        });
    }, [navigation, handleDelete]);

    return (
        <SafeAreaView style={styles.container}>
            <Image source={{ uri }} style={styles.image} resizeMode="contain" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});