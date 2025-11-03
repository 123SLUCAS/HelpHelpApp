// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@AllObras';


export const saveAllObras = async (allObras) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(allObras));
    } catch (e) {
        console.error("Erro ao salvar todas as obras:", e);
    }
};

export const getAllObras = async () => {
    try {
        const storedData = await AsyncStorage.getItem(STORAGE_KEY);
        
        let data = storedData ? JSON.parse(storedData) : [];
        
        
        return data;
    } catch (e) {
        console.error("Erro ao ler todas as obras:", e);
        return []; 
    }
};

export const getObraById = async (id) => {
    const allObras = await getAllObras();
    return allObras.find(obra => obra.id === id) || null; 
};


export const updateObra = async (updatedObra) => {

    const allObras = await getAllObras();
    
    const index = allObras.findIndex(obra => obra.id === updatedObra.id);
    
    if (index !== -1) {
        allObras[index] = updatedObra;
        await saveAllObras(allObras);
        return true;
    }
    return false;
};