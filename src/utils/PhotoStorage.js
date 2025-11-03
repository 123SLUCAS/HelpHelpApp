import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const GALLERY_STORAGE_KEY = (obraId) => `@GalleryPhotos:${obraId}`;

export const movePhotoToPermanentStorage = async (uri, obraId) => {
    const folderUri = FileSystem.documentDirectory + `obra_photos_${obraId}/`; 
    
    try {
        const dirInfo = await FileSystem.getInfoAsync(folderUri);
        if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(folderUri, { intermediates: true }); 
        }
    } catch (e) {
        console.warn("Could not ensure directory exists:", e);
    }

    const newFileName = `galeria-${obraId}-${Date.now()}.jpg`;
    const newFileUri = folderUri + newFileName;

    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (!fileInfo.exists) {
        throw new Error("Arquivo de foto temporário não encontrado.");
    }

    await FileSystem.moveAsync({
        from: uri,
        to: newFileUri,
    });
    
    return { 
        uri: newFileUri,
        taskDescription: 'Galeria Geral' 
    };
};

export const savePhotoToGalleryStorage = async (obraId, newPhoto) => {
    const key = GALLERY_STORAGE_KEY(obraId);
    try {
        const storedPhotos = await AsyncStorage.getItem(key);
        const existingPhotos = storedPhotos ? JSON.parse(storedPhotos) : [];
        
        const updatedPhotos = [...existingPhotos, newPhoto];

        await AsyncStorage.setItem(key, JSON.stringify(updatedPhotos));
        
    } catch (e) {
        console.error("Erro ao salvar foto na Galeria Storage:", e);
        throw new Error("Não foi possível salvar a foto no armazenamento local.");
    }
};

export const deletePhotoFromGalleryStorage = async (obraId, photoToDelete) => {
    const key = GALLERY_STORAGE_KEY(obraId);
    try {
        await FileSystem.deleteAsync(photoToDelete.uri, { idempotent: true });

        const storedPhotos = await AsyncStorage.getItem(key);
        const existingPhotos = storedPhotos ? JSON.parse(storedPhotos) : [];
        
        const updatedPhotos = existingPhotos.filter(p => p.uri !== photoToDelete.uri);

        await AsyncStorage.setItem(key, JSON.stringify(updatedPhotos));
        
    } catch (e) {
        console.error("Erro ao deletar foto da Galeria Storage:", e);
        throw new Error("Não foi possível remover a foto do armazenamento local.");
    }
};

export const loadPhotosFromGalleryStorage = async (obraId) => {
    const key = GALLERY_STORAGE_KEY(obraId);
    try {
        const storedPhotos = await AsyncStorage.getItem(key);
        return storedPhotos ? JSON.parse(storedPhotos) : [];
    } catch (e) {
        console.error("Erro ao carregar fotos da galeria:", e);
        return [];
    }
}