import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Vibration,
  Keyboard,
  Alert,
} from 'react-native';

export default function StudyTimer() {
  const [segundosRestantes, setSegundosRestantes] = useState(25 * 60);
  const [ativo, setAtivo] = useState(false);
  const [sessoesCompletas, setSessoesCompletas] = useState(0);
  const [tempoTotalEstudado, setTempoTotalEstudado] = useState(0);

  const [timerInput, setTimerInput] = useState('25:00');

  const intervalRef = useRef(null);
  const initialSecondsRef = useRef(25 * 60);
  const finishedRef = useRef(false);

  function formatMMSS(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(mm)}:${pad(ss)}`;
  }

  function parseTimerInputToSeconds(input) {
    if (!input || typeof input !== 'string') return 25 * 60;

    const raw = input.trim();

    if (raw.includes(':')) {
      const parts = raw.split(':').map((p) => p.trim());
      const minutesPart = parts[0] === '' ? '0' : parts[0];
      const secondsPart = parts[1] === '' ? '0' : parts[1];

      const minutes = parseInt(minutesPart.replace(/\D/g, ''), 10) || 0;
      const seconds = parseInt(secondsPart.replace(/\D/g, ''), 10) || 0;

      return Math.max(0, minutes * 60 + seconds);
    }

    if (raw.includes(',') || raw.includes('.')) {
      const normalized = raw.replace(',', '.');
      const parsed = parseFloat(normalized);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        return Math.round(parsed * 60);
      }
      return 25 * 60;
    }

    const onlyDigits = raw.replace(/\D/g, '');
    if (onlyDigits.length > 0) {
      const parsed = parseInt(onlyDigits, 10);
      if (!Number.isNaN(parsed)) return parsed * 60;
    }
    return 25 * 60;
  }

  function handleStart() {
    if (ativo) return;

    const totalSeconds = parseTimerInputToSeconds(timerInput);

    if (totalSeconds <= 0) {
      Alert.alert('Tempo inválido', 'Defina um tempo maior que zero (ex: 00:20).');
      return;
    }

    initialSecondsRef.current = totalSeconds;
    setTimerInput(formatMMSS(totalSeconds));
    setSegundosRestantes(totalSeconds);
    finishedRef.current = false;
    Keyboard.dismiss();
    setAtivo(true);
  }

  function handlePause() {
    setAtivo(false);
  }

  function handleReset() {
    setAtivo(false);
    finishedRef.current = false;

    const totalSeconds = initialSecondsRef.current || 25 * 60;
    setSegundosRestantes(totalSeconds);
    setTimerInput(formatMMSS(totalSeconds));
  }

  useEffect(() => {
    if (ativo) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setSegundosRestantes((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [ativo]);

  useEffect(() => {
    if (segundosRestantes === 0 && !finishedRef.current) {
      finishedRef.current = true;

      setAtivo(false);

      setSessoesCompletas((s) => s + 1);

      setTempoTotalEstudado((t) => t + (initialSecondsRef.current || 0));

      try {
        Vibration.vibrate(500);
      } catch (e) {}
      Alert.alert('Sessão concluída', 'Parabéns — tempo de estudo finalizado!');
    }
  }, [segundosRestantes]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Temporizador de Estudo</Text>

      <View style={styles.timerBox}>
        <Text
          style={[
            styles.timerText,
            segundosRestantes < 60 ? styles.timerTextLow : null,
          ]}
        >
          {formatMMSS(segundosRestantes)}
        </Text>

        {segundosRestantes < 60 && segundosRestantes > 0 && (
          <Text style={styles.warningText}>Menos de 60 segundos!</Text>
        )}

        {segundosRestantes === 0 && (
          <Text style={styles.finishedText}>Tempo esgotado 🎉</Text>
        )}
      </View>

      <View style={styles.controlsRow}>
        <TextInput
          style={styles.input}
          value={timerInput}
          onChangeText={(t) => {
            const cleaned = t.replace(/[^0-9:.,]/g, '');
            setTimerInput(cleaned);
          }}
          keyboardType="numeric"
          placeholder="MM:SS (ex: 00:20)"
          maxLength={6}
        />

        <Pressable style={styles.button} onPress={handleStart}>
          <Text style={styles.buttonText}>Iniciar</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={handlePause}>
          <Text style={styles.buttonText}>Pausar</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={handleReset}>
          <Text style={styles.buttonText}>Resetar</Text>
        </Pressable>
      </View>

      <View style={styles.statsBox}>
        <Text style={styles.stat}>Sessões completas: {sessoesCompletas}</Text>
        <Text style={styles.stat}>
          Tempo total estudado: {formatMMSS(tempoTotalEstudado)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f7f7f7' },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: 12,
  },
  timerBox: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  timerText: { fontSize: 52, fontWeight: '800' },
  timerTextLow: { color: '#b00020' },
  warningText: {
    marginTop: 6,
    fontSize: 14,
    color: '#b00020',
    fontWeight: '600',
  },
  finishedText: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: '700',
    color: '#006400',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
  },
  input: {
    flex: 1,
    height: 44,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 8,
    backgroundColor: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 1,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#007bff',
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  statsBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  stat: { fontSize: 16, marginVertical: 4 },
});
