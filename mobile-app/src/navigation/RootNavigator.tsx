import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

import DashboardScreen from '../screens/DashboardScreen';
import AlertsScreen from '../screens/AlertsScreen';
import ContactsScreen from '../screens/ContactsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import AlertDetailScreen from '../screens/AlertDetailScreen';

// Bottom tab navigator for the main screens
const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false, // each screen renders its own title
        tabBarActiveTintColor: '#0891b2',
        tabBarInactiveTintColor: '#64748b',
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen
        name='Dashboard'
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <Icon name='gauge' color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name='Alerts'
        component={AlertsScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <Icon name='shield-check' color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name='Contacts'
        component={ContactsScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <Icon name='account-group' color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name='Notifications'
        component={NotificationsScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <Icon name='bell' color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Root stack: tabs + alert detail
const RootStack = createStackNavigator();

export default function RootNavigator() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name='Tabs' component={TabNavigator} />
      <RootStack.Screen
        name='AlertDetail'
        component={AlertDetailScreen}
        options={{
          headerShown: true,
          title: 'Alert Details',
          headerStyle: { backgroundColor: '#0891b2' },
          headerTintColor: '#ffffff',
        }}
      />
    </RootStack.Navigator>
  );
}
