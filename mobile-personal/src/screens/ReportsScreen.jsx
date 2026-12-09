import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import { authHeaders, reportesApi } from '../config/api';

export default function ReportsScreen({ token }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function downloadReport() {
    setLoading(true);
    setMessage('');
    setErrorMessage('');

    try {
      const response = await reportesApi.get(
        '/api/reportes/personas',
        {
          ...authHeaders(token),
          responseType: 'blob',
        }
      );

      const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');

      link.href = pdfUrl;
      link.download = 'reporte_personas.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(pdfUrl);

      setMessage('Reporte descargado correctamente.');
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        setErrorMessage('El servicio de reportes tardo demasiado en responder.');
      } else {
        setErrorMessage('No se pudo generar el reporte.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reportes</Text>
      <Text style={styles.description}>
        Genera un PDF con las personas registradas.
      </Text>
      {loading ? (
        <Text style={styles.info}>
          El servidor puede tardar unos segundos en despertar.
        </Text>
      ) : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <AppButton
        title={loading ? 'Generando...' : 'Descargar reporte PDF'}
        onPress={downloadReport}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f3f6f9',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    marginBottom: 20,
    color: '#536273',
  },
  success: {
    marginBottom: 12,
    color: '#1d6f42',
  },
  error: {
    marginBottom: 12,
    color: '#b42318',
  },
  info: {
    marginBottom: 12,
    color: '#536273',
  },
});
