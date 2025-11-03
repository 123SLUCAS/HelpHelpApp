// src/navigation/AppNavigator.js

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/Home';
import ProjectDetailScreen from '../screens/ProjectDetail';
import AddTaskScreen from '../screens/AddTaskScreen';
import StockControlScreen from '../screens/StockControlScreen'; 
import FinishedProjectsScreen from '../screens/FinishedProjectsScreen'; 
import AddProjectScreen from '../screens/AddProjectScreen';
import TaskGalleryScreen from '../screens/TaskGalleryScreen'; 
import ShoppingListScreen from '../screens/ShoppingListScreen';
import PhotoViewerScreen from '../screens/PhotoViewerScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2c3e50',
        },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Projetos do Empreiteiro' }}
      />
      <Stack.Screen
        name="ProjectDetail"
        component={ProjectDetailScreen}
        options={{ title: 'Detalhes' }}
      />
      <Stack.Screen
        name="AddTask" 
        component={AddTaskScreen}
        options={{ title: 'Adicionar Nova Tarefa' }}
      />
      <Stack.Screen 
        name="AddProject" 
        component={AddProjectScreen} 
        options={{ title: 'Cadastrar Nova Obra' }} 
      />
      <Stack.Screen 
        name="StockControlScreen" 
        component={StockControlScreen} 
        options={{ title: 'Controle de Estoque' }} 
      />
      <Stack.Screen 
        name="FinishedProjects" 
        component={FinishedProjectsScreen} 
        options={{ title: 'Histórico de Projetos' }} 
      />  
      <Stack.Screen 
        name="TaskGalleryScreen"
        component={TaskGalleryScreen} 
        options={{ title: 'Galeria da Tarefa' }} 
      />
      
      <Stack.Screen 
      name="PhotoViewer" 
      component={PhotoViewerScreen}
      options={{ title: 'Visualizador de Foto' }}
      />

      <Stack.Screen 
                name="ShoppingListScreen" 
                component={ShoppingListScreen} 
                options={{ title: 'Lista de Compras' }} 
      />
    </Stack.Navigator>
    
  );
}

export default AppNavigator;