import React, { useState, useEffect, useCallback } from 'react';
import { 
    View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, 
    Modal, TextInput, KeyboardAvoidingView, Platform 
} from 'react-native';
import { getObraById, updateObra } from '../utils/storage'; 

const LOW_STOCK_LIMIT = 5; 

const MaterialItem = ({ material, onOpenModal, onDeleteMaterial }) => {
    const estoqueAtual = (material.comprado || 0) - (material.uso || 0);
    const isLowStock = estoqueAtual < LOW_STOCK_LIMIT && estoqueAtual >= 0; 
    const cardBorderColor = isLowStock ? '#e67e22' : '#3498db'; 

    return (
        <View style={[styles.materialCard, { borderLeftColor: cardBorderColor }]}>
            <View style={styles.infoContainer}>
                <Text style={styles.materialName}>{material.nome}</Text>
                <Text style={styles.stockText}>
                    Est. Atual: 
                    <Text style={[
                        styles.stockValue, 
                        isLowStock && styles.lowStockWarning
                    ]}>
                        {estoqueAtual}
                    </Text> 
                    <Text style={styles.stockText}>
                        {' '}{material.unidade}
                    </Text>
                </Text>
                {isLowStock && (
                    <Text style={styles.alertText}>⚠️ ESTOQUE BAIXO!</Text>
                )}
            </View>
            
            <View style={styles.buttonGroup}>
                <TouchableOpacity 
                    style={styles.deleteButton} 
                    onPress={() => onDeleteMaterial(material)}
                >
                    <Text style={styles.buttonTextSmall}>DEL</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.actionButton, styles.useButton]} 
                    onPress={() => onOpenModal(material, 'Uso')}
                >
                    <Text style={styles.buttonText}>- USO</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.actionButton, styles.buyButton]} 
                    onPress={() => onOpenModal(material, 'Compra')}
                >
                    <Text style={styles.buttonText}>+ COMPRA</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};


export default function StockControlScreen({ route, navigation }) {
    const { obraId } = route.params;
    const [materiais, setMateriais] = useState([]);
    const [isMovementModalVisible, setIsMovementModalVisible] = useState(false); 
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [currentMaterial, setCurrentMaterial] = useState(null);
    const [currentOperation, setCurrentOperation] = useState('');
    const [amount, setAmount] = useState('1'); 
    
    const [newMaterialName, setNewMaterialName] = useState('');
    const [newMaterialUnit, setNewMaterialUnit] = useState('');


    const loadMateriais = useCallback(async () => {
        try {
            const obra = await getObraById(obraId);
            setMateriais(obra?.materiais || []);
            navigation.setOptions({ title: `Estoque: ${obra?.nome || 'Obra'}` });
        } catch (e) {
            console.error("Erro ao carregar materiais:", e);
        }
    }, [obraId, navigation]);

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', loadMateriais);
        return unsubscribe;
    }, [navigation, loadMateriais]);


    const handleAddNewMaterial = async () => {
        if (!newMaterialName.trim() || !newMaterialUnit.trim()) {
            Alert.alert("Erro", "Nome e unidade do material não podem estar vazios.");
            return;
        }

        try {
            const obra = await getObraById(obraId);
            const newId = `mat-${Date.now()}`;
            const novoMaterial = {
                id: newId,
                nome: newMaterialName.trim(),
                unidade: newMaterialUnit.trim().toLowerCase(),
                comprado: 0,
                uso: 0,
            };

            const updatedMateriais = [...(obra.materiais || []), novoMaterial];
            const updatedObra = { ...obra, materiais: updatedMateriais };
            await updateObra(updatedObra);
            
            Alert.alert("Sucesso", `${novoMaterial.nome} cadastrado.`);
            
            setNewMaterialName('');
            setNewMaterialUnit('');
            setIsAddModalVisible(false);
            await loadMateriais();
            
        } catch (e) {
            console.error("Erro ao cadastrar novo material:", e);
            Alert.alert("Erro", "Falha ao salvar o novo material.");
        }
    };
    
    const handleDeleteMaterial = (material) => {
        Alert.alert(
            "Confirmar Exclusão",
            `Tem certeza que deseja excluir permanentemente ${material.nome}?`,
            [
                { text: "Cancelar", style: "cancel" },
                { 
                    text: "EXCLUIR", 
                    style: "destructive", 
                    onPress: async () => {
                        try {
                            const obra = await getObraById(obraId);
                            const updatedMateriais = obra.materiais.filter(m => m.id !== material.id);
                            const updatedObra = { ...obra, materiais: updatedMateriais };
                            await updateObra(updatedObra);
                            
                            Alert.alert("Sucesso", `${material.nome} excluído.`);
                            await loadMateriais();
                        } catch (e) {
                            console.error("Erro ao excluir material:", e);
                            Alert.alert("Erro", "Falha ao excluir o material.");
                        }
                    }
                }
            ]
        );
    };

    const handleOpenModal = (material, operation) => {
        setCurrentMaterial(material);
        setCurrentOperation(operation);
        setAmount('1'); 
        setIsMovementModalVisible(true);
    };


    const updateMaterialStock = async () => {
        const value = parseFloat(amount);
        if (isNaN(value) || value <= 0) {
            Alert.alert("Erro", "Quantidade inválida.");
            return;
        }

        const estoqueAtual = (currentMaterial.comprado || 0) - (currentMaterial.uso || 0);

        if (currentOperation === 'Uso' && value > estoqueAtual) {
            Alert.alert("Estoque Insuficiente", `Você não tem ${value} ${currentMaterial.unidade} em estoque!`);
            return;
        }

        try {
            const obra = await getObraById(obraId);
            if (!obra) {
                Alert.alert("Erro", "Obra não encontrada.");
                return;
            }
            
            const updatedMateriais = obra.materiais.map(m => {
                if (m.id === currentMaterial.id) {
                    const newComprado = currentOperation === 'Compra' ? (m.comprado || 0) + value : (m.comprado || 0);
                    const newUso = currentOperation === 'Uso' ? (m.uso || 0) + value : (m.uso || 0);
                    
                    return { ...m, comprado: newComprado, uso: newUso };
                }
                return m;
            });

            const updatedObra = { ...obra, materiais: updatedMateriais };
            await updateObra(updatedObra);
            
            Alert.alert("Sucesso", `${currentMaterial.nome}: ${currentOperation} de ${value} registrada.`);
            
            await loadMateriais(); 
            setIsMovementModalVisible(false);
            
        } catch (e) {
            console.error("Erro ao registrar movimento:", e);
            Alert.alert("Erro", "Falha ao salvar a movimentação no estoque.");
        }
    };


    return (
        <View style={styles.container}>
            <Text style={styles.header}>Controle de Materiais</Text>
            <Text style={styles.subheader}>
                Controle o uso e a compra de materiais essenciais. Limite de alerta: {LOW_STOCK_LIMIT} unidades.
            </Text>
            
            <TouchableOpacity 
                style={[styles.actionButtonWide, styles.shoppingListButton]}
                onPress={() => navigation.navigate('ShoppingListScreen', { obraId: obraId })}
            >
                <Text style={styles.actionButtonWideText}>VER/CRIAR LISTA DE COMPRAS</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setIsAddModalVisible(true)}
            >
                <Text style={styles.addButtonText}>+ CADASTRAR NOVO MATERIAL</Text>
            </TouchableOpacity>

            <FlatList
                data={materiais}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <MaterialItem 
                        material={item} 
                        onOpenModal={handleOpenModal} 
                        onDeleteMaterial={handleDeleteMaterial}
                    />
                )}
                contentContainerStyle={styles.listContent}
            />

            <Modal
                animationType="fade"
                transparent={true}
                visible={isMovementModalVisible}
                onRequestClose={() => setIsMovementModalVisible(false)}
            >
                <KeyboardAvoidingView 
                    style={styles.centeredView} 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>
                            {currentOperation === 'Compra' ? 'Registrar Compra' : 'Registrar Uso'}
                        </Text>
                        <Text style={styles.modalText}>
                            Material: {currentMaterial?.nome || ''}
                        </Text>

                        <TextInput
                            style={styles.modalTextInput}
                            onChangeText={setAmount}
                            value={amount}
                            placeholder={`Quantidade em ${currentMaterial?.unidade || 'unidades'}`}
                            keyboardType="numeric"
                        />
                        
                        <View style={styles.modalButtonContainer}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonClose]}
                                onPress={() => setIsMovementModalVisible(false)}
                            >
                                <Text style={styles.buttonText}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.modalButton, 
                                    currentOperation === 'Compra' ? styles.modalButtonConfirmBuy : styles.modalButtonConfirmUse
                                ]}
                                onPress={updateMaterialStock}
                            >
                                <Text style={styles.buttonText}>
                                    {currentOperation === 'Compra' ? 'Adicionar' : 'Retirar'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <Modal
                animationType="fade"
                transparent={true}
                visible={isAddModalVisible}
                onRequestClose={() => setIsAddModalVisible(false)}
            >
                 <KeyboardAvoidingView 
                    style={styles.centeredView} 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Cadastrar Novo Material</Text>
                        
                        <TextInput
                            style={styles.modalTextInput}
                            onChangeText={setNewMaterialName}
                            value={newMaterialName}
                            placeholder="Nome do Material (Ex: Cimento, Tijolo)"
                        />
                        <TextInput
                            style={styles.modalTextInput}
                            onChangeText={setNewMaterialUnit}
                            value={newMaterialUnit}
                            placeholder="Unidade (Ex: Sacos, Unidades, Litros)"
                        />
                        
                        <View style={styles.modalButtonContainer}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonClose]}
                                onPress={() => setIsAddModalVisible(false)}
                            >
                                <Text style={styles.buttonText}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonConfirmBuy]}
                                onPress={handleAddNewMaterial}
                            >
                                <Text style={styles.buttonText}>CADASTRAR</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        paddingTop: 10,
    },
    header: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2c3e50',
        textAlign: 'center',
        marginVertical: 5,
    },
    subheader: {
        fontSize: 14,
        color: '#7f8c8d',
        textAlign: 'center',
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    
    actionButtonWide: {
        backgroundColor: '#16a085',
        padding: 12,
        borderRadius: 5,
        marginHorizontal: 10,
        marginBottom: 8, 
        alignItems: 'center',
        elevation: 2,
    },
    actionButtonWideText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    shoppingListButton: {
        backgroundColor: '#16a085',
    },
    addButton: {
        backgroundColor: '#3498db',
        padding: 12,
        borderRadius: 5,
        marginHorizontal: 10,
        marginBottom: 15, 
        alignItems: 'center',
        elevation: 2,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    listContent: {
        paddingBottom: 20,
    },
    
    materialCard: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        marginHorizontal: 10,
        marginVertical: 6,
        borderRadius: 8,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        borderLeftWidth: 5, 
    },
    infoContainer: {
        flex: 1,
        marginRight: 10,
    },
    materialName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#34495e',
        marginBottom: 4,
    },
    stockText: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    stockValue: {
        fontWeight: 'bold',
        color: '#2980b9',
    },
    lowStockWarning: {
        color: '#e67e22',
        fontWeight: 'bold',
    },
    alertText: {
        fontSize: 12,
        color: '#d35400',
        marginTop: 5,
        fontWeight: '500',
    },
    buttonGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 5,
        marginLeft: 8,
        minWidth: 70,
        alignItems: 'center',
    },
    useButton: {
        backgroundColor: '#e74c3c',
    },
    buyButton: {
        backgroundColor: '#2ecc71',
    },
    deleteButton: {
        backgroundColor: '#95a5a6',
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 5,
        marginLeft: 5,
        minWidth: 40,
        alignItems: 'center',
    },
    buttonText: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center"
    },
    buttonTextSmall: {
        color: "white",
        fontWeight: "bold",
        fontSize: 12,
        textAlign: "center"
    },
    
    centeredView: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        width: '85%',
        margin: 20,
        backgroundColor: "white",
        borderRadius: 10,
        padding: 35,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#2c3e50',
    },
    modalText: {
        marginBottom: 10,
        textAlign: "center",
        fontSize: 16,
        color: '#7f8c8d',
    },
    modalTextInput: {
        height: 40,
        width: '100%',
        borderColor: '#bdc3c7',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginBottom: 10, 
        textAlign: 'center',
        fontSize: 16,
    },
    modalButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 10,
    },
    modalButton: {
        flex: 1,
        borderRadius: 5,
        padding: 10,
        elevation: 2,
        marginHorizontal: 5,
    },
    modalButtonClose: {
        backgroundColor: '#95a5a6',
    },
    modalButtonConfirmBuy: {
        backgroundColor: '#2ecc71',
    },
    modalButtonConfirmUse: {
        backgroundColor: '#e74c3c', 
    },
});