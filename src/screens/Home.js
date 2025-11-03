import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { getAllObras } from '../utils/storage'; 

const StatusBadge = ({ status }) => {
    let color;
    switch (status) {
        case 'Em Andamento':
            color = '#2ecc71';
            break;
        case 'Aguardando Início':
            color = '#f39c12';
            break;
        case 'Concluído':
            color = '#3498db';
            break;
        default:
            color = '#7f8c8d'; 
    }

    return (
        <View style={[styles.statusBadge, { backgroundColor: color }]}>
            <Text style={styles.statusText}>{status || 'N/A'}</Text>
        </View>
    );
};

const ObraItem = ({ obra, onSelect }) => {
    const nome = obra?.nome ?? 'Sem Nome';
    const cliente = obra?.cliente ?? 'Desconhecido';
    const status = obra?.status ?? 'Aguardando Status';

    return (
        <TouchableOpacity style={styles.itemContainer} onPress={() => onSelect(obra)}>
            <View style={styles.contentWrapper}> 
                <Text style={styles.itemTitle}>{nome}</Text>
                <Text style={styles.itemSubtitle}>Cliente: {cliente}</Text>
            </View>
            
            {status && <StatusBadge status={status} />}
        </TouchableOpacity>
    );
};

export default function HomeScreen({ navigation }) { 
    const [allProjects, setAllProjects] = useState([]);

    const loadAllProjects = useCallback(async () => {
        try {
            const data = await getAllObras(); 
            
            setAllProjects(data);
        } catch (e) {
            console.error("Erro ao carregar projetos:", e);
        }
    }, []);

    useEffect(() => {
        loadAllProjects();
        const unsubscribe = navigation.addListener('focus', loadAllProjects);
        return unsubscribe;
    }, [navigation, loadAllProjects]);


    const handleSelectObra = (obra) => {
        navigation.navigate('ProjectDetail', { 
            obraId: obra.id,
            obraNome: obra.nome, 
        });
    };

    const activeStatuses = ['Em Andamento', 'Aguardando Início', 'Negociação'];
    const projetosAtivos = allProjects.filter(obra => 
        activeStatuses.includes(obra.status)
    );

    return (
        <View style={styles.container}>

            <TouchableOpacity
                style={[styles.createProjectButton, styles.topButtonMargin]}
                onPress={() => navigation.navigate('AddProject')}
            >
                <Text style={styles.createProjectButtonText}>🏗️ CADASTRAR NOVA OBRA</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
                style={styles.historyButton}
                onPress={() => navigation.navigate('FinishedProjects')}
            >
                <Text style={styles.historyButtonText}>🔍 VER HISTÓRICO DE OBRAS</Text>
            </TouchableOpacity>
            
            <Text style={styles.header}>Projetos Ativos ({projetosAtivos.length})</Text>
            
            {projetosAtivos.length === 0 ? (
                <Text style={styles.emptyText}>Nenhuma obra ativa ou cadastrada. Comece cadastrando uma nova obra!</Text>
            ) : (
                <FlatList
                    data={projetosAtivos}
                    renderItem={({ item }) => <ObraItem obra={item} onSelect={handleSelectObra} />} 
                    keyExtractor={item => item.id.toString()} 
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginHorizontal: 15,
        marginBottom: 10,
        color: '#333',
    },
    createProjectButton: {
        backgroundColor: '#27ae60',
        padding: 15,
        borderRadius: 8,
        marginHorizontal: 15,
        marginBottom: 10,
        alignItems: 'center',
        elevation: 3,
    },
    createProjectButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    topButtonMargin: {
        marginTop: 30, 
    },
    itemContainer: {
        backgroundColor: '#fff',
        padding: 15,
        marginVertical: 8,
        marginHorizontal: 15,
        borderRadius: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
    },
    contentWrapper: {
        flex: 1,
    },
    itemTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    itemSubtitle: {
        fontSize: 14,
        color: '#7f8c8d',
        marginTop: 4,
    },
    statusBadge: {
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 15,
        alignSelf: 'flex-start',
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    historyButton: {
        backgroundColor: '#7f8c8d',
        padding: 15,
        borderRadius: 8,
        marginHorizontal: 15,
        marginTop: 10, 
        marginBottom: 10,
        alignItems: 'center',
    },
    historyButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        padding: 20,
        color: '#7f8c8d',
        fontSize: 16
    }
});