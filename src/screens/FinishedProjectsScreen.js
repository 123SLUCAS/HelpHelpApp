import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';

import { getAllObras } from '../utils/storage'; 

const ProjectItem = ({ item, navigation }) => (
    <View style={styles.projectCard}>
        {/* Parte principal do Card - Navega para Detalhes */}
        <TouchableOpacity 
            style={styles.projectInfoContainer} 
            onPress={() => navigation.navigate('ProjectDetail', { 
                obraId: item.id, 
                obraNome: item.nome,
                isHistory: item.status === 'Concluído' 
            })}
        >
            <Text style={styles.projectTitle}>{item.nome}</Text>
            <Text style={styles.projectClient}>Cliente: {item.cliente}</Text>
            <Text style={[styles.projectStatus, { 
                color: item.status === 'Concluído' ? '#27ae60' : (item.status === 'Em Andamento' ? '#3498db' : '#f39c12')
            }]}>
                Status: {item.status}
            </Text>
        </TouchableOpacity>
        
        {/* Container para os botões laterais */}
        {(item.status === 'Concluído' || item.status === 'Em Andamento') && (
            <View style={styles.buttonGroup}>
                
                {/* BOTÃO DE COMPRAS */}
                <TouchableOpacity
                    style={[styles.actionButton, styles.buyButton]}
                    onPress={() => navigation.navigate('ShoppingListScreen', { 
                        obraId: item.id, 
                        obraNome: item.nome,
                    })}
                >
                    <Text style={styles.buyButtonText}>Compras</Text>
                </TouchableOpacity>

                {/* BOTÃO DE GALERIA */}
                <TouchableOpacity
                    style={[styles.actionButton, styles.galleryButton]}
                    onPress={() => navigation.navigate('TaskGalleryScreen', { 
                        obraId: item.id, 
                        obraNome: item.nome,
                    })}
                >
                    <Text style={styles.galleryButtonText}>Galeria</Text>
                </TouchableOpacity>
            </View>
        )}
    </View>
);

export default function FinishedProjectsScreen({ navigation }) {
    const [allProjects, setAllProjects] = useState([]);
    const [refreshing, setRefreshing] = useState(false); 

    const loadAndFilterProjects = useCallback(async () => {
        setRefreshing(true);
        try {
            const data = await getAllObras(); 
            setAllProjects(data);

        } catch (e) {
            console.error("Erro ao carregar todos os projetos:", e);
        } finally {
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadAndFilterProjects();
        const unsubscribe = navigation.addListener('focus', loadAndFilterProjects);
        return unsubscribe;
    }, [navigation, loadAndFilterProjects]);


    const projetosConcluidos = allProjects.filter(p => p.status === 'Concluído');
    const projetosEmNegociacao = allProjects.filter(p => p.status === 'Negociação' || p.status === 'Aguardando Início' || p.status === 'Em Andamento'); 

    return (
        <ScrollView 
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={loadAndFilterProjects} />
            }
        >
            
            <Text style={styles.sectionHeader}>👷‍♀️ Projetos em Andamento/Negociação ({projetosEmNegociacao.length})</Text>
            {projetosEmNegociacao.length > 0 ? (
                <FlatList
                    data={projetosEmNegociacao}
                    renderItem={({ item }) => <ProjectItem item={item} navigation={navigation} />}
                    keyExtractor={item => item.id.toString()}
                    scrollEnabled={false}
                />
            ) : (
                <Text style={styles.emptyText}>Nenhuma proposta ou obra em aberto.</Text>
            )}

            <View style={styles.separator} />

            <Text style={styles.sectionHeader}>✅ Projetos Concluídos ({projetosConcluidos.length})</Text>
            {projetosConcluidos.length > 0 ? (
                <FlatList
                    data={projetosConcluidos}
                    renderItem={({ item }) => <ProjectItem item={item} navigation={navigation} />}
                    keyExtractor={item => item.id.toString()}
                    scrollEnabled={false}
                />
            ) : (
                <Text style={styles.emptyText}>Nenhuma obra finalizada ainda.</Text>
            )}
            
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
    projectCard: {
        backgroundColor: '#fff',
        padding: 15,
        marginHorizontal: 5,
        marginVertical: 4,
        borderRadius: 8,
        elevation: 2,
        flexDirection: 'row', 
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    projectInfoContainer: {
        flex: 1, 
        marginRight: 10,
    },
    buttonGroup: {
        flexDirection: 'row',
        gap: 8, 
    },
    actionButton: {
        paddingVertical: 8, 
        paddingHorizontal: 10, 
        borderRadius: 5,
        minWidth: 70,
        alignItems: 'center',
    },
    buyButton: {
        backgroundColor: '#f39c12',
    },
    buyButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    galleryButton: {
        backgroundColor: '#2ecc71',
    },
    galleryButtonText: {
        color: '#fff', 
        fontWeight: 'bold',
        fontSize: 14,
    },
    projectTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#34495e',
    },
    projectClient: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    projectStatus: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 5,
    },
    separator: {
        borderBottomColor: '#bdc3c7',
        borderBottomWidth: 1,
        marginVertical: 20,
        marginHorizontal: 5,
    },
    emptyText: {
        textAlign: 'center',
        padding: 20,
        color: '#7f8c8d',
    }
});