import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  FlatList,
  Alert,
  Modal,
  ActivityIndicator
} from 'react-native';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [equipment, setEquipment] = useState([]);
  const [issues, setIssues] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    checkLoginStatus();
    loadMockData();
  }, []);

  const checkLoginStatus = async () => {
    const savedUser = await AsyncStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setCurrentScreen('dashboard');
    }
  };

  const loadMockData = () => {
    setEquipment([
      { id: '1', name: 'Conveyor Belt #12', type: 'conveyor', status: 'warning', location: 'Line A' },
      { id: '2', name: 'Drive Pulley #3', type: 'pulley', status: 'critical', location: 'Line B' },
      { id: '3', name: 'Gearbox #7', type: 'gearbox', status: 'normal', location: 'Line A' },
    ]);

    setIssues([
      { id: '1', title: 'Overheating', equipment: 'Drive Pulley #3', severity: 'critical', time: '10 mins ago' },
      { id: '2', title: 'Abnormal Noise', equipment: 'Gearbox #7', severity: 'warning', time: '1 hour ago' },
    ]);

    setInventory([
      { id: '1', name: 'Gearbox SEW 5.5kW', code: 'GB-001', quantity: 0, min: 2, status: 'critical' },
      { id: '2', name: 'Motor ABB 7.5kW', code: 'MT-045', quantity: 1, min: 2, status: 'warning' },
    ]);

    setAlerts([
      { id: '1', type: 'critical', message: 'Drive Pulley #3 - Temperature 95°C' },
      { id: '2', type: 'warning', message: 'Gearbox #7 - Unusual vibration' },
    ]);
  };

  if (currentScreen === 'login') {
    return <LoginScreen setCurrentScreen={setCurrentScreen} setUser={setUser} />;
  }

  if (currentScreen === 'inspection') {
    return <InspectionScreen setCurrentScreen={setCurrentScreen} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Industrial Maintenance</Text>
        <TouchableOpacity onPress={() => setCurrentScreen('profile')}>
          <Icon name="account-circle" size={30} color="#333" />
        </TouchableOpacity>
      </View>

      {alerts.length > 0 && (
        <TouchableOpacity style={styles.alertBanner}>
          <Icon name="warning" size={24} color="#fff" />
          <Text style={styles.alertText}>{alerts.length} Active Alerts</Text>
          <Icon name="chevron-right" size={24} color="#fff" />
        </TouchableOpacity>
      )}

      <ScrollView style={styles.content}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Icon name="build" size={32} color="#007bff" />
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Equipment</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="warning" size={32} color="#dc3545" />
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Critical Issues</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="inventory" size={32} color="#28a745" />
            <Text style={styles.statNumber}>245</Text>
            <Text style={styles.statLabel}>Parts</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="assignment" size={32} color="#ffc107" />
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>Work Orders</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => setCurrentScreen('inspection')}>
            <Icon name="camera-alt" size={32} color="#007bff" />
            <Text>Inspect</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="report-problem" size={32} color="#dc3545" />
            <Text>Report Issue</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="inventory" size={32} color="#28a745" />
            <Text>Inventory</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="qr-code-scanner" size={32} color="#6c757d" />
            <Text>Scan QR</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Critical Issues</Text>
        {issues.filter(i => i.severity === 'critical').map(issue => (
          <TouchableOpacity key={issue.id} style={styles.issueCard}>
            <View style={styles.issueHeader}>
              <Icon name="error" size={24} color="#dc3545" />
              <Text style={styles.issueTitle}>{issue.title}</Text>
              <Text style={styles.issueTime}>{issue.time}</Text>
            </View>
            <Text style={styles.issueEquipment}>{issue.equipment}</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>Stock Alerts</Text>
        {inventory.filter(i => i.quantity <= i.min).map(item => (
          <TouchableOpacity key={item.id} style={styles.inventoryAlert}>
            <Icon name="warning" size={24} color={item.quantity === 0 ? '#dc3545' : '#ffc107'} />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>{item.name}</Text>
              <Text style={styles.alertDetails}>Stock: {item.quantity} / Min: {item.min}</Text>
            </View>
            <Text style={styles.alertAction}>Order</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity onPress={() => setCurrentScreen('dashboard')}>
          <Icon name="dashboard" size={28} color="#007bff" />
          <Text>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Icon name="build" size={28} color="#666" />
          <Text>Equipment</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Icon name="inventory" size={28} color="#666" />
          <Text>Inventory</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Icon name="notifications" size={28} color="#666" />
          <Text>Alerts</Text>
          {alerts.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{alerts.length}</Text></View>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function LoginScreen({ setCurrentScreen, setUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setTimeout(async () => {
      const user = { id: '1', name: 'John Doe', role: 'Technician' };
      await AsyncStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      setCurrentScreen('dashboard');
      setLoading(false);
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.loginContainer}>
      <View style={styles.loginHeader}>
        <Icon name="settings-applications" size={80} color="#007bff" />
        <Text style={styles.loginTitle}>Industrial Maintenance</Text>
        <Text style={styles.loginSubtitle}>Inspection & Inventory System</Text>
      </View>

      <View style={styles.loginForm}>
        <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} />
        <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
        
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginButtonText}>Login</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.demoCredentials}>
        <Text style={styles.demoTitle}>Demo Credentials:</Text>
        <Text>Username: admin | Password: admin123</Text>
      </View>
    </SafeAreaView>
  );
}

function InspectionScreen({ setCurrentScreen }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [camera, setCamera] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const takePicture = async () => {
    if (camera) {
      const photo = await camera.takePictureAsync();
      setPhoto(photo);
      setAnalysis({
        detected: true,
        issues: [
          { type: 'wear', confidence: 0.95, component: 'roller' },
          { type: 'misalignment', confidence: 0.87, component: 'belt' }
        ],
        recommendations: ['Replace roller', 'Realign belt']
      });
    }
  };

  if (hasPermission === null) return <View><Text>Requesting camera permission...</Text></View>;
  if (hasPermission === false) return <View><Text>No access to camera</Text></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setCurrentScreen('dashboard')}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inspection</Text>
        <View style={{ width: 24 }} />
      </View>

      {!photo ? (
        <Camera ref={ref => setCamera(ref)} style={styles.camera} type={Camera.Constants.Type.back}>
          <View style={styles.cameraOverlay}>
            <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
          </View>
        </Camera>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: photo.uri }} style={styles.preview} />
          {analysis && (
            <View style={styles.analysisContainer}>
              <Text style={styles.analysisTitle}>Analysis Results</Text>
              {analysis.issues.map((issue, index) => (
                <View key={index} style={styles.analysisItem}>
                  <Icon name="error" size={20} color="#dc3545" />
                  <Text style={styles.analysisText}>{issue.type} on {issue.component} ({(issue.confidence * 100).toFixed(0)}% confidence)</Text>
                </View>
              ))}
              <Text style={styles.recommendationsTitle}>Recommendations:</Text>
              {analysis.recommendations.map((rec, index) => (
                <Text key={index} style={styles.recommendation}>• {rec}</Text>
              ))}
              <View style={styles.actionButtons}>
                <TouchableOpacity style={[styles.button, styles.createIssueButton]} onPress={() => {
                  Alert.alert('Success', 'Issue created successfully');
                  setCurrentScreen('dashboard');
                }}>
                  <Text style={styles.buttonText}>Create Issue</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.retakeButton]} onPress={() => {
                  setPhoto(null);
                  setAnalysis(null);
                }}>
                  <Text style={styles.buttonText}>Retake</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', elevation: 2 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#dc3545', padding: 12, margin: 10, borderRadius: 8 },
  alertText: { color: '#fff', fontSize: 16, fontWeight: 'bold', flex: 1, marginLeft: 10 },
  content: { flex: 1, padding: 10 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  statCard: { width: '48%', backgroundColor: '#fff', padding: 16, borderRadius: 8, alignItems: 'center', marginBottom: 10, elevation: 2 },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#333', marginTop: 5 },
  statLabel: { color: '#666', marginTop: 5 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 20, marginBottom: 10 },
  quickActions: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#fff', padding: 15, borderRadius: 8, elevation: 2 },
  actionButton: { alignItems: 'center' },
  issueCard: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, elevation: 2, borderLeftWidth: 4, borderLeftColor: '#dc3545' },
  issueHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  issueTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1, marginLeft: 10 },
  issueTime: { color: '#999', fontSize: 12 },
  issueEquipment: { color: '#666', marginLeft: 34 },
  inventoryAlert: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, elevation: 2 },
  alertContent: { flex: 1, marginLeft: 10 },
  alertTitle: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  alertDetails: { fontSize: 12, color: '#666' },
  alertAction: { color: '#007bff', fontWeight: 'bold' },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#eee' },
  badge: { position: 'absolute', top: -5, right: -5, backgroundColor: '#dc3545', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  loginContainer: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 20 },
  loginHeader: { alignItems: 'center', marginBottom: 40 },
  loginTitle: { fontSize: 28, fontWeight: 'bold', color: '#333', marginTop: 10 },
  loginSubtitle: { fontSize: 16, color: '#666', marginTop: 5 },
  loginForm: { marginBottom: 30 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 15, fontSize: 16, marginBottom: 15 },
  loginButton: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center' },
  loginButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  demoCredentials: { backgroundColor: '#f8f9fa', padding: 15, borderRadius: 8, alignItems: 'center' },
  demoTitle: { fontWeight: 'bold', marginBottom: 5 },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, backgroundColor: 'transparent', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 30 },
  captureButton: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff', borderWidth: 2, borderColor: '#333' },
  previewContainer: { flex: 1 },
  preview: { flex: 1 },
  analysisContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.95)', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  analysisTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  analysisItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  analysisText: { marginLeft: 10, color: '#666' },
  recommendationsTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 10, marginBottom: 5 },
  recommendation: { color: '#666', marginLeft: 10, marginBottom: 2 },
  actionButtons: { flexDirection: 'row', marginTop: 20 },
  button: { flex: 1, padding: 15, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  createIssueButton: { backgroundColor: '#dc3545' },
  retakeButton: { backgroundColor: '#6c757d' },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});