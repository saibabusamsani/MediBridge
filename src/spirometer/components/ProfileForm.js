import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import {styles} from './ProfileForm.styles';

const ProfileForm = ({
  profile,
  onProfileChange,
  onSubmit,
  isLoading,
  initializationStatus,
  predictedValues,
  MAX_INIT_ATTEMPTS,
}) => {
  const handleInputChange = (field, value) => {
    onProfileChange({...profile, [field]: value});
  };

  const PREDICTION_LIBRARIES = [
    {key: 'GLI', label: 'Global Lung Initiative'},
    {key: 'NHANES', label: 'NHANES III'},
    {key: 'ERS', label: 'European Respiratory Society'},
    {key: 'Perez_Padilla_PLATINO', label: 'Perez-Padilla PLATINO'},
  ];

  const ETHNICITY_OPTIONS = [
    {key: 'Caucasian', label: 'Caucasian'},
    {key: 'African_American', label: 'African American'},
    {key: 'North_East_Asian', label: 'North East Asian'},
    {key: 'South_East_Asian', label: 'South East Asian'},
    {key: 'Latin_American', label: 'Latin American'},
    {key: 'Other', label: 'Other'},
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Patient Information</Text>
      {/* Initialization Status */}
      {initializationStatus.attempts > 0 && (
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Initialization Status</Text>
          <Text style={styles.statusText}>
            Attempts: {initializationStatus.attempts}
          </Text>
          <Text style={styles.statusText}>
            Status:{' '}
            {initializationStatus.isInitializing ? 'Initializing...' : 'Ready'}
          </Text>
          <Text style={styles.statusText}>
            Native Ready: {initializationStatus.nativeReady ? 'Yes' : 'No'}
          </Text>
          {initializationStatus.lastError && (
            <Text style={styles.errorText}>
              Last Error: {initializationStatus.lastError}
            </Text>
          )}
        </View>
      )}

      {/* Patient Form Fields */}
      <View style={styles.formSection}>
        {[
          {
            key: 'firstName',
            label: 'First Name',
            placeholder: 'Enter first name',
          },
          {key: 'lastName', label: 'Last Name', placeholder: 'Enter last name'},
          {
            key: 'age',
            label: 'Age',
            placeholder: 'Enter age',
            keyboardType: 'numeric',
          },
          {
            key: 'height',
            label: 'Height (cm)',
            placeholder: 'Enter height',
            keyboardType: 'numeric',
          },
          {
            key: 'weight',
            label: 'Weight (kg)',
            placeholder: 'Enter weight',
            keyboardType: 'numeric',
          },
        ].map(field => (
          <View key={field.key} style={styles.inputGroup}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={styles.input}
              value={String(profile[field.key] || '')}
              onChangeText={value =>
                handleInputChange(
                  field.key,
                  field.keyboardType === 'numeric' ? Number(value) || 0 : value,
                )
              }
              placeholder={field.placeholder}
              keyboardType={field.keyboardType || 'default'}
              placeholderTextColor="#999"
            />
          </View>
        ))}

        {/* Gender Selection */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gender</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={profile.gender}
              onValueChange={value => handleInputChange('gender', value)}
              style={styles.picker}>
              <Picker.Item label="Male" value="male" />
              <Picker.Item label="Female" value="female" />
            </Picker>
          </View>
        </View>

        {/* Prediction Library */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Prediction Library</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={profile.library}
              onValueChange={value => handleInputChange('library', value)}
              style={styles.picker}>
              {PREDICTION_LIBRARIES.map(lib => (
                <Picker.Item key={lib.key} label={lib.label} value={lib.key} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Ethnicity */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ethnicity</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={profile.ethnicity}
              onValueChange={value => handleInputChange('ethnicity', value)}
              style={styles.picker}>
              {ETHNICITY_OPTIONS.map(eth => (
                <Picker.Item key={eth.key} label={eth.label} value={eth.key} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
        onPress={onSubmit}
        disabled={isLoading}>
        <Text style={styles.submitButtonText}>
          {isLoading || initializationStatus.isInitializing
            ? `${
                initializationStatus.isInitializing
                  ? `Initializing... (${initializationStatus.attempts}/${MAX_INIT_ATTEMPTS})`
                  : 'Processing...'
              }`
            : 'Initialize System & Continue'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ProfileForm;
