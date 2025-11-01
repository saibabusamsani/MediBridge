import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import {styles} from './DeviceConnection.styles';
import Icon from 'react-native-vector-icons/MaterialIcons';

const DeviceConnection = ({
  profile,
  isInitialized,
  isConnected,
  connectedDevice,
  batteryStatus,
  isScanning,
  isLoading,
  discoveredDevices,
  selectedDevice,
  selectedTestType,
  testTypes,
  onScan,
  onConnect,
  onStartTest,
  onTestTypeChange,
  savedDevice, // NEW
  onConnectToSaved, // NEW
  onDisconnect,
  onRemoveSavedDevice, // NEw
  isConnecting, // From useSafeySpiro
  connectingDevice, // From useSafeySpiro
  connectionMessage,
  error,
  clearError,
}) => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Device Connection</Text>

      {/* Patient Summary */}
      {/* <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>Patient Summary</Text>
        <Text style={styles.summaryText}>
          {profile.firstName} {profile.lastName}, {profile.age} years
        </Text>
        <Text style={styles.summaryText}>
          {profile.height}cm, {profile.weight}kg, {profile.gender}
        </Text>
        <Text style={styles.summaryText}>
          Library: {profile.library} | Ethnicity: {profile.ethnicity}
        </Text>
      </View> */}

      {/* NEW: Saved Device Section */}
      {savedDevice && (
        <View style={styles.savedDeviceRow}>
          {/* Radio Button Indicator */}
          <View
            style={[
              styles.radioButton,
              isConnected && connectedDevice?.address === savedDevice.address
                ? styles.radioConnected
                : isConnecting &&
                  connectingDevice?.address === savedDevice.address
                ? styles.radioConnecting
                : styles.radioDisconnected,
            ]}>
            {isConnecting &&
            connectingDevice?.address === savedDevice.address ? (
              <ActivityIndicator size="small" color="#ffc107" />
            ) : (
              <View
                style={[
                  styles.radioInner,
                  isConnected &&
                  connectedDevice?.address === savedDevice.address
                    ? styles.radioInnerConnected
                    : styles.radioInnerDisconnected,
                ]}
              />
            )}
          </View>

          {/* Device Name with MAC suffix */}
          <TouchableOpacity
            style={styles.deviceNameContainer}
            onPress={onConnectToSaved}
            disabled={
              isLoading ||
              isConnecting ||
              (isConnected && connectedDevice?.address === savedDevice.address)
            }>
            <Text style={styles.deviceNameText}>
              {savedDevice?.name ?? 'Saved device'}
              {savedDevice?.address
                ? ` (${String(savedDevice.address).slice(-2)})`
                : ''}{' '}
            </Text>
            <Text
              style={[
                styles.deviceStatusText,
                isConnecting &&
                  connectingDevice?.address === savedDevice.address &&
                  styles.connectingStatusText,
              ]}>
              {isConnected && connectedDevice?.address === savedDevice.address
                ? 'Connected'
                : isConnecting &&
                  connectingDevice?.address === savedDevice.address
                ? connectionMessage || 'Connecting...' // Dynamic message from useSafeySpiro
                : 'Device Not Found Tap to Search'}
            </Text>
          </TouchableOpacity>

          {/* Delete Icon */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => {
              Alert.alert(
                'Remove Saved Device',
                'Are you sure you want to forget this device? This will also disconnect if currently connected.',
                [
                  {text: 'Cancel', style: 'cancel'},
                  {
                    text: 'Remove',
                    style: 'destructive',

                    onPress: async () => {
          try {
            // If this saved device is currently connected, disconnect first
            if (isConnected && connectedDevice?.address === savedDevice?.address) {
              await onDisconnect?.();  // NEW
            }
            await onRemoveSavedDevice?.(); // forget the saved device
          } catch (e) {
            console.warn('Failed to remove device:', e);
          }
        },
                    
                  },
                ],
              );
            }}
            disabled={isLoading}>
            <Icon name="delete" size={20} color="#dc3545" />
          </TouchableOpacity>
        </View>
      )}

      {/* Scan Button */}
      {/* Scan Button - Hide when connected */}
      {!isConnected && (
        <>
          {isLoading && isScanning ? (
            <>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.scanningText}>Scanning...</Text>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.button, isScanning && styles.scanButtonActive]}
              onPress={() => {
                console.log('🔍 Scan button pressed', {
                  isInitialized,
                  isLoading,
                  isConnecting,
                });
                onScan();
              }}
              disabled={!isInitialized || isScanning} // Allow scanning during connection attempts
            >
              <Text style={styles.buttonText}>
                {isScanning ? 'Stop Scan' : 'Start Device Scan'}
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {/* System Status */}
      <View style={styles.statusCard}>
        <Text style={styles.cardTitle}>Device Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Initialized:</Text>
          <Text
            style={[
              styles.statusValue,
              {color: isInitialized ? '#4CAF50' : '#F44336'},
            ]}>
            {isInitialized ? 'Yes' : 'No'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Connected:</Text>
          <Text
            style={[
              styles.statusValue,
              {color: isConnected ? '#4CAF50' : '#F44336'},
            ]}>
            {isConnected ? 'Yes' : 'No'}
          </Text>
        </View>
        {connectedDevice && (
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Device:</Text>
            <Text style={styles.statusValue}>{connectedDevice.name}</Text>
          </View>
        )}
        {batteryStatus && (
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Battery:</Text>
            <Text style={styles.statusValue}>{batteryStatus}</Text>
          </View>
        )}
      </View>

      {/* Error Display */}
      {/* {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.clearErrorButton} onPress={clearError}>
            <Text style={styles.clearErrorButtonText}>Clear Error</Text>
          </TouchableOpacity>
        </View>
      )} */}

      {/* Scanning Status */}
      {!isConnected && isScanning && (
        <View style={styles.scanningStatus}>
          <ActivityIndicator color="#1565C0" />
          <Text style={styles.scanningText}>
            Scanning for devices... Found {discoveredDevices.length}
          </Text>
        </View>
      )}

      {/* Device List */}
      {/* Device List with Real-Time Connection States */}
      {!isConnected && discoveredDevices.length > 0 && (
        <View style={styles.deviceList}>
          <Text style={styles.cardTitle}>Available Devices</Text>
          {discoveredDevices.map(device => {
            const isDeviceConnecting =
              isConnecting && connectingDevice?.address === device.address;
            const isDeviceConnected =
              isConnected && connectedDevice?.address === device.address;
            const isDeviceSelected =
              selectedDevice?.address === device.address && !isConnecting;

            console.log('🔍 Device render state:', {
              deviceAddress: device.address,
              isDeviceConnecting,
              isDeviceConnected,
              isDeviceSelected,
            });

            return (
              <TouchableOpacity
                key={device.address}
                style={[
                  styles.deviceItem,
                  isDeviceSelected && styles.selectedDevice,
                  isDeviceConnected && styles.connectedDevice,
                  isDeviceConnecting && styles.connectingDevice,
                ]}
                onPress={() => {
                  console.log('📱 Device selected for connection:', device);
                  onConnect(device);
                }}
                disabled={isDeviceConnecting} // Only disable the connecting device
              >
                <View style={styles.deviceInfo}>
                  <Text style={styles.deviceName}>
                    {device.name || 'SafeySpirometer'}
                  </Text>
                  <Text style={styles.deviceAddress}>{device.address}</Text>
                </View>
                <View style={styles.deviceStatus}>
                  {isDeviceConnected ? (
                    <Text style={styles.connectedIndicator}>✓ Connected</Text>
                  ) : isDeviceConnecting ? (
                    <View style={styles.connectingIndicator}>
                      <ActivityIndicator size="small" color="#ffc107" />
                      <Text style={styles.connectingText}>Connecting...</Text>
                    </View>
                  ) : isDeviceSelected ? (
                    <Text style={styles.selectedIndicator}>Selected</Text>
                  ) : (
                    <Text style={styles.availableIndicator}>Available</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* No Devices Found */}
      {!isConnected && !isScanning && discoveredDevices.length === 0 && (
        <View style={styles.noDevicesCard}>
          <Text style={styles.noDevicesTitle}>No Devices Found</Text>
          <Text style={styles.noDevicesText}>
            Make sure your SafeySpirometer is powered on and in pairing mode.
          </Text>
        </View>
      )}

      {/* Test Type Selection */}
      {/* {isConnected && (
        <View style={styles.testTypeCard}>
          <Text style={styles.cardTitle}>Select Test Type</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedTestType.key}
              onValueChange={onTestTypeChange}
              style={styles.picker}>
              {testTypes.map(type => (
                <Picker.Item
                  key={type.key}
                  label={type.label}
                  value={type.key}
                />
              ))}
            </Picker>
          </View>

          <View style={styles.testTypeDescription}>
            <Text style={styles.descriptionText}>
              {selectedTestType.key === 'FVL'
                ? '📊 Flow Volume Loop: Real-time graph display'
                : '💧 Volume Capacity: Liquid animation display'}
            </Text>
          </View>
        </View>
      )} */}

      {/* Start Test Button */}
      {isConnected && batteryStatus && (
        <TouchableOpacity
          style={[styles.button, styles.startTestButton]}
          onPress={onStartTest}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Start Spirometry Test</Text>
          )}
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

export default DeviceConnection;
