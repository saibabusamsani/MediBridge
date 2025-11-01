// ErrorHandler.js - Enhanced for trial management
import React from 'react';
import {Alert} from 'react-native';

let currentAlert = null;
let lastAlertTime = 0;
let lastAlertCode = null;

export const createErrorHandler = callbacks => {
  const {
    onRetryTrial,
    onReconnectDevice,
    onNavigateToConnection,
    onClearError,
    onAddTrial, // NEW: Add trial callback
    onSkipTrial, // NEW: Skip trial callback
    onEndSession, // NEW: End session callback
  } = callbacks;

  return errorData => {
    const {code, message, context = {}} = errorData;
    const currentTime = Date.now();

    const now = Date.now();
    const tooSoon = code === lastAlertCode && now - lastAlertTime < 2000;
    if (code !== 'INF_17' && (currentAlert || tooSoon)) {
      console.log(`🚫 Preventing duplicate ${code} alert`);
      return;
    }
    currentAlert = code;
    lastAlertTime = now;
    lastAlertCode = code;

    const clearAlertState = () => {
      currentAlert = null;
      setTimeout(() => {
        if (Date.now() - lastAlertTime >= 5000) {
          lastAlertCode = null;
        }
      }, 5000);
    };

    // Enhanced error handling based on trial context
    const isInTrial = context.isTrialActive || false;
    const trialNumber = context.currentTrialNumber || 1;
    const sessionType = context.sessionType || 'pre';
    const canAddTrial = context.canAddTrial || false;

    switch (code) {
      case 'INF_17': {
        // Insufficient breathing data
        const title = `${
          sessionType === 'pre' ? 'Pre-' : 'Post-'
        }Trial ${trialNumber}: Insufficient Data`;

        // follow-up prompt after showing the breathing guide
        const showAfterGuidePrompt = () =>
          setTimeout(() => {
            Alert.alert(
              'Ready to Continue?',
              'Would you like to retry this trial or add a new one?',
              [
                {text: 'Retry Trial', onPress: onRetryTrial},
                ...(canAddTrial
                  ? [{text: 'Add New Trial', onPress: onAddTrial}]
                  : []),
                {text: 'Close', style: 'cancel', onPress: clearAlertState},
              ],
              {cancelable: true, onDismiss: clearAlertState},
            );
          }, 0);

        // show the main alert on the next tick so it can't be swallowed by UI churn
        setTimeout(() => {
          Alert.alert(
            title,
            'Not enough data was collected during this trial.\n\n' +
              'This usually means:\n' +
              '• The breathing maneuver was too short\n' +
              "• The breath wasn't strong enough\n" +
              '• Device connection was briefly interrupted\n\n' +
              'What would you like to do?',
            [
              {
                text: 'View Breathing Guide',
                onPress: () => {
                  clearAlertState();
                  showDetailedBreathingGuide(showAfterGuidePrompt);
                },
              },
              {
                text: 'Retry Trial',
                onPress: () => {
                  clearAlertState();
                  onRetryTrial();
                },
              },
              ...(canAddTrial
                ? [
                    {
                      text: 'Add New Trial',
                      onPress: () => {
                        clearAlertState();
                        onAddTrial();
                      },
                    },
                  ]
                : []),
              {text: 'Close', style: 'cancel', onPress: clearAlertState},
            ],
            {cancelable: false, onDismiss: clearAlertState},
          );
        }, 0);

        break;
      }

      case 'INF_13': // Poor quality maneuver
        Alert.alert(
          `${
            sessionType === 'pre' ? 'Pre-' : 'Post-'
          }Trial ${trialNumber}: Insufficient blow`,
          'Your breathing technique needs improvement for accurate results.\n\n' +
            '🫁 KEY POINTS:\n' +
            '• Take the biggest breath possible\n' +
            '• Blast out air as hard and fast as you can\n' +
            '• Continue until completely empty (6+ seconds)\n' +
            "• Don't stop or hesitate during the test",
          [
            {
              text: 'Retry Now',
              onPress: () => {
                clearAlertState();
                onRetryTrial();
              },
              style: 'default',
            },
            ...(canAddTrial
              ? [
                  {
                    text: 'Skip & Add New',
                    onPress: () => {
                      clearAlertState();
                      onAddTrial();
                    },
                  },
                ]
              : []),
          ],
          {
            cancelable: false,
            onDismiss: clearAlertState,
          },
        );
        break;

      case 'INF_18': // Test timeout
        Alert.alert(
          `${
            sessionType === 'pre' ? 'Pre-' : 'Post-'
          }Trial ${trialNumber}: Timeout`,
          'The trial took too long to complete.\n\n' +
            'This might be because:\n' +
            '• You hesitated during the test\n' +
            "• The device didn't detect the start\n" +
            '• Connection issues occurred\n\n' +
            "Let's try again with a quick, forceful start.",
          [
            {
              text: 'Retry Trial',
              onPress: () => {
                clearAlertState();
                onRetryTrial();
              },
            },
            ...(canAddTrial
              ? [
                  {
                    text: 'Add New Trial',
                    onPress: () => {
                      clearAlertState();
                      onAddTrial();
                    },
                  },
                ]
              : []),
          ],
        );
        break;

      case 'INF_19': // Poor signal quality
        Alert.alert(
          'Signal Quality Issue',
          'Poor signal detected during the trial.\n\n' +
            'Please check:\n' +
            '• Device is close to phone/tablet\n' +
            '• No interference from other devices\n' +
            '• Device battery level is adequate',
          [
            {text: 'Check Connection', onPress: onReconnectDevice},
            {text: 'Retry Trial', onPress: onRetryTrial},
            {text: 'Cancel', style: 'cancel', onPress: onClearError},
          ],
        );
        break;

      case 'INF_14': // Device disconnected
        Alert.alert(
          'Device Disconnected',
          'The spirometry device was disconnected during the trial.\n\n' +
            'Your progress has been saved.',
          [
            {
              text: 'Reconnect',
              onPress: () => {
                clearAlertState();
                onReconnectDevice();
              },
            },
            {
              text: 'Go to Connection',
              onPress: () => {
                clearAlertState();
                onNavigateToConnection();
              },
            },
          ],
        );
        break;

      case 'INF_201': // Data validation failed
        Alert.alert(
          'Data Validation Failed',
          `${
            sessionType === 'pre' ? 'Pre-' : 'Post-'
          }Trial ${trialNumber} data validation failed.\n\n` +
            'This could be due to:\n' +
            '• Irregular breathing pattern\n' +
            '• Device sensor issues\n' +
            '• Environmental interference',
          [
            {text: 'Retry Trial', onPress: onRetryTrial},
            ...(canAddTrial
              ? [{text: 'Add New Trial', onPress: onAddTrial}]
              : []),
            {text: 'End Session', style: 'cancel', onPress: onEndSession},
          ],
        );
        break;

      case 'INF_202': // Quality check failed
        Alert.alert(
          'Quality Standards Not Met',
          `${
            sessionType === 'pre' ? 'Pre-' : 'Post-'
          }Trial ${trialNumber} did not meet quality standards.\n\n` +
            'For reliable results, we need a better trial.',
          [
            {
              text: 'View Tips',
              onPress: () => {
                clearAlertState();
                showQualityImprovementTips();
              },
            },
            {text: 'Retry Trial', onPress: onRetryTrial},
            ...(canAddTrial
              ? [{text: 'Add New Trial', onPress: onAddTrial}]
              : []),
            {text: 'Accept & Continue', onPress: onClearError},
            {text: 'End Session', style: 'cancel', onPress: onEndSession},
          ],
        );
        break;

      case 'MAX_TRIALS_REACHED':
        Alert.alert(
          'Maximum Trials Reached',
          `You have completed the maximum number of ${sessionType}-trials.\n\n` +
            'You can now:\n' +
            '• Generate a report with current data\n' +
            (sessionType === 'pre' ? '• Start post-medication trials\n' : '') +
            '• End the session',
          [
            {text: 'Generate Report', onPress: () => onClearError()},
            ...(sessionType === 'pre'
              ? [{text: 'Start Post-Trials', onPress: onAddTrial}]
              : []),
            {text: 'End Session', onPress: onEndSession},
          ],
        );
        break;

      case 'SESSION_TIMEOUT':
        Alert.alert(
          'Session Timeout',
          'The test session has been inactive for too long.\n\n' +
            'Your progress has been saved automatically.',
          [
            {text: 'Continue Session', onPress: onRetryTrial},
            {text: 'End Session', onPress: onEndSession},
          ],
        );
        break;

      default: {
        const normalized = `${String(code || '')} ${String(
          message || '',
        )}`.toLowerCase();

        // Enhanced default error handling
        console.log('c3c', message);
        if (
          normalized.includes('device not found') ||
          normalized.includes('no such device') ||
          normalized.includes('not discover') ||
          code === 'INF_14' || // connection error
          code === 'INF_15' // connection error
        ) {
          Alert.alert(
            'Device Not Found',
            'Your saved spirometer isn’t available.\n\nTips:\n• Turn the device on\n• Keep it close to the phone\n• Ensure the LED is blinking\n\nWhat would you like to do?',
            [
              {
                text: 'Scan & Connect',
                onPress: () => {
                  try {
                    clearAlertState?.();
                  } catch {}
                  onNavigateToConnection?.(); // go to your manual connection screen
                },
              },

              {
                text: 'Dismiss',
                style: 'cancel',
                onPress: () => {
                  try {
                    clearAlertState?.();
                  } catch {}
                  onClearError?.();
                },
              },
            ],
            {
              cancelable: true,
              onDismiss: () => {
                try {
                  clearAlertState?.();
                } catch {}
              },
            },
          );
          break;
        }
        Alert.alert(
          'Test Error',
          `An error occurred during ${sessionType}-trial ${trialNumber}:\n\n${message}`,
          [
            {text: 'Retry', onPress: onRetryTrial},
            ...(canAddTrial
              ? [{text: 'Add New Trial', onPress: onAddTrial}]
              : []),
            {text: 'End Session', onPress: onEndSession},
          ],
        );
        break;
      }
    }
  };
};

// Enhanced helper functions for better user guidance

const showDetailedBreathingGuide = onComplete => {
  Alert.alert(
    'Complete Breathing Technique Guide',
    '🫁 PREPARATION (30 seconds):\n' +
      '• Sit upright with feet flat on floor\n' +
      '• Remove any gum, food, or dentures\n' +
      '• Loosen tight clothing around chest\n' +
      '• Rest and breathe normally\n\n' +
      '💨 EXECUTION TECHNIQUE:\n' +
      '• Take the biggest breath of your life\n' +
      '• Fill your lungs completely\n' +
      '• Seal lips completely around mouthpiece\n' +
      '• BLAST out air like blowing up a balloon\n' +
      "• Keep going until you can't breathe out anymore\n" +
      "• Don't cough, stop, or hesitate\n\n" +
      '⏱️ TIMING GOALS:\n' +
      '• Total test should last 6+ seconds\n' +
      '• Most air comes out in first 3 seconds\n' +
      '• Continue until no more air comes out',
    [{text: 'Got It!', onPress: onComplete}],
  );
};

const showPracticeMode = onComplete => {
  Alert.alert(
    'Practice Mode Instructions',
    "Let's practice the breathing technique:\n\n" +
      "1. Take a deep breath now (don't blow yet)\n" +
      '2. Hold it for 2 seconds\n' +
      '3. Now imagine blasting out as hard as possible\n' +
      '4. Continue until completely empty\n\n' +
      'Key: The first 2 seconds determine success!\n' +
      'Start fast and strong, then maintain effort.',
    [
      {text: 'Practice Again', onPress: () => showPracticeMode(onComplete)},
      {text: "I'm Ready!", onPress: onComplete},
    ],
  );
};

const showQualityImprovementTips = () => {
  Alert.alert(
    'Quality Improvement Tips',
    '🎯 FOR BETTER RESULTS:\n\n' +
      'SPEED & FORCE:\n' +
      '• Explode out with maximum effort\n' +
      "• Think 'emergency' - blow like your life depends on it\n\n" +
      'CONSISTENCY:\n' +
      '• Same technique every trial\n' +
      "• Don't hold back - give 100% effort\n\n" +
      'DURATION:\n' +
      '• Keep blowing until no more air comes out\n' +
      '• Ignore the urge to stop early\n\n' +
      'COMMON MISTAKES TO AVOID:\n' +
      '❌ Starting too slowly\n' +
      '❌ Stopping when you feel empty\n' +
      '❌ Coughing during the test\n' +
      '❌ Not sealing lips properly',
    [{text: 'Understood!'}],
  );
};

export default createErrorHandler;
