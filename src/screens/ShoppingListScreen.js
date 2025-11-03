import React, { useState, useEffect, useCallback } from 'react';
import { 
    View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, 
    Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView, SafeAreaView 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const getPurchaseHistoryKey = (obraId) => `@PurchaseHistory:${obraId}`;

const getTodayDate = () => new Date().toISOString().split('T')[0];

export default function ShoppingListScreen({ route, navigation }) {
    const { obraId } = route.params;
    const [history, setHistory] = useState([]); 
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [currentList, setCurrentList] = useState([]); 
    
    const [newItemName, setNewItemName] = useState('');
    const [newItemPrice, setNewItemPrice] = useState('');
    const [newItemUnit, setNewItemUnit] = useState('');
    const [selectedDate, setSelectedDate] = useState(getTodayDate()); 
    
    const loadHistory = useCallback(async () => {
        try {
            const storedHistory = await AsyncStorage.getItem(getPurchaseHistoryKey(obraId));
            setHistory(storedHistory ? JSON.parse(storedHistory) : []);
        } catch (e) {
            console.error("Erro ao carregar histórico de compras:", e);
        }
    }, [obraId]);

    const saveHistory = useCallback(async (updatedHistory) => {
        try {
            await AsyncStorage.setItem(getPurchaseHistoryKey(obraId), JSON.stringify(updatedHistory));
            setHistory(updatedHistory);
        } catch (e) {
            console.error("Erro ao salvar histórico de compras:", e);
        }
    }, [obraId]);

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', loadHistory);
        return unsubscribe;
    }, [navigation, loadHistory]);
    
    const handleOpenModal = () => {
        setCurrentList([]);
        setSelectedDate(getTodayDate()); 
        setNewItemName('');
        setNewItemPrice('');
        setNewItemUnit('');
        setIsModalVisible(true);
    };

    const handleAddItemToList = () => {
        const priceString = newItemPrice.replace(',', '.');
        const price = parseFloat(priceString);
        
        if (!newItemName.trim() || isNaN(price) || price <= 0 || !newItemUnit.trim()) {
            Alert.alert("Erro", "Por favor, preencha o nome, o preço e a unidade corretamente.");
            return;
        }

        const newItem = {
            id: Date.now().toString(),
            name: newItemName.trim(),
            price: price,
            unit: newItemUnit.trim(),
        };

        setCurrentList(prev => [...prev, newItem]);
        setNewItemName('');
        setNewItemPrice('');
        setNewItemUnit('');
    };
    
    const handleRemoveItemFromList = (itemId) => {
        Alert.alert(
            "Remover Item",
            "Tem certeza de que deseja remover este item da lista?",
            [
                {
                    text: "Cancelar",
                    style: "cancel"
                },
                {
                    text: "Remover",
                    onPress: () => setCurrentList(prev => prev.filter(item => item.id !== itemId)),
                    style: "destructive"
                }
            ]
        );
    };

    const handleSaveList = () => {
        if (currentList.length === 0) {
            Alert.alert("Erro", "A lista de compras está vazia.");
            return;
        }

        const newListEntry = {
            id: `list-${Date.now()}`,
            date: selectedDate,
            total: currentList.reduce((sum, item) => sum + item.price, 0),
            items: currentList,
        };

        const updatedHistory = [newListEntry, ...history];
        saveHistory(updatedHistory);

        setCurrentList([]);
        setIsModalVisible(false);
        Alert.alert("Sucesso", "Lista de compras salva no histórico!");
    };
    
    const renderPurchaseItem = ({ item }) => (
        <View style={styles.purchaseItemCard}>
            <Text style={styles.purchaseItemName}>{item.name}</Text>
            <Text style={styles.purchaseItemPrice}>R$ {item.price.toFixed(2)} / {item.unit}</Text>
        </View>
    );

    const renderHistoryCard = ({ item }) => (
        <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
                <Text style={styles.historyDate}><Icon name="calendar-today" size={14} /> {item.date}</Text>
                <Text style={styles.historyTotal}>TOTAL: R$ {item.total.toFixed(2)}</Text>
            </View>
            <FlatList
                data={item.items}
                keyExtractor={subItem => subItem.id}
                renderItem={renderPurchaseItem}
                scrollEnabled={false}
            />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.contentWrapper}> 
                <Text style={styles.screenHeader}>Histórico de Compras</Text>
                <Text style={styles.screenSubheader}>Monitore os custos dos materiais ao longo do tempo.</Text>
                
                <TouchableOpacity style={styles.newButton} onPress={handleOpenModal}> 
                    <Text style={styles.newButtonText}>NOVA LISTA DE COMPRAS</Text>
                </TouchableOpacity>

                <FlatList
                    data={history}
                    keyExtractor={item => item.id}
                    renderItem={renderHistoryCard}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyText}>Nenhum histórico de compras encontrado.</Text>
                    )}
                />

                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={isModalVisible}
                    onRequestClose={() => setIsModalVisible(false)}
                >
                    <KeyboardAvoidingView 
                        style={styles.centeredView} 
                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                    >
                        <ScrollView contentContainerStyle={styles.modalScrollContent}> 
                            <View style={styles.modalView}>
                                <Text style={styles.modalTitle}>Cadastrar Nova Lista</Text> 
                                
                                <Text style={styles.dateLabel}>Data da Compra:</Text>
                                <TextInput 
                                    style={[styles.modalTextInput, styles.dateInput]}
                                    value={selectedDate}
                                    onChangeText={setSelectedDate}
                                    placeholder="AAAA-MM-DD"
                                />
                                
                                <Text style={styles.modalTitle}>Detalhes do Item</Text>

                                <TextInput 
                                    style={styles.modalTextInput} 
                                    onChangeText={setNewItemName} 
                                    value={newItemName} 
                                    placeholder="Nome do Material" 
                                />
                                <TextInput 
                                    style={styles.modalTextInput} 
                                    onChangeText={setNewItemUnit} 
                                    value={newItemUnit} 
                                    placeholder="Unidade (Ex: Sacos)" 
                                />
                                <TextInput 
                                    style={styles.modalTextInput} 
                                    onChangeText={setNewItemPrice} 
                                    value={newItemPrice} 
                                    placeholder="Preço Total do Item (R$)" 
                                    keyboardType="numeric" 
                                />
                                
                                <TouchableOpacity style={styles.addItemButton} onPress={handleAddItemToList}>
                                    <Text style={styles.newButtonText}>+ Adicionar à Lista ({currentList.length})</Text>
                                </TouchableOpacity>

                                <Text style={styles.currentListHeader}>Itens na Lista:</Text>
                                <View style={styles.currentListScroll}>
                                    {currentList.map((item, index) => (
                                        <View key={item.id} style={styles.currentListItem}>
                                            <Text style={{ flex: 1 }}>{index + 1}. {item.name} - {item.unit}</Text>
                                            <Text style={{ fontWeight: 'bold', marginRight: 10 }}>R$ {item.price.toFixed(2)}</Text>
                                            <TouchableOpacity onPress={() => handleRemoveItemFromList(item.id)}>
                                                <Icon name="delete" size={20} color="#e74c3c" />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </View>

                                <View style={styles.modalButtonContainer}>
                                    <TouchableOpacity style={[styles.modalButton, styles.modalButtonClose]} onPress={() => setIsModalVisible(false)}>
                                        <Text style={styles.modalButtonText}>Fechar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.modalButton, styles.modalButtonSave]} onPress={handleSaveList}>
                                        <Text style={styles.modalButtonText}>SALVAR LISTA</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </Modal>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    contentWrapper: {
        flex: 1,
    },
    screenHeader: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2c3e50',
        textAlign: 'center',
        marginTop: 15,
    },
    screenSubheader: {
        fontSize: 14,
        color: '#7f8c8d',
        textAlign: 'center',
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    newButton: {
        backgroundColor: '#16a085',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 10,
        marginBottom: 20,
        elevation: 3,
    },
    newButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    emptyText: {
        textAlign: 'center',
        padding: 20,
        color: '#7f8c8d',
    },
    
    historyCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
        elevation: 2,
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        marginBottom: 10,
    },
    historyDate: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    historyTotal: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    purchaseItemCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 5,
        paddingHorizontal: 5,
    },
    purchaseItemName: {
        fontSize: 14,
        color: '#34495e',
    },
    purchaseItemPrice: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#16a085',
    },

    centeredView: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: 'rgba(0,0,0,0.7)',
    },
    modalScrollContent: { 
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    modalView: {
        width: '90%',
        backgroundColor: "white",
        borderRadius: 10,
        padding: 20,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#2c3e50',
        textAlign: 'center',
    },
    dateLabel: {
        fontSize: 16,
        color: '#2c3e50',
        alignSelf: 'flex-start',
        marginBottom: 5,
        marginTop: 10,
        fontWeight: '500',
    },
    modalTextInput: {
        height: 40,
        borderColor: '#bdc3c7',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginBottom: 10,
        fontSize: 16,
    },
    dateInput: {
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#2980b9',
    },
    addItemButton: {
        backgroundColor: '#3498db',
        padding: 12,
        borderRadius: 5,
        alignItems: 'center',
        marginBottom: 15,
    },
    currentListHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#2c3e50',
    },
    currentListScroll: {
        maxHeight: 150,
        marginBottom: 15,
        paddingHorizontal: 5,
        borderWidth: 1,
        borderColor: '#ecf0f1',
        borderRadius: 5,
    },
    currentListItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#f4f4f4',
    },
    modalButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    modalButton: {
        flex: 1,
        borderRadius: 5,
        padding: 10,
        marginHorizontal: 5,
    },
    modalButtonClose: {
        backgroundColor: '#95a5a6',
    },
    modalButtonSave: {
        backgroundColor: '#2ecc71',
    },
    modalButtonText: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center"
    },
});