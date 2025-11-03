import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';

export default function AddTaskScreen({ navigation, route }) {
    const { obraId } = route.params; 

    const [descricao, setDescricao] = useState('');

    const handleSaveTask = () => {
        if (!descricao.trim()) {
            Alert.alert("Erro", "A descrição da tarefa não pode estar vazia.");
            return;
        }

        const newTask = {
            id: `t-${Date.now()}`, 
            descricao: descricao.trim(),
            concluida: false,
            fotoUri: [], 
        };
        

        navigation.navigate({
            name: 'ProjectDetail', 
            params: { newTask: newTask, obraId: obraId },
            merge: true, 
        });

        Alert.alert("Sucesso", "Tarefa cadastrada com sucesso!");
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>Cadastrar Tarefa</Text>
            <Text style={styles.subtitle}>Adicione uma nova etapa de trabalho para esta obra ({obraId || 'ID não encontrado'}).</Text>

            <Text style={styles.label}>Descrição da Tarefa</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: Assentamento de 50% dos pisos da cozinha"
                value={descricao}
                onChangeText={setDescricao}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveTask}>
                <Text style={styles.saveButtonText}>SALVAR TAREFA</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        marginBottom: 5,
        marginTop: 15,
        color: '#34495e',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        marginBottom: 20,
        minHeight: 80,
        textAlignVertical: 'top',
        fontSize: 16,
    },
    saveButton: {
        backgroundColor: '#2ecc71',
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    }
});