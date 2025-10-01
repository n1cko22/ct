import { PillTabBar } from '@/components/PillTabBar';
import { Tabs } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

export default function TabsLayout() {
return (
   <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          height: 0, // hide default bar
        },
      }}
      tabBar={(props) => <PillTabBar {...props} />}
    >
<Tabs.Screen name="index" options={{ tabBarIcon: ({ focused }) => <Icon label="🐾" focused={focused} /> }} />
<Tabs.Screen name="chats" options={{ tabBarIcon: ({ focused }) => <Icon label="💬" focused={focused} /> }} />
<Tabs.Screen name="profile" options={{ tabBarIcon: ({ focused }) => <Icon label="👤" focused={focused} /> }} />
</Tabs>
);
}

const Icon = ({ label, focused }: { label: string; focused: boolean }) => (
<View style={{ backgroundColor: focused ? '#ffd6ea' : '#ffffff', paddingVertical: 8 }}>
<Text style={{ fontSize: 18 }}>{label}</Text>
</View>
);