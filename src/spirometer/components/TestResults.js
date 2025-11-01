import React, {useEffect, useState, forwardRef, useImperativeHandle} from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import RNFS from 'react-native-fs';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import {useChartData} from '../hooks/useChartData';
import ClinicalFlowVolumeChart from './charts/ClinicalFlowVolumeChart';
import {styles} from './TestResults.styles';
const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
// Responsive scaling functions
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

import Pdf from 'react-native-pdf'; // Option 1: react-native-pdf
import {appColor} from '../../assets/colors';

const scale = size => (screenWidth / guidelineBaseWidth) * size;
const verticalScale = size => (screenHeight / guidelineBaseHeight) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Screen type detection
const isTablet = screenWidth >= 768;
const isSmallScreen = screenWidth < 350;

const TestResults = forwardRef (({
  profile,
  selectedTestType,
  processedResults,
  predictedValues,
  interpretation,
  suggestedDiagnosis,
  sessionScore,
  flowData = [],
  volumeData = [],
  timeData = [],
  onBase64Data, // NEW: Base64 callback prop from HomeScreen
}, ref) => {
  //  console.log('=== TestResults Debug ===');
  // console.log('processedResults:', processedResults);
  // console.log('predictedValues:', predictedValues);
  // console.log('processedResults keys:', processedResults ? Object.keys(processedResults) : 'null/undefined');
  // console.log('predictedValues keys:', predictedValues ? Object.keys(predictedValues) : 'null/undefined');
  const [activeTab, setActiveTab] = useState('pre');
  const [chartType, setChartType] = useState('flowVolume');
  const [selectedTrial, setSelectedTrial] = useState('all');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [pdfUri, setPdfUri] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  const {
    flowVolumeData,
    volumeTimeData,
    chartData,
    updateChartData,
    resetChartData,
  } = useChartData();

  // Complete parameter list matching Android TestResultAdapter
  const allParameters = [
    {key: 'fvc', name: 'FVC', fullName: 'Forced Vital Capacity', unit: 'L'},
    {
      key: 'fev1',
      name: 'FEV1',
      fullName: 'Forced Expiratory Volume (1s)',
      unit: 'L',
    },
    {
      key: 'fev1FvcRatio',
      name: 'FEV1/FVC',
      fullName: 'FEV1/FVC Ratio',
      unit: '%',
    },
    {key: 'pef', name: 'PEF', fullName: 'Peak Expiratory Flow', unit: 'L/s'},
    {
      key: 'fef25',
      name: 'FEF25',
      fullName: 'Forced Expiratory Flow at 25%',
      unit: 'L/s',
    },
    {
      key: 'fef50',
      name: 'FEF50',
      fullName: 'Forced Expiratory Flow at 50%',
      unit: 'L/s',
    },
    {
      key: 'fef75',
      name: 'FEF75',
      fullName: 'Forced Expiratory Flow at 75%',
      unit: 'L/s',
    },
    {
      key: 'fef2575',
      name: 'FEF2575',
      fullName: 'Forced Expiratory Flow 25-75%',
      unit: 'L/s',
    },
    {
      key: 'fivc',
      name: 'FIVC',
      fullName: 'Forced Inspiratory Vital Capacity',
      unit: 'L',
    },
    {
      key: 'fiv1',
      name: 'FIV1',
      fullName: 'Forced Inspiratory Volume (1s)',
      unit: 'L',
    },
    {key: 'pif', name: 'PIF', fullName: 'Peak Inspiratory Flow', unit: 'L/s'},
    {key: 'fet', name: 'FET', fullName: 'Forced Expiratory Time', unit: 's'},
    {key: 'tv', name: 'TV', fullName: 'Tidal Volume', unit: 'L'},
    {key: 'erv', name: 'ERV', fullName: 'Expiratory Reserve Volume', unit: 'L'},
    {
      key: 'irv',
      name: 'IRV',
      fullName: 'Inspiratory Reserve Volume',
      unit: 'L',
    },
    {key: 'ic', name: 'IC', fullName: 'Inspiratory Capacity', unit: 'L'},
  ];
  //  Get current trial data based on selected tab and trial
  const getCurrentTrialData = () => {
    // console.log('🔍 getCurrentTrialData called:', {
    //   activeTab,
    //   selectedTrial,
    //   hasProcessedResults: !!processedResults,
    // });
    if (!processedResults) return null;

    // Always start from the filtered list
    const trialCollection = getAvailableTrials();

    if (trialCollection.length === 0) {
      const fallback =
        processedResults.bestTrial || processedResults.currentTrial || null;
      return fallback;
    }

    // Choose trial
    let current = null;
    if (selectedTrial === 'best' || selectedTrial === 'all') {
      current = trialCollection.reduce((best, cur) => {
        const bScore = (best?.fvc || 0) + (best?.fev1 || 0);
        const cScore = (cur?.fvc || 0) + (cur?.fev1 || 0);
        return cScore > bScore ? cur : best;
      }, trialCollection[0]);
    } else if (typeof selectedTrial === 'number') {
      current =
        trialCollection.find(t => t.trialNumber === selectedTrial) ||
        trialCollection[0];
    } else {
      current = trialCollection[0];
    }

    // Final sanity/logs
    // console.log('✅ currentTrialData chosen:', {
    //   trialNumber: current?.trialNumber,
    //   type: current?.testTypeName,
    //   flowData: current?.flowData?.length || 0,
    //   volumeData: current?.volumeData?.length || 0,
    //   timeData: current?.timeData?.length || 0,
    //   fvc: current?.fvc,
    //   fev1: current?.fev1,
    // });

    return current;
  };

  // Get available trials for current tab
  const getAvailableTrials = () => {
    if (!processedResults) {
      // console.log('❌ No processedResults for getAvailableTrials');
      return [];
    }

    // Build base collection (supports both new and legacy shapes)
    let trialCollection = [];
    if (processedResults.preTrials || processedResults.postTrials) {
      trialCollection =
        activeTab === 'pre'
          ? processedResults.preTrials || []
          : processedResults.postTrials || [];
    } else if (
      processedResults.fvc !== undefined ||
      processedResults.bestTrial
    ) {
      const single = processedResults.bestTrial || processedResults;
      trialCollection = [single];
    }

    // Filter by requested test type
    // selectedTestType?.key === 'BOTH' ? ['FEVC', 'FVL'] : [selectedTestType?.key || 'FEVC'];
    const want = selectedTestType?.key || 'FEVC';
    const supportsFVL = t =>
      (t.flowData?.length ?? 0) > 0 && (t.volumeData?.length ?? 0) > 0;
    const supportsFEVC = t => (t.timeData?.length ?? 0) > 0;

    trialCollection = trialCollection.filter(t => {
      if (want === 'BOTH') return supportsFEVC(t) || supportsFVL(t);
      if (want === 'FVL') return supportsFVL(t);
      return supportsFEVC(t); // FEVC
    });

    // console.log(' Available trials for', activeTab, {
    //   count: trialCollection.length,
    //   trials: trialCollection.map(t => ({
    //     number: t.trialNumber,
    //     type: t.testTypeName,
    //     fvc: t.fvc,
    //     fev1: t.fev1,
    //   })),
    // });

    return trialCollection;
  };

  // FIXED: Update chart data when selection changes
  useEffect(() => {
    const currentTrialData = getCurrentTrialData();
    const testType = chartType === 'flowVolume' ? 'FVL' : 'FEVC'; // Map chart type to test type

    // console.log(' Updating chart data:', {
    //   testType,
    //   hasCurrentTrialData: !!currentTrialData,
    //   chartType,
    //   activeTab,
    //   selectedTrial,
    //   flowDataLength: currentTrialData?.flowData?.length || 0,
    //   volumeDataLength: currentTrialData?.volumeData?.length || 0,
    //   timeDataLength: currentTrialData?.timeData?.length || 0
    // });

    if (
      currentTrialData &&
      (currentTrialData.flowData ||
        currentTrialData.volumeData ||
        currentTrialData.timeData)
    ) {
      // Prepare trial data for chart processing
      const trialDataForChart = {
        flow: currentTrialData.flowData || [],
        volume: currentTrialData.volumeData || [],
        time: currentTrialData.timeData || [],
      };

      // console.log(' Chart data being processed:', {
      //   flow: trialDataForChart.flow.length,
      //   volume: trialDataForChart.volume.length,
      //   time: trialDataForChart.time.length
      // });

      updateChartData(trialDataForChart, testType);
    } else {
      // console.log(' No chart data available, resetting');
      resetChartData();
    }
  }, [
    activeTab,
    selectedTrial,
    processedResults,
    chartType,
    updateChartData,
    resetChartData,
  ]);

  const formatValue = (value, unit = '') => {
    // console.log(' formatValue called:', { value, unit, type: typeof value });

    if (value === null || value === undefined) {
      // console.log(' formatValue: null/undefined value');
      return '-';
    }

    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      // console.log('🔢 formatValue: NaN value');
      return '-';
    }

    // Format based on parameter type
    let formattedValue;
    if (unit === '%') {
      formattedValue = numValue.toFixed(1);
    } else if (unit === 's') {
      formattedValue = numValue.toFixed(2);
    } else {
      formattedValue = numValue.toFixed(2);
    }

    const result = `${formattedValue} ${unit}`.trim();
    // console.log(' formatValue result:', result);
    return result;
  };

  // === SVG chart helpers (no screenshots needed) ===
  const svgEncode = s =>
    s.replace(/[\u00A0-\u9999<>\&]/gim, c => `&#${c.charCodeAt(0)};`);

  const buildPolyline = (
    xs,
    ys,
    xMin,
    xMax,
    yMin,
    yMax,
    width,
    height,
    pad,
  ) => {
    const xRange = xMax - xMin || 1;
    const yRange = yMax - yMin || 1;
    const w = width - pad * 2;
    const h = height - pad * 2;
    const pts = [];
    for (let i = 0; i < Math.min(xs.length, ys.length); i++) {
      const x = pad + ((xs[i] - xMin) / xRange) * w;
      const y = pad + (1 - (ys[i] - yMin) / yRange) * h; // invert y
      if (Number.isFinite(x) && Number.isFinite(y))
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const makeAxes = (width, height, pad, zeroY) => {
    const axisColor = '#9aa6b2';
    return `
    <line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${
      height - pad
    }" stroke="${axisColor}" stroke-width="1"/>
    <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${
      height - pad
    }" stroke="${axisColor}" stroke-width="1"/>
    ${
      zeroY !== null
        ? `<line x1="${pad}" y1="${zeroY}" x2="${
            width - pad
          }" y2="${zeroY}" stroke="#e0e0e0" stroke-width="1" stroke-dasharray="4,4"/>`
        : ''
    }
  `;
  };

  const makeFlowVolumeSVG = (
    volume = [],
    flow = [],
    {width = 520, height = 320, pad = 32} = {},
  ) => {
    if (!volume.length || !flow.length) {
      return `<div style="padding:12px;color:#888;font-size:12px">No flow-volume data</div>`;
    }
    const vMin = Math.min(0, ...volume),
      vMax = Math.max(...volume);
    const fMin = Math.min(...flow),
      fMax = Math.max(...flow);
    const zeroY =
      pad + (1 - (0 - fMin) / (fMax - fMin || 1)) * (height - pad * 2);

    const points = buildPolyline(
      volume,
      flow,
      vMin,
      vMax,
      fMin,
      fMax,
      width,
      height,
      pad,
    );
    return `
<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:100%" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#fff"/>
    ${makeAxes(
      width,
      height,
      pad,
      Number.isFinite(zeroY) ? zeroY.toFixed(1) : null,
    )}
    <polyline points="${svgEncode(
      points,
    )}" fill="none" stroke="#0D21EC" stroke-width="2"/>
    <text x="${width - pad}" y="${
      height - 6
    }" text-anchor="end" font-size="10" fill="#334">Volume (L)</text>
    <text x="${pad}" y="${
      pad - 8
    }" text-anchor="start" font-size="10" fill="#334">Flow (L/s)</text>
  </svg>`;
  };

  const makeVolumeTimeSVG = (
    time = [],
    volume = [],
    {width = 520, height = 320, pad = 32} = {},
  ) => {
    if (!time.length || !volume.length) {
      return `<div style="padding:12px;color:#888;font-size:12px">No volume-time data</div>`;
    }
    const tMin = Math.min(0, ...time),
      tMax = Math.max(...time);
    const vMin = Math.min(0, ...volume),
      vMax = Math.max(...volume);
    const points = buildPolyline(
      time,
      volume,
      tMin,
      tMax,
      vMin,
      vMax,
      width,
      height,
      pad,
    );
    return `
  <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#fff"/>
    ${makeAxes(width, height, pad, null)}
    <polyline points="${svgEncode(
      points,
    )}" fill="none" stroke="#28a745" stroke-width="2"/>
    <text x="${width - pad}" y="${
      height - 6
    }" text-anchor="end" font-size="10" fill="#334">Time (s)</text>
    <text x="${pad}" y="${
      pad - 8
    }" text-anchor="start" font-size="10" fill="#334">Volume (L)</text>
  </svg>`;
  };

  // FIXED: Calculate percentage matching Android TestResultAdapter

  // ENHANCED: Update your existing calculatePercentage method
  const calculatePercentage = (measured, predicted) => {
    // console.log('🧮 calculatePercentage:', { measured, predicted, measuredType: typeof measured, predictedType: typeof predicted });

    if (
      measured === null ||
      measured === undefined ||
      predicted === null ||
      predicted === undefined
    ) {
      // console.log('🧮 calculatePercentage: null/undefined values');
      return 0;
    }

    const measuredNum = parseFloat(measured);
    const predictedNum = parseFloat(predicted);

    if (isNaN(measuredNum) || isNaN(predictedNum) || predictedNum === 0) {
      // console.log('🧮calculatePercentage calculatePercentage: invalid numbers', { measuredNum, predictedNum });
      return 0;
    }

    const percentage = (measuredNum / predictedNum) * 100;
    const result = Math.round(percentage * 100) / 100;

    // console.log('🧮 calculatePercentage result:', { percentage, result });
    return result;
  };

  // ENHANCED: Calculate Z-Score
  const calculateZScore = (measured, predicted) => {
    if (
      !measured ||
      !predicted ||
      predicted === 0 ||
      isNaN(measured) ||
      isNaN(predicted)
    ) {
      return 0;
    }
    // Simplified Z-score calculation (in real app, use proper reference equations)
    const zScore = (measured - predicted) / (predicted * 0.15); // 15% as standard deviation estimate
    return Math.round(zScore * 100) / 100;
  };

  // ENHANCED: Get parameter color matching Android TestResultAdapter logic
  const getParameterColor = percentage => {
    if (!percentage || isNaN(percentage)) return styles.abnormalValue;
    // Android logic: if (predicatedPer.toDouble()>=100) green else black
    return percentage >= 80 ? styles.normalValue : styles.abnormalValue;
  };

  // ENHANCED: Get LLN (Lower Limit of Normal) - simplified calculation
  const calculateLLN = predicted => {
    if (!predicted || predicted === 0) return '-';
    return (predicted * 0.8).toFixed(2); // 80% of predicted as LLN
  };

  // Enhanced PDF generation with preview
  const generateProfessionalPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      // console.log(' Generating Professional PDF Report...');
      const currentDate = new Date().toISOString().split('T')[0];
      const fileName = `SpirometryReport_${profile.firstName}_${patientId}_${currentDate}`;

      const currentTrialData = getCurrentTrialData();
      const allTrials = [
        ...(processedResults?.preTrials || []),
        ...(processedResults?.postTrials || []),
      ];
      const hasFEVC = t =>
        (t?.timeData?.length ?? 0) > 0 && (t?.volumeData?.length ?? 0) > 0;
      const fevcFallback = hasFEVC(currentTrialData)
        ? currentTrialData
        : allTrials.find(hasFEVC);

      const safeNums = arr => (arr || []).map(n => +n).filter(Number.isFinite);

      const flowArr = safeNums(currentTrialData?.flowData);
      const volArr = safeNums(currentTrialData?.volumeData);

      const timeArrVT = safeNums(
        currentTrialData?.timeData?.length
          ? currentTrialData.timeData
          : fevcFallback?.timeData,
      );
      const volArrVT = safeNums(
        currentTrialData?.volumeData?.length
          ? currentTrialData.volumeData
          : fevcFallback?.volumeData,
      );

      // Build both charts
      const flowVolumeSVG = makeFlowVolumeSVG(volArr, flowArr);
      const volumeTimeSVG = makeVolumeTimeSVG(timeArrVT, volArrVT);

      const pickBest = (trials, bestNumber) => {
        if (!trials || !trials.length) return null;
        const byNo = trials.find(t => t.trialNumber === bestNumber);
        return byNo || trials[0];
      };

      const preTrialsAll = processedResults?.preTrials || [];
      const postTrialsAll = processedResults?.postTrials || [];
      const bestNo = processedResults?.trialSummary?.bestTrialNumber;
      const bestType = (
        processedResults?.trialSummary?.bestTrialType || ''
      ).toLowerCase();

      const preBest = bestType.includes('pre')
        ? pickBest(preTrialsAll, bestNo)
        : preTrialsAll[0] || null;

      const postBest = bestType.includes('post')
        ? pickBest(postTrialsAll, bestNo)
        : postTrialsAll[0] || null;
      const patientId =
        profile?.patientId || profile?.PatientId || profile?.id || '';

      const reportData = {
        patient: profile,
        patientId,
        testType: selectedTestType,
        measured: currentTrialData,
        predicted: predictedValues,
        interpretation: interpretation,
        diagnosis: suggestedDiagnosis,
        sessionScore: sessionScore,
        pre: {
          best: preBest,
          trials: preTrialsAll.slice(0, 2),
        },
        post: postTrialsAll.length
          ? {
              best: postBest,
              trials: postTrialsAll.slice(0, 2), // top 2
            }
          : null,
        charts: {
          flowVolumeSVG, // e.g. "data:image/png;base64,...."
          volumeTimeSVG,
        },
        trialInfo: {
          activeTab,
          selectedTrial,
          preCount: processedResults?.preTrials?.length || 0,
          postCount: processedResults?.postTrials?.length || 0,
        },
      };

      const htmlContent = generateClinicalReportHTML(reportData);

      const options = {
        html: htmlContent,
        fileName: fileName,
        directory: Platform.OS === 'ios' ? 'Documents' : 'Downloads',
        width: 595, // A4 width in points
        height: 842, // A4 height in points
      };

      const file = await RNHTMLtoPDF.convert(options);
      // FIXED: Set proper file URI for both platforms
      const fileUri =
        Platform.OS === 'android' ? `file://${file.filePath}` : file.filePath;

      setPdfUri(fileUri);
      setShowPDFPreview(true);
      // NEW: Convert to Base64 and send to parent
      if (onBase64Data) {
        try {
          const base64 = await RNFS.readFile(fileUri, 'base64');
          // console.log('📄 PDF converted to Base64, length:', fileUri, base64.length);
          onBase64Data(base64);
        } catch (base64Error) {
          console.error('❌ Base64 conversion error:', base64Error);
        }
      }

      // console.log(' Professional PDF generated:', fileUri);

      // console.log(' Professional PDF generated:', file.filePath);
    } catch (error) {
      console.log('pdf error', error, error.message);

      console.error(' PDF Generation Error:', error);
      Alert.alert('PDF Generation Error', error.message);
      console.log('pdf error', error, error.message);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  useImperativeHandle(ref, () => ({
   generatePDF: generateProfessionalPDF,
 }));


  // Professional Clinical Report HTML
  const generateClinicalReportHTML = data => {
    const {
      patient,
      patientId: pidFromProp, // ✅ destructure the passed-in patientId
      testType,
      measured,
      predicted,
      interpretation,
      diagnosis,
      sessionScore,
      pre,
      post,
      charts,
    } = data;
    const fmt = (v, u = '') =>
      (v === 0 || v) && !isNaN(+v)
        ? `${(+v).toFixed(2)}${u ? ' ' + u : ''}`
        : '-';
    const pct = (m, p) => (!m || !p ? 0 : Math.round((m / p) * 10000) / 100);
    const zsc = (m, p, sd = 0.15) =>
      !m || !p ? 0 : Math.round(((m - p) / (p * sd)) * 100) / 100;
    const changePct = (postVal, preVal) =>
      !postVal || !preVal
        ? 0
        : Math.round(((postVal - preVal) / preVal) * 10000) / 100;

    // Parameters & units (align with sample PDF)
    const PARAMS = [
      {key: 'fvc', name: 'FVC', unit: 'L'},
      {key: 'fev1', name: 'FEV1', unit: 'L'},
      {key: 'fev1FvcRatio', name: 'FEV1/FVC', unit: '%'},
      {key: 'pef', name: 'PEF', unit: 'L/s'},
      {key: 'fet', name: 'FET', unit: 's'},
      // include these only when available (FVL page)
      {key: 'fivc', name: 'FIVC', unit: 'L', fvlOnly: true},
      {key: 'pif', name: 'PIF', unit: 'L/s', fvlOnly: true},
    ];

    // LLN map keys (if present)
    const LLN = {
      fvc: predicted?.llnFVC,
      fev1: predicted?.llnFEV1,
      pef: predicted?.llnPEF,
      // FEV1/FVC & FET often don’t have LLN in some sets; will print “-”
    };

    // Helper to pull value by param key from a trial object
    const val = (obj, key) =>
      obj && (obj[key] === 0 || obj[key]) ? obj[key] : undefined;

    const hasPost = !!post;
    const isFVL = !!(
      val(pre?.best, 'fivc') ||
      val(pre?.best, 'pif') ||
      val(measured, 'fivc') ||
      val(measured, 'pif')
    );

    // Build rows
    const rows = PARAMS.filter(p => !p.fvlOnly || isFVL)
      .map(p => {
        const pred = predicted?.[p.key];
        const lln = LLN[p.key];

        const preBest = val(pre?.best, p.key);
        const preT1 = val(pre?.trials?.[0], p.key);
        const preT2 = val(pre?.trials?.[1], p.key);

        const postBest = val(post?.best, p.key);
        const postT1 = val(post?.trials?.[0], p.key);
        const postT2 = val(post?.trials?.[1], p.key);

        const prePct = pct(preBest, pred);
        const preZ = zsc(preBest, pred);
        const postPct = hasPost ? pct(postBest, pred) : undefined;
        const postZ = hasPost ? zsc(postBest, pred) : undefined;
        const diffPct = hasPost ? changePct(postBest, preBest) : undefined;

        return `
        <tr>
          <td class="left">${p.name}</td>
          <td>${fmt(pred, p.unit)}</td>
          <td>${fmt(lln, p.unit)}</td>
          <td class="blue">${fmt(preBest, p.unit)}</td>
          <td>${fmt(preT1, p.unit)}</td>
          <td>${fmt(preT2, p.unit)}</td>
          <td class="blue">${prePct ? prePct.toFixed(2) : '-'}</td>
          <td class="blue">${preZ || preZ === 0 ? preZ.toFixed(2) : '-'}</td>
          ${
            hasPost
              ? `
            <td class="green">${fmt(postBest, p.unit)}</td>
            <td>${fmt(postT1, p.unit)}</td>
            <td>${fmt(postT2, p.unit)}</td>
            <td class="green">${postPct ? postPct.toFixed(2) : '-'}</td>
            <td class="green">${
              postZ || postZ === 0 ? postZ.toFixed(2) : '-'
            }</td>
            <td class="green">${
              diffPct || diffPct === 0 ? diffPct.toFixed(2) : '-'
            }</td>
          `
              : ''
          }
        </tr>
      `;
      })
      .join('');

    // Header meta
    const fullName = `${patient?.firstName ?? patient?.FirstName ?? ''} ${
      patient?.lastName ?? patient?.LastName ?? ''
    }`.trim();
    console.log('Patient Full Name:', fullName);
    const patientId = (
      patient?.id ||
      patient?.PatientId ||
      patient?.patientId ||
      ''
    ).toString();
    console.log('Patient ID:', patientId);
    const age = patient?.age ?? patient?.Age ?? '-';
    const testLabel = isFVL ? 'Flow-Volume Loop (FVL)' : 'FEVC';
    const diag = diagnosis || '-';
    const score = sessionScore || 'N/A';

    // Optional charts
    const flowImg = charts?.flowVolumeSVG || '';
    const volImg = charts?.volumeTimeSVG || '';

    return `
<!doctype html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Spirometry Report</title>
  <style>
    :root{
      --primary:#0B3D91;    /* deep medical blue */
      --accent:#0D21EC;     /* link/blue accent */
      --success:#2E7D32;    /* green for post/best */
      --ink:#111827;        /* body text */
      --muted:#6B7280;      /* secondary text */
      --pill:#E4EEF9;       /* light blue bg */
      --border:#E6EAF2;     /* gray-blue border */
      --bg:#FFFFFF;         /* paper */
    }

    @page { size: A4; margin: 24pt 24pt 28pt 24pt; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color:var(--ink); background:var(--bg); }

    /* Header */
    .header {
      display:flex; align-items:center; justify-content:space-between;
      border-bottom:1px solid var(--border); padding:8pt 0 10pt; margin-bottom:10pt;
    }
    .brand { display:flex; align-items:center; gap:10pt; }
    .brand-mark {
      width:38pt; height:28pt; border-radius:6pt; background:var(--primary);
      display:flex; align-items:center; justify-content:center; color:#fff; font-weight:700; font-size:11pt; 
    }
    .brand-text { line-height:1.15; }
    .brand-title { color:var(--primary); font-weight:800; font-size:14pt; letter-spacing:.2pt; }
    .brand-sub { color:#406596; font-size:9pt; }

    .hdr-right { text-align:right; font-weight:600; color:var(--primary); font-size:11pt; }

    /* Patient/Test blocks */
    .cards { display:grid; grid-template-columns: 1fr 1fr; gap:10pt; margin:10pt 0 14pt; }
    .card {
      border:1px solid var(--border); border-radius:8pt; padding:8pt 10pt;
    }
    .card h3 { margin:0 0 6pt; color:var(--primary); font-size:10.5pt; letter-spacing:.2pt; }
    .kv { display:grid; grid-template-columns: 110pt 1fr; gap:4pt 8pt; font-size:9pt; }
    .kv .k { color:var(--muted); }
    .kv .v { color:var(--ink); font-weight:600; }

    /* Meta pills */
    .meta { display:flex; flex-wrap:wrap; gap:8pt; margin:4pt 0 12pt; }
    .pill { background:var(--pill); padding:6pt 8pt; border-radius:6pt; font-size:9pt; }
    .pill b { color:var(--ink); }

    /* Section title */
    .sectionTitle { margin:12pt 0 6pt; color:var(--primary); font-weight:800; font-size:10.5pt; letter-spacing:.2pt; }

    /* Table */
    table { width:100%; border-collapse:collapse; }
    thead th {
      background:var(--pill); text-align:left; font-size:8.8pt; padding:7pt 6pt; border-bottom:1px solid var(--border);
    }
    tbody td {
      font-size:8.6pt; padding:6.5pt 6pt; border-bottom:1px solid var(--border);
      vertical-align:middle;
    }
    td.left { font-weight:700; color:#333; }
    td.blue { color:var(--accent); font-weight:700; }
    td.green { color:var(--success); font-weight:700; }
    tbody tr:nth-child(even) { background:#fafbff; }

    /* Charts */
    .grid { display:flex; gap:10pt; margin-top:10pt; }
    .chart-card { flex:1; min-width:0; }
    .chart { width:100%; height:auto; }

    /* Footer */
    .footer {
      margin-top:12pt; padding-top:8pt; border-top:1px dashed var(--border);
      display:flex; justify-content:space-between; align-items:flex-end; gap:8pt;
    }
    .sign { display:grid; grid-template-columns: 1fr 1fr; gap:12pt; width:100%; }
    .sig-line { border-top:1px solid #cdd6e3; padding-top:4pt; font-size:9pt; color:var(--muted); text-align:center; }
    .disclaimer { font-size:8pt; color:var(--muted); max-width:70%; line-height:1.35; }

    /* Small helper */
    .muted { color:var(--muted); }
  </style>
</head>
<body>

  <!-- Header -->
  <div class="header">
    <div class="brand">
      <div class="brand-mark">Reach</div>
      <div class="brand-text">
        <div class="brand-title">Spirometry Report</div>
        <div class="brand-sub">Objective Pulmonary Function Assessment</div>
      </div>
    </div>
    <div class="hdr-right">
      ${testLabel}  •  Age: ${age || '-'}
    </div>
  </div>

  <!-- Patient & Test Info -->
  <div class="cards">
    <div class="card">
      <h3>Patient Details</h3>
      <div class="kv">
        <div class="k">Name</div><div class="v">${fullName || 'Patient'}</div>
        <div class="k">Patient ID</div><div class="v">${patientId || '-'}</div>
        <div class="k">Age</div><div class="v">${age || '-'}</div>
        <div class="k">Sex</div><div class="v">${
          patient?.sex ?? patient?.gender ?? '-'
        }</div>
      </div>
    </div>

    <div class="card">
      <h3>Test Details</h3>
      <div class="kv">
        <div class="k">Test Type</div><div class="v">${testLabel}</div>
        <div class="k">Session Score</div><div class="v">${score}</div>
        <div class="k">Diagnosis</div><div class="v">${diag}</div>
        <div class="k">Trials</div>
        <div class="v">
          Pre: ${pre?.trials?.length ?? 0}${
      typeof post === 'object' && post
        ? `  •  Post: ${post?.trials?.length ?? 0}`
        : ''
    }
        </div>
      </div>
    </div>
  </div>

  <!-- Summary pills -->
  <div class="meta">
    <div class="pill">Session Score: <b>${score}</b></div>
    <div class="pill">Suggested Diagnosis: <b>${diag}</b></div>
  </div>

  <!-- Parameters -->
  <div class="sectionTitle">Spirometry Parameters</div>
  <table>
    <thead>
      <tr>
        <th>Parameter</th>
        <th>Pred</th>
        <th>LLN</th>
        <th>Pre Best</th>
        <th>Trial 1</th>
        <th>Trial 2</th>
        <th>%Pred</th>
        <th>Z-Score</th>
        ${
          hasPost
            ? `
          <th>Post Best</th>
          <th>Trial 1</th>
          <th>Trial 2</th>
          <th>%Pred</th>
          <th>Z-Score</th>
          <th>%Change</th>`
            : ``
        }
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <!-- Charts -->
  ${
    flowImg || volImg
      ? `
    <div class="sectionTitle">Graphs</div>
    <div class="grid">
      ${flowImg ? `<div class="chart-card">${flowImg}</div>` : ''}
      ${volImg ? `<div class="chart-card">${volImg}</div>` : ''}
    </div>
  `
      : ''
  }

  <!-- Footer -->
  <div class="footer">
    <div class="disclaimer">
      This report is generated from spirometric measurements and reference equations.
      Results should be interpreted by a qualified clinician in the context of the patient’s
      history and examination.
    </div>
    <div class="sign">
      <div class="sig-line">Technician Signature / ID</div>
      <div class="sig-line">Physician Signature / Registration</div>
    </div>
  </div>

</body>
</html>
`;
  };

  const sharePDF = async () => {
    if (pdfUri) {
      try {
        // Remove file:// prefix for sharing
        const sharePath = pdfUri.replace('file://', '');
        await Share.share({
          url: sharePath,
          title: 'Spirometry Report',
          message: 'Spirometry Test Report',
        });
      } catch (error) {
        console.error('Share Error:', error);
        Alert.alert('Share Error', 'Failed to share PDF');
      }
    }
  };

  const handleShare = async () => {
    const shareText = `Clinical Spirometry Report
Generated: ${new Date().toLocaleDateString()}

Patient: ${profile.firstName} ${profile.lastName}
Age: ${profile.age} years | Height: ${profile.height}cm | Weight: ${
      profile.weight
    }kg

Test Results (${selectedTestType.label}):
${allParameters
  .map(param => {
    const value = processedResults?.[param.key] || 0;
    const predicted = predictedValues?.[param.key] || 0;
    const percentage = calculatePercentage(value, predicted);
    return `• ${param.name}: ${formatValue(value, param.unit)}${
      percentage ? ` (${percentage.toFixed(2)}% pred)` : ''
    }`;
  })
  .join('\n')}

Clinical Assessment: ${suggestedDiagnosis}
Quality Score: ${sessionScore}
Interpretation: ${interpretation}

  Medical Disclaimer: Professional medical evaluation required.`;

    try {
      await Share.share({message: shareText, title: 'Spirometry Report'});
    } catch (error) {
      Alert.alert('Share Error', 'Failed to share results');
    }
  };

  // ENHANCED: Parameter Row Component matching Android adapter
  const ParameterRow = ({parameter, isHeader = false}) => {
    if (isHeader) {
      return (
        <View style={testResultStyles.headerRow}>
          <Text style={testResultStyles.headerCell}>Parameter</Text>
          <Text style={testResultStyles.headerCell}>Measured</Text>
          <Text style={testResultStyles.headerCell}>% Pred</Text>
          <Text style={testResultStyles.headerCell}>LLN</Text>
          <Text style={testResultStyles.headerCell}>Z-Score</Text>
        </View>
      );
    }
    // DYNAMIC: Get data based on current selection
    const currentTrialData = getCurrentTrialData();
    const measured = currentTrialData?.[parameter.key];
    const predicted = predictedValues?.[parameter.key];

    // DEBUG: Log each parameter's actual values
    // Enhanced debugging
    // console.log(` ${parameter.key} (${activeTab} - ${selectedTrial}):`, {
    //   measured,
    //   predicted,
    //   hasCurrentData: !!currentTrialData,
    //   trialNumber: currentTrialData?.trialNumber,
    //   isPostTrial: currentTrialData?.isPostTrial
    // });

    const percentage = calculatePercentage(measured, predicted);
    const zScore = calculateZScore(measured, predicted);
    const lln = calculateLLN(predicted);
    const isNormal = percentage >= 80; // Changed from 100 to 80 for more realistic results
    return (
      <View style={testResultStyles.parameterRow}>
        <View style={testResultStyles.parameterNameCell}>
          <Text style={testResultStyles.parameterName}>{parameter.name}</Text>
          <Text style={testResultStyles.parameterFullName}>
            {parameter.fullName}
          </Text>
        </View>
        <Text style={testResultStyles.measuredValue}>
          {formatValue(measured, parameter.unit)}
        </Text>
        <Text
          style={[
            testResultStyles.percentageValue,
            getParameterColor(percentage),
          ]}>
          {percentage > 0 ? `${percentage.toFixed(1)}%` : '-'}
        </Text>
        <Text style={testResultStyles.llnValue}>
          {predicted > 0 ? lln : '-'}
        </Text>
        <Text style={testResultStyles.zScoreValue}>
          {predicted > 0
            ? zScore >= 0
              ? `+${zScore.toFixed(2)}`
              : zScore.toFixed(2)
            : '-'}
        </Text>
      </View>
    );
  };

  // ENHANCED: Trial Selection Component
  const TrialSelector = () => {
    const availableTrials = getAvailableTrials();
    // console.log(' TrialSelector:', {
    //       activeTab,
    //       availableTrialsCount: availableTrials.length,
    //       selectedTrial,
    //       trialNumbers: availableTrials.map(t => t.trialNumber)
    //     });
    return (
      <View style={testResultStyles.trialSelector}>
        <TouchableOpacity
          style={[
            testResultStyles.trialButton,
            selectedTrial === 'best' && testResultStyles.selectedTrialButton,
          ]}
          onPress={() => setSelectedTrial('best')}>
          <Text
            style={[
              testResultStyles.trialButtonText,
              selectedTrial === 'best' &&
                testResultStyles.selectedTrialButtonText,
            ]}>
            Best {activeTab === 'pre' ? 'Pre' : 'Post'}
          </Text>
        </TouchableOpacity>

        {availableTrials.map((trial, index) => (
          <TouchableOpacity
            key={`${trial.trialNumber}-${activeTab}`}
            style={[
              testResultStyles.trialButton,
              selectedTrial === trial.trialNumber &&
                testResultStyles.selectedTrialButton,
            ]}
            onPress={() => setSelectedTrial(trial.trialNumber)}>
            <Text
              style={[
                testResultStyles.trialButtonText,
                selectedTrial === trial.trialNumber &&
                  testResultStyles.selectedTrialButtonText,
              ]}>
              Trial {trial.trialNumber}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  // ENHANCED: Session Summary Component
  const SessionSummary = () => {
    const currentTrialData = getCurrentTrialData();

    return (
      <View style={testResultStyles.sessionSummary}>
        <Text style={testResultStyles.sessionTitle}>
          {activeTab === 'pre' ? 'Pre-Trial' : 'Post-Trial'} Summary
        </Text>
        <View style={testResultStyles.sessionInfo}>
          <Text style={testResultStyles.sessionScore}>
            Session Score:{' '}
            {currentTrialData?.sessionScore || sessionScore || 'N/A'}
          </Text>
          <Text style={testResultStyles.diagnosis}>
            Diagnosis:{' '}
            {currentTrialData?.suggestedDiagnosis ||
              suggestedDiagnosis ||
              'Unknown'}
          </Text>
          <Text style={testResultStyles.trialInfo}>
            Trial: {currentTrialData?.trialNumber || 'N/A'} | Type:{' '}
            {activeTab === 'pre' ? 'Pre-Medication' : 'Post-Medication'}
          </Text>
        </View>
        {interpretation && (
          <Text style={testResultStyles.interpretation}>
            Interpretation: {interpretation}
          </Text>
        )}
      </View>
    );
  };

  // ENHANCED: Trial Summary Section
  const renderTrialSummary = () => {
    if (!processedResults?.trialSummary) return null;

    const {trialSummary} = processedResults;

    return (
      <View style={resultStyles.trialSummaryContainer}>
        <Text style={resultStyles.sectionTitle}>Test Session Summary</Text>

        <View style={resultStyles.summaryGrid}>
          <View style={resultStyles.summaryCard}>
            <Text style={resultStyles.summaryNumber}>
              {trialSummary.totalTrials}
            </Text>
            <Text style={resultStyles.summaryLabel}>Total Trials</Text>
          </View>

          <View style={resultStyles.summaryCard}>
            <Text style={resultStyles.summaryNumber}>
              {trialSummary.preTrialsCount}
            </Text>
            <Text style={resultStyles.summaryLabel}>Pre-Medication</Text>
          </View>

          {trialSummary.postTrialsCount > 0 && (
            <View style={resultStyles.summaryCard}>
              <Text style={resultStyles.summaryNumber}>
                {trialSummary.postTrialsCount}
              </Text>
              <Text style={resultStyles.summaryLabel}>Post-Medication</Text>
            </View>
          )}

          <View style={[resultStyles.summaryCard, resultStyles.bestTrialCard]}>
            <Text style={resultStyles.summaryNumber}>
              {trialSummary.bestTrialNumber}
            </Text>
            <Text style={resultStyles.summaryLabel}>Best Trial</Text>
            <Text style={resultStyles.trialType}>
              {trialSummary.bestTrialType}
            </Text>
          </View>
        </View>

        {/* Session Quality */}
        <View style={resultStyles.sessionQuality}>
          <Text style={resultStyles.qualityTitle}>
            Session Quality: {sessionScore}
          </Text>
          <Text style={resultStyles.diagnosisText}>
            Diagnosis: {suggestedDiagnosis}
          </Text>
        </View>
      </View>
    );
  };
  // ENHANCED: Tab change handler that resets trial selection
  const handleTabChange = newTab => {
    // console.log(' Tab changed from', activeTab, 'to', newTab);
    setActiveTab(newTab);
    setSelectedTrial('best'); // Reset to show best trial when switching tabs
  };

  // ENHANCED: Get chart data based on current selection
  const getCurrentChartData = () => {
    const currentTrialData = getCurrentTrialData();
    return {
      flowData: currentTrialData?.flowData || flowData,
      volumeData: currentTrialData?.volumeData || volumeData,
      timeData: currentTrialData?.timeData || timeData,
    };
  };
  // Get trial counts for tab labels
  const getTrialCounts = () => {
    const preCount = processedResults?.preTrials?.length || 0;
    const postCount = processedResults?.postTrials?.length || 0;
    return {preCount, postCount};
  };

  const {preCount, postCount} = getTrialCounts();
  const currentChartData = getCurrentChartData();

  return (
    <ScrollView style={styles.container}>
      {/* Dynamic Trial Type Tabs */}
      <View style={testResultStyles.tabContainer}>
        <TouchableOpacity
          style={[
            testResultStyles.tab,
            activeTab === 'pre' && testResultStyles.activeTab,
          ]}
          onPress={() => handleTabChange('pre')}>
          <Text
            style={[
              testResultStyles.tabText,
              activeTab === 'pre' && testResultStyles.activeTabText,
            ]}>
            Pre Trials ({preCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            testResultStyles.tab,
            activeTab === 'post' && testResultStyles.activeTab,
          ]}
          onPress={() => handleTabChange('post')}>
          <Text
            style={[
              testResultStyles.tabText,
              activeTab === 'post' && testResultStyles.activeTabText,
            ]}>
            Post Trials ({postCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Dynamic Trial Selector */}
      <TrialSelector />

      {/* Enhanced Chart Toggle */}
      <View style={testResultStyles.chartToggle}>
        <TouchableOpacity
          style={[
            testResultStyles.chartButton,
            chartType === 'flowVolume' && testResultStyles.activeChartButton,
          ]}
          onPress={() => setChartType('flowVolume')}>
          <Text
            style={[
              testResultStyles.chartButtonText,
              chartType === 'flowVolume' &&
                testResultStyles.activeChartButtonText,
            ]}>
            Flow-Volume Loop
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            testResultStyles.chartButton,
            chartType === 'volumeTime' && testResultStyles.activeChartButton,
          ]}
          onPress={() => setChartType('volumeTime')}>
          <Text
            style={[
              testResultStyles.chartButtonText,
              chartType === 'volumeTime' &&
                testResultStyles.activeChartButtonText,
            ]}>
            Volume-Time Curve
          </Text>
        </TouchableOpacity>
      </View>

      {/* Dynamic Chart Display */}
      <View style={testResultStyles.chartContainer}>
        <Text style={testResultStyles.chartTitle}>
          {chartType === 'flowVolume'
            ? 'Flow-Volume Loop'
            : 'Volume-Time Curve'}{' '}
          -{activeTab === 'pre' ? 'Pre' : 'Post'} Trial{' '}
          {selectedTrial === 'best' ? '(Best)' : selectedTrial}
        </Text>

        <ClinicalFlowVolumeChart
          flowData={currentChartData.flowData}
          volumeData={currentChartData.volumeData}
          timeData={currentChartData.timeData}
          chartType={chartType}
          style={testResultStyles.chart}
          // Enhanced props for better visualization
          showGrid={true}
          gridColor="#e0e0e0"
          lineColor={activeTab === 'pre' ? appColor : '#28a745'}
          lineWidth={2}
          showPoints={false}
          animated={true}
        />

        {/* Chart Labels */}
        <View style={testResultStyles.chartLabels}>
          <Text style={testResultStyles.chartLabel}>
            {chartType === 'flowVolume' ? 'Volume (L)' : 'Time (s)'}
          </Text>
          <Text style={testResultStyles.chartLabel}>
            {chartType === 'flowVolume' ? 'Flow (L/s)' : 'Volume (L)'}
          </Text>
        </View>

        {/* Chart Statistics */}
        <View style={testResultStyles.chartStats}>
          <Text style={testResultStyles.chartStatText}>
            Data Points:{' '}
            {chartType === 'flowVolume'
              ? Math.min(
                  currentChartData.flowData?.length || 0,
                  currentChartData.volumeData?.length || 0,
                )
              : Math.min(
                  currentChartData.volumeData?.length || 0,
                  currentChartData.timeData?.length || 0,
                )}
          </Text>
        </View>
      </View>

      {/* Dynamic Parameters Table */}
      <View style={testResultStyles.parametersContainer}>
        <Text style={testResultStyles.parametersTitle}>
          Spirometry Parameters - {activeTab === 'pre' ? 'Pre' : 'Post'} Trial
        </Text>

        <ParameterRow isHeader={true} />

        {allParameters.map(parameter => (
          <ParameterRow key={parameter.key} parameter={parameter} />
        ))}
      </View>

      {/* Action Buttons */}
      <View style={testResultStyles.actionButtons}>
        <TouchableOpacity
          style={[
            testResultStyles.actionButton,
            testResultStyles.primaryButton,
          ]}
          onPress={generateProfessionalPDF}
          disabled={isGeneratingPDF}>
          <Text
            style={[
              testResultStyles.actionButtonText,
              testResultStyles.primaryButtonText,
            ]}>
            {isGeneratingPDF ? 'please wait...' : 'View Pdf Report'}
          </Text>
        </TouchableOpacity>
      </View>
      {showPDFPreview && (
        <Modal
          visible={showPDFPreview}
          animationType="slide"
          onRequestClose={() => setShowPDFPreview(false)}
          presentationStyle="fullScreen">
          <View style={pdfStyles.container}>
            {/* Header */}
            <View style={pdfStyles.header}>
              <TouchableOpacity
                onPress={() => setShowPDFPreview(false)}
                style={pdfStyles.headerButton}>
                <Text style={pdfStyles.headerButtonText}> Close</Text>
              </TouchableOpacity>

              <Text style={pdfStyles.headerTitle}>Spirometry Report</Text>

              <TouchableOpacity
                onPress={sharePDF}
                style={pdfStyles.headerButton}>
                <Text style={pdfStyles.headerButtonText}> Share</Text>
              </TouchableOpacity>
            </View>

            {/* PDF Viewer - Option 1: Using react-native-pdf */}
            {pdfUri && (
              <Pdf
                source={{uri: pdfUri}}
                style={pdfStyles.pdf}
                onLoadProgress={percent => {
                  // console.log(`PDF loading: ${Math.round(percent * 100)}%`);
                  setPdfLoading(percent < 1);
                }}
                onLoadComplete={numberOfPages => {
                  // console.log(`PDF loaded with ${numberOfPages} pages`);
                  setPdfLoading(false);
                }}
                onError={error => {
                  console.error('PDF load error:', error);
                  setPdfLoading(false);
                  Alert.alert('PDF Error', 'Failed to load PDF preview');
                }}
                onPageChanged={page => {
                  // console.log(`Current page: ${page}`);
                }}
                horizontal={false}
                spacing={10}
                enableAnnotationRendering={true}
                enablePaging={true}
                activityIndicator={
                  <ActivityIndicator size="large" color="#007bff" />
                }
                activityIndicatorProps={{
                  color: '#007bff',
                  progressTintColor: '#007bff',
                }}
              />
            )}

            {/* Loading Indicator */}
            {pdfLoading && (
              <View style={pdfStyles.loadingOverlay}>
                <ActivityIndicator size="large" color="#007bff" />
                <Text style={pdfStyles.loadingText}>Loading PDF...</Text>
              </View>
            )}

            {/* Error Fallback */}
            {!pdfUri && (
              <View style={pdfStyles.errorContainer}>
                <Text style={pdfStyles.errorText}>PDF not available</Text>
              </View>
            )}
          </View>
        </Modal>
      )}
    </ScrollView>
  );
});

// PDF Preview Styles
const pdfStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#f8f9fa',
  },
  headerButtonText: {
    fontSize: 16,
    color: appColor,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  pdf: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 16,
    color: '#dc3545',
  },
});

const testResultStyles = StyleSheet.create({
  debugInfo: {
    backgroundColor: '#fff3cd',
    padding: verticalScale(10),
    margin: verticalScale(15),
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  debugText: {
    fontSize: moderateScale(isSmallScreen ? 10 : 12),
    color: '#856404',
    textAlign: 'center',
  },

  // Header Styles
  header: {
    backgroundColor: '#f8f9fa',
    padding: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    minHeight: verticalScale(0),
  },
  patientName: {
    fontSize: screenWidth * 0.03,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: verticalScale(5),
  },
  testInfo: {
    fontSize: screenWidth * 0.03,
    color: '#6c757d',
  },

  // Tab Container Styles
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    minHeight: verticalScale(30),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
  },
  activeTab: {
    backgroundColor: appColor,
  },
  tabText: {
    fontSize: screenWidth * 0.03,
    color: '#6c757d',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // Trial Selector Styles
  trialSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    maxHeight: verticalScale(60),
    padding: 10,
  },
  trialSelectorContent: {
    padding: verticalScale(15),
    alignItems: 'center',
  },
  trialButton: {
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(8),
    marginRight: scale(10),
    borderRadius: moderateScale(20),
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#dee2e6',
    minWidth: scale(80),
    alignItems: 'center',
  },
  selectedTrialButton: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  trialButtonText: {
    fontSize: moderateScale(isSmallScreen ? 12 : 14),
    color: '#495057',
    fontWeight: '500',
  },
  selectedTrialButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // Chart Toggle Styles
  chartToggle: {
    flexDirection: 'row',
    padding: verticalScale(10),
    backgroundColor: '#fff',
    gap: scale(10),
  },
  chartButton: {
    flex: 1,
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: '#dee2e6',
    minHeight: verticalScale(20),
  },
  activeChartButton: {
    backgroundColor: '#28a745',
    borderColor: '#28a745',
  },
  chartButtonText: {
    fontSize: screenWidth * 0.03,
    color: '#495057',
    fontWeight: '500',
  },
  activeChartButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // Chart Container Styles
  chartContainer: {
    backgroundColor: '#fff',
    margin: verticalScale(8),
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: '#dee2e6',
    padding: verticalScale(5),
    minHeight: verticalScale(isTablet ? 400 : 320),
  },
  chartTitle: {
    fontSize: screenWidth * 0.03,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: verticalScale(1),
  },
  chart: {
    flex: 1,
    minHeight: verticalScale(250),
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: scale(20),
    marginTop: verticalScale(5),
  },
  chartLabel: {
    fontSize: screenWidth * 0.03,
    color: '#6c757d',
    fontWeight: '500',
  },
  chartStats: {
    alignItems: 'center',
    marginTop: verticalScale(1),
  },
  chartStatText: {
    fontSize: screenWidth * 0.02,
    color: '#6c757d',
  },

  // Parameters Container Styles
  parametersContainer: {
    margin: verticalScale(1),
    backgroundColor: '#fff',
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  parametersTitle: {
    fontSize: moderateScale(isTablet ? 16 : 14),
    fontWeight: 'bold',
    color: '#2c3e50',
    padding: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },

  // Parameter Row Styles
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: verticalScale(1),
    paddingHorizontal: scale(5),
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
    minHeight: verticalScale(40),
  },
  headerCell: {
    flex: 1,
    fontSize: moderateScale(isSmallScreen ? 10 : 12),
    fontWeight: 'bold',
    color: '#495057',
    textAlign: 'center',
    alignSelf: 'center',
  },
  parameterRow: {
    flexDirection: 'row',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
    alignItems: 'center',
    minHeight: verticalScale(isTablet ? 60 : 50),
  },
  parameterNameCell: {
    flex: isTablet ? 2 : 1.5,
  },
  parameterName: {
    fontSize: moderateScale(isTablet ? 12 : 10),
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  parameterFullName: {
    fontSize: moderateScale(isSmallScreen ? 10 : 6),
    color: '#6c757d',
    marginTop: verticalScale(2),
  },
  measuredValue: {
    flex: 1,
    fontSize: moderateScale(isSmallScreen ? 10 : 8),
    color: '#495057',
    textAlign: 'center',
    fontWeight: '500',
  },
  percentageValue: {
    flex: 1,
    fontSize: moderateScale(isSmallScreen ? 10 : 8),
    textAlign: 'center',
    fontWeight: 'bold',
  },
  llnValue: {
    flex: 1,
    fontSize: moderateScale(isSmallScreen ? 10 : 8),
    color: '#495057',
    textAlign: 'center',
  },
  zScoreValue: {
    flex: 1,
    fontSize: moderateScale(isSmallScreen ? 10 : 8),
    color: '#495057',
    textAlign: 'center',
    fontWeight: '500',
  },
  normalValue: {
    color: '#28a745', // Green for normal values
  },
  abnormalValue: {
    color: '#dc3545', // Red for abnormal values
  },

  // Action Buttons Styles
  actionButtons: {
    flexDirection: isTablet ? 'row' : 'column',
    justifyContent: 'space-between',
    padding: verticalScale(10),
    backgroundColor: '#f8f9fa',
    gap: verticalScale(10),
  },
  actionButton: {
    flex: isTablet ? 1 : 0,
    paddingVertical: verticalScale(15),
    paddingHorizontal: scale(20),
    marginHorizontal: isTablet ? scale(5) : 0,
    borderRadius: moderateScale(8),
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
    minHeight: verticalScale(48),
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: appColor,
    borderColor: appColor,
  },
  actionButtonText: {
    fontSize: moderateScale(isTablet ? 16 : 14),
    color: '#495057',
    fontWeight: '500',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // Additional responsive utility styles
  trialInfo: {
    fontSize: moderateScale(14),
    color: '#495057',
    marginBottom: verticalScale(5),
    fontWeight: '500',
  },
});

export default TestResults;
