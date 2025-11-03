import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, Dimensions, Alert, ScrollView, SafeAreaView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {
  movePhotoToPermanentStorage,
  savePhotoToGalleryStorage,
  loadPhotosFromGalleryStorage
} from '../utils/PhotoStorage';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3 - 10;

export default function TaskGalleryScreen({ route, navigation }) {
  const { obraId } = route.params;
  const [photos, setPhotos] = useState([]);

  const loadGalleryPhotos = useCallback(async () => {
    try {
      const loadedPhotos = await loadPhotosFromGalleryStorage(obraId);
      setPhotos(loadedPhotos);
    } catch (e) {
      console.error("Erro ao carregar fotos da galeria:", e);
    }
  }, [obraId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadGalleryPhotos);
    return unsubscribe;
  }, [navigation, loadGalleryPhotos]);

  const handleCapturePhoto = useCallback(async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    if (cameraStatus !== 'granted') {
      Alert.alert("Permissão Necessária", "Precisamos de permissão para acessar a câmera para tirar fotos.");
      return;
    }

    try {
      let result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.5,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const tempUri = result.assets[0].uri;
        const { uri: permanentUri, taskDescription } = await movePhotoToPermanentStorage(tempUri, obraId);

        const newPhoto = {
          uri: permanentUri,
          taskDescription: taskDescription
        };

        setPhotos(prevPhotos => [...prevPhotos, newPhoto]);
        await savePhotoToGalleryStorage(obraId, newPhoto);

        Alert.alert("Sucesso", "Foto salva na galeria da obra!");
      }
    } catch (e) {
      console.error("Erro ao capturar ou salvar foto:", e);
      Alert.alert("Erro", e.message || "Ocorreu um problema ao tentar tirar ou salvar a foto.");
    }
  }, [obraId]);

  React.useLayoutEffect(() => {
    const obraNome = route.params.obraNome || 'Obra';
    navigation.setOptions({
      title: `Galeria da Obra: ${obraNome}`,
    });
  }, [navigation, route.params.obraNome]);

  const renderPhoto = ({ item }) => (
    <View style={styles.photoContainer}>
      <TouchableOpacity
        onPress={() => navigation.navigate('PhotoViewer', {
          uri: item.uri,
          onDelete: loadGalleryPhotos,
          obraId: obraId
        })}
        style={styles.photo}
      >
        <Image
          source={{ uri: item.uri }}
          style={styles.photo}
          resizeMode="cover"
        />
      </TouchableOpacity>
      <View style={styles.taskIndicator}>
        <Text style={styles.taskIndicatorText}>{item.taskDescription}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View>
          <TouchableOpacity style={styles.cameraButton} onPress={handleCapturePhoto}>
            <Text style={styles.cameraButtonText}>TIRAR NOVA FOTO DA OBRA</Text>
          </TouchableOpacity>
          <Text style={styles.galleryHeader}>Total de Fotos: {photos.length}</Text>
        </View>

        {photos.length > 0 ? (
          <FlatList
            data={photos}
            renderItem={renderPhoto}
            keyExtractor={(item, index) => item.uri + index}
            numColumns={3}
            scrollEnabled={false}
            contentContainerStyle={styles.list}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhuma foto na galeria.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 10,
  },
  cameraButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  cameraButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  galleryHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  list: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  photoContainer: {
    margin: 5,
    width: ITEM_SIZE,
  },
  photo: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: 8,
  },
  taskIndicator: {
    marginTop: 4,
    alignItems: 'center',
  },
  taskIndicatorText: {
    fontSize: 12,
    color: '#333',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});
