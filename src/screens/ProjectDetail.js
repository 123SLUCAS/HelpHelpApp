import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
    View, Text, StyleSheet, FlatList, TouchableOpacity, 
    Switch, ScrollView, Alert, Dimensions
} 
from 'react-native';
import { useFocusEffect } from '@react-navigation/native'; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';

const getStorageKey = (obraId) => `@ObraData:${obraId}`;
const { width } = Dimensions.get('window');

const getProjectStatus = async (targetObraId) => {
    try {
        const storedAllObras = await AsyncStorage.getItem('@AllObras');
        if (storedAllObras) {
            const allObras = JSON.parse(storedAllObras);
            const currentObra = allObras.find(obra => obra.id === targetObraId);
            return currentObra ? currentObra.status : 'Aguardando Início';
        }
        return 'Aguardando Início';
    } catch (e) {
        console.error("Erro ao carregar status do projeto:", e); 
        return 'Aguardando Início';
    }
};

const TaskItem = ({ task, onToggle, isHistory, currentStatus, onDelete }) => {
    const isEditable = !isHistory && currentStatus === 'Em Andamento';
    
    
    return (
        <View style={styles.taskContainer}>
            <View style={{ flex: 1 }}> 
                <Text style={[styles.taskText, task.concluida && styles.taskCompleted]}>
                    {String(task?.descricao ?? '—')}
                </Text>
            </View>
            
            {isEditable && (
                <TouchableOpacity 
                    style={styles.deleteTaskButton} 
                    onPress={() => onDelete(task.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} 
                >
                    <Text style={styles.deleteTaskText}>APAGAR</Text> 
                </TouchableOpacity>
            )}

            <Switch
                trackColor={{ false: "#767577", true: "#2ecc71" }}
                thumbColor="#f4f3f4"
                onValueChange={() => onToggle(task.id)}
                value={!!task.concluida}
                disabled={!isEditable} 
            />
        </View>
    );
};

export default function ProjectDetailScreen({ route, navigation }) {
    const { obraId, obraNome, isHistory = false } = route.params || {}; 

    const [tarefas, setTarefas] = useState([]);
    const [status, setStatus] = useState(null); 
    
    const saveTasksData = useCallback(async (currentTarefas) => {
        try {
            const key = getStorageKey(obraId); 
            const storedData = await AsyncStorage.getItem(key);
            const existingData = storedData ? JSON.parse(storedData) : {};
            
            const dataToStore = { 
                ...existingData, 
                tarefas: currentTarefas 
            };
            await AsyncStorage.setItem(key, JSON.stringify(dataToStore));
        } catch (e) {
            console.error("Erro ao salvar dados de tarefas: ", e);
        }
    }, [obraId]);
    
    const saveProjectStatus = async (targetObraId, newStatus) => {
        try {
            const storedAllObras = await AsyncStorage.getItem('@AllObras');
            let allObras = storedAllObras ? JSON.parse(storedAllObras) : [];
            const updatedObras = allObras.map(obra => 
                obra.id === targetObraId ? { ...obra, status: newStatus } : obra
            );
            await AsyncStorage.setItem('@AllObras', JSON.stringify(updatedObras));
            setStatus(newStatus); 
            if (newStatus === 'Concluído') {
                Alert.alert("Sucesso!", `Obra "${obraNome}" marcada como CONCLUÍDA e movida para o histórico.`);
                navigation.goBack(); 
            } else if (newStatus === 'Em Andamento') {
                Alert.alert("Sucesso!", `Obra "${obraNome}" iniciada e alterada para 'Em Andamento'!`);
            }
        } catch (e) {
            console.error("Erro ao salvar status do projeto:", e);
            Alert.alert("Erro", "Não foi possível atualizar o status da obra.");
        }
    };
    
    const handleStartObra = () => {
        Alert.alert(
            "Iniciar Obra",
            "Deseja realmente mudar o status desta obra para 'Em Andamento'? Isso liberará o controle de estoque e tarefas.",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "SIM, INICIAR", onPress: () => saveProjectStatus(obraId, 'Em Andamento') }
            ]
        );
    };

    const handleConcluirObra = () => {
        Alert.alert(
            "Concluir Obra",
            "Você tem certeza que deseja marcar esta obra como CONCLUÍDA? Ela será movida para o Histórico.",
            [
                { text: "Cancelar", style: "cancel" },
                { 
                    text: "SIM, CONCLUIR", 
                    style: "destructive", 
                    onPress: () => saveProjectStatus(obraId, 'Concluído') 
                }
            ]
        );
    };

    const loadData = useCallback(async () => {
        try {
            const currentStatus = await getProjectStatus(obraId);
            setStatus(currentStatus); 

            const storedData = await AsyncStorage.getItem(getStorageKey(obraId));
            if (storedData !== null) {
                const data = JSON.parse(storedData);
                setTarefas(data.tarefas || []); 
            } else {
                setTarefas([]);
            }
        } catch (e) {
            console.error("Erro ao carregar dados: ", e);
        }
    }, [obraId]);

    
    useEffect(() => {
        navigation.setOptions({ title: obraNome || 'Detalhes da Obra' });
    }, [obraNome, navigation]);

    
    useFocusEffect(
        useCallback(() => {
            
            loadData(); 

            const newTask = route.params?.newTask;
            
            if (newTask) {
                const addAndPersistNewTask = async () => {
                    try {
                        const storedData = await AsyncStorage.getItem(getStorageKey(obraId));
                        const data = storedData ? JSON.parse(storedData) : {};
                        const currentTarefas = data.tarefas || [];

                        if (currentTarefas.some(t => t.id === newTask.id)) {
                            return; 
                        }
                        
                        const newTarefas = [...currentTarefas, newTask];

                        setTarefas(newTarefas);
                        await saveTasksData(newTarefas); 

                        navigation.setParams({ newTask: undefined });
                        
                    } catch(error) {
                        console.error("Erro ao adicionar e persistir tarefa:", error);
                        Alert.alert("Erro", "Não foi possível salvar a nova tarefa.");
                    }
                };
                
                addAndPersistNewTask();
            }
            
            navigation.setParams({ 
                newPhotoForGallery: undefined, 
                photoToDelete: undefined 
            });
            
            return () => {};
        }, [loadData, saveTasksData, route.params?.newTask, obraId]) 
    );

    const handleDeleteTask = useCallback((taskId) => {
        Alert.alert(
            "Confirmar Exclusão",
            "Tem certeza que deseja excluir esta tarefa permanentemente? As fotos associadas a ela serão perdidas.",
            [
                { text: "Cancelar", style: "cancel" },
                { 
                    text: "EXCLUIR", 
                    style: "destructive", 
                    onPress: async () => {
                        setTarefas(currentTarefas => {
                            const taskToDelete = currentTarefas.find(t => t.id === taskId);
                            
                            if (taskToDelete?.fotoUris && taskToDelete.fotoUris.length > 0) {
                                taskToDelete.fotoUris.forEach(async (uri) => {
                                    try {
                                        console.log("Tentativa de exclusão física da URI:", uri);
                                        // Ação para deletar o arquivo físico, se for o caso
                                        // await FileSystem.deleteAsync(uri, { idempotent: true }); 
                                    } catch (e) {
                                        console.warn("Falha ao deletar arquivo de foto:", e);
                                    }
                                });
                            }

                            const updatedTarefas = currentTarefas.filter(t => t.id !== taskId);
                            
                            saveTasksData(updatedTarefas); 
                            
                            Alert.alert("Sucesso", "Tarefa excluída.");
                            return updatedTarefas;
                        });
                    }
                }
            ]
        );
    }, [saveTasksData]);


    const handleToggleTask = useCallback((taskId) => {
        if (isHistory || status !== 'Em Andamento') return; 

        setTarefas(currentTarefas => {
            const updatedTarefas = currentTarefas.map(t =>
                t.id === taskId ? { ...t, concluida: !t.concluida } : t
            );
            saveTasksData(updatedTarefas); 
            return updatedTarefas;
        });
    }, [isHistory, status, saveTasksData]);

    
    const allProjectPhotos = useMemo(() => {
        return tarefas.flatMap(task => 
            task.fotoUris ? task.fotoUris.map(uri => ({
                uri,
                taskId: task.id,
                taskDescription: task.descricao,
            })) : []
        );
    }, [tarefas]);


    return (
        <ScrollView style={styles.container}>
            
            {status && status !== 'Concluído' && (
                        <View style={styles.currentStatusContainer}>
                            <Text style={styles.currentStatusText}>Status Atual: </Text>
                            <Text style={[
                                styles.currentStatusValue, 
                                status === 'Em Andamento' && { color: '#2ecc71' },
                                status === 'Aguardando Início' && { color: '#f39c12' }
                            ]}>
                                {status}
                            </Text>
                        </View>
            )}

            {isHistory || status !== 'Em Andamento' ? ( 
                <View style={styles.historyMessage}>
                    <Text style={styles.historyText}>
                        {isHistory || status === 'Concluído' ? 
                        "Este é um projeto concluído. Ações desabilitadas." : 
                        "O gerenciamento de estoque e tarefas será liberado ao iniciar a obra."}
                    </Text>
                    {status === 'Aguardando Início' && (
                        <TouchableOpacity 
                            style={[styles.actionButton, styles.startButton, {marginTop: 15}]} 
                            onPress={handleStartObra}
                        >
                            <Text style={styles.actionButtonText}>INICIAR OBRA AGORA</Text>
                        </TouchableOpacity>
                    )}
                </View>
            ) : (
                <View>
                    <TouchableOpacity 
                        style={[styles.materialCardNavigation, {marginBottom: 5}]}
                        onPress={() => navigation.navigate('StockControlScreen', { obraId: obraId })}
                    >
                        <Text style={styles.materialCardTitle}>Gerenciar Estoque</Text>
                        <Text style={styles.materialCardSubtitle}>Atualizar uso, registrar compras e visualizar alertas.</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={[styles.materialCardNavigation, {borderLeftColor: '#27ae60'}]}
                        onPress={() => navigation.navigate('TaskGalleryScreen', { 
                            obraId: obraId, 
                            allProjectPhotos: allProjectPhotos,
                            obraNome: obraNome 
                        })}
                    >
                        <Text style={[styles.materialCardTitle, {color: '#27ae60'}]}>Galeria da Obra</Text>
                        <Text style={styles.materialCardSubtitle}>Visualizar, gerenciar e tirar novas fotos.</Text>
                    </TouchableOpacity>
                </View>
            )}
            
            <View style={styles.separator} />
            
            <Text style={styles.sectionHeader}>Evolução do Trabalho</Text>
            
            {status === 'Em Andamento' && ( 
                <View>
                    <TouchableOpacity 
                        style={styles.addButton} 
                        onPress={() => navigation.navigate('AddTask', { obraId: obraId })}
                    >
                        <Text style={styles.addButtonText}>CADASTRAR NOVA TAREFA</Text>
                    </TouchableOpacity>
                
                    <TouchableOpacity 
                            style={[styles.actionButton, styles.finishButton]} 
                            onPress={handleConcluirObra}
                    >
                            <Text style={styles.actionButtonText}>MARCAR COMO CONCLUÍDA</Text>
                    </TouchableOpacity>
                </View>
            )}

            {tarefas.length > 0 ? (
                <FlatList
                    data={tarefas}
                    renderItem={({ item }) => (
                        <TaskItem 
                            task={item} 
                            onToggle={handleToggleTask} 
                            isHistory={isHistory || status === 'Concluído'}
                            currentStatus={status}
                            onDelete={handleDeleteTask} 
                        />
                    )} 
                    keyExtractor={item => item.id.toString()}
                    scrollEnabled={false} 
                    style={styles.listContainer}
                />
            ) : (
                <Text style={styles.emptyText}>Nenhuma tarefa cadastrada para esta obra.</Text>
            )}

            <View style={{height: 50}} /> 
        </ScrollView>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 10,
    },
    sectionHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginTop: 15,
        marginBottom: 10,
        marginLeft: 5,
    },
    currentStatusContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        marginTop: 5,
    },
    currentStatusText: {
        fontSize: 16,
        color: '#7f8c8d',
    },
    currentStatusValue: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    startButton: {
        backgroundColor: '#f39c12', 
        marginTop: 10,
        marginBottom: 20,
        marginHorizontal: 10,
        alignItems: 'center',
        padding: 15,
        borderRadius: 8,
    },
    historyMessage: {
        backgroundColor: '#e0e0e0',
        padding: 15,
        margin: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#bdc3c7',
    },
    historyText: {
        fontSize: 16,
        color: '#7f8c8d',
        textAlign: 'center',
    },

    materialCardNavigation: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 8,
        margin: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        borderLeftWidth: 5,
        borderLeftColor: '#3498db', 
    },
    materialCardTitle: { 
        fontSize: 18,
        fontWeight: 'bold',
        color: '#3498db', 
    },
    materialCardSubtitle: {
        fontSize: 14,
        marginTop: 5,
        color: '#7f8c8d',
    },

    listContainer: {
        backgroundColor: '#fff',
        borderRadius: 8,
        paddingHorizontal: 5,
        marginBottom: 10,
    },
    addButton: {
        backgroundColor: '#3498db',
        padding: 12,
        borderRadius: 5,
        marginHorizontal: 10,
        marginBottom: 10,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    deleteTaskButton: { 
        paddingVertical: 4, 
        paddingHorizontal: 8, 
        marginHorizontal: 10,
        borderRadius: 5, 
        backgroundColor: 'rgba(231, 76, 60, 0.1)', 
        marginRight: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteTaskText: {
        color: '#e74c3c', 
        fontWeight: 'bold',
        fontSize: 12, 
    },

    taskContainer: { 
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ecf0f1',
        backgroundColor: '#fff',
    },
    taskText: {
        fontSize: 16,
        flex: 1,
        marginRight: 10,
        color: '#34495e',
    },
    taskCompleted: {
        textDecorationLine: 'line-through',
        color: '#95a5a6',
    },
    separator: {
        borderBottomColor: '#bdc3c7',
        borderBottomWidth: 1,
        marginVertical: 10,
        marginHorizontal: 10,
    },
    emptyText: {
        textAlign: 'center',
        padding: 20,
        color: '#7f8c8d',
    },
    photoIndicatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
        padding: 3,
        backgroundColor: '#ecf0f1',
        borderRadius: 3,
        maxWidth: 250, 
    },
    photoIndicatorText: {
        fontSize: 12,
        color: '#2980b9', 
        marginLeft: 5,
    },

    actionButton: {
        padding: 15,
        borderRadius: 8,
        marginHorizontal: 10,
        marginTop: 20,
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    finishButton: {
        backgroundColor: '#27ae60',
    },
});