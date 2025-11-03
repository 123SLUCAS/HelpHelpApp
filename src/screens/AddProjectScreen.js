import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native'; 

export default function AddProjectScreen() {
    const navigation = useNavigation();
    const [nomeObra, setNomeObra] = useState('');
    const [cliente, setCliente] = useState('');
    const [descricao, setDescricao] = useState(''); 

    const generateUniqueId = () => `obra-${Date.now()}`;

    const handleSaveProject = async () => {
        if (!nomeObra || !cliente || !descricao) {
            Alert.alert("Erro de Cadastro", "Por favor, preencha o Nome da Obra, o Cliente e a Descrição.");
            return;
        }

        const newProject = {
            id: generateUniqueId(),
            nome: nomeObra,
            cliente: cliente,
            status: 'Aguardando Início', 
            tarefas: [], 
        };

        try {
            const storedAllObras = await AsyncStorage.getItem('@AllObras');
            const allObras = storedAllObras ? JSON.parse(storedAllObras) : [];

            const updatedObras = [newProject, ...allObras];

            await AsyncStorage.setItem('@AllObras', JSON.stringify(updatedObras));

            Alert.alert("Sucesso", `Obra "${nomeObra}" cadastrada com sucesso!`);
            
            navigation.navigate('Home'); 
            
        } catch (e) {
            console.error("Erro ao salvar o novo projeto:", e);
            Alert.alert("Erro", "Não foi possível salvar a obra. Tente novamente.");
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>Novo Projeto de Obra</Text>
            <Text style={styles.subtitle}>Detalhe a obra para iniciar o acompanhamento.</Text>

            <Text style={styles.label}>Nome da Obra (Ex: Muro da D. Maria, Casa do Sr. Pedro)</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: Muro do Lote 12"
                value={nomeObra}
                onChangeText={setNomeObra}
            />

            <Text style={styles.label}>Nome do Cliente/Responsável</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: Maria Souza"
                value={cliente}
                onChangeText={setCliente}
            />

            <Text style={styles.label}>Descrição Detalhada da Obra</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Ex: Levantamento de 100m² de muro de divisa com reboco, altura 2.5m."
                value={descricao}
                onChangeText={setDescricao}
                multiline={true}
                numberOfLines={4}
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveProject}>
                <Text style={styles.saveButtonText}>➕ CADASTRAR OBRA</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 20,
    },
    header: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: '#7f8c8d',
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#34495e',
        marginTop: 15,
        marginBottom: 5,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#bdc3c7',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top', 
    },
    saveButton: {
        backgroundColor: '#3498db',
        padding: 15,
        borderRadius: 8,
        marginTop: 30,
        marginBottom: 50,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    },
});