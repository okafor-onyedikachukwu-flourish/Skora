import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Landing } from '../components/Landing';
import { colors, radius, space } from '../components/theme';
import { Banner, Button, Field, Input } from '../components/ui';
import { addClasses } from '../lib/db/classes';
import { friendlyError } from '../lib/errors';
import { splitList } from '../lib/names';
import { useSettings } from '../lib/settings';

/** The first screen, shown once: the welcome page, then setting up. Everything is optional and can be changed in Settings. */
export default function Welcome() {
  const db = useSQLiteContext();
  const { update } = useSettings();
  const [teacherName, setTeacherName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [classes, setClasses] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function start() {
    setBusy(true);
    setMessage(null);
    try {
      const names = splitList(classes);
      if (names.length > 0) await addClasses(db, names);
      // Saving setUpDone switches the app to the tabs.
      await update({ teacherName: teacherName.trim(), schoolName: schoolName.trim(), setUpDone: true });
    } catch (e) {
      setMessage(friendlyError(e));
      setBusy(false);
    }
  }

  return (
    <Landing
      footer={
        <View style={styles.setup}>
          <Text style={styles.title}>Set up Skora</Text>
          <Text style={styles.note}>All optional. You can change these later in Settings.</Text>
          {message ? <Banner tone="danger" icon="alert-circle" title={message} /> : null}
          <Field label="Your name" hint="Printed on your Skora answer sheets.">
            <Input value={teacherName} onChangeText={setTeacherName} placeholder="e.g. Mrs Okafor" autoCapitalize="words" />
          </Field>
          <Field label="School">
            <Input value={schoolName} onChangeText={setSchoolName} placeholder="e.g. Community Secondary School, Nnewi" autoCapitalize="words" />
          </Field>
          <Field label="Your classes" hint="Separate them with commas. You can add more later.">
            <Input value={classes} onChangeText={setClasses} placeholder="e.g. JSS3A, SS1B, SS2 Science" autoCapitalize="characters" />
          </Field>
          <Button title="Start" icon="arrow-forward" onPress={start} loading={busy} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  setup: { backgroundColor: colors.bg, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: space.xs },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  note: { fontSize: 14, color: colors.muted, marginBottom: space.md },
});
