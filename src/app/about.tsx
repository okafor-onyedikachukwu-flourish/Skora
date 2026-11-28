import { router } from 'expo-router';
import { Landing } from '../components/Landing';
import { Button } from '../components/ui';

/** The welcome page again, opened from Settings. */
export default function About() {
  return <Landing footer={<Button title="Back to Skora" icon="arrow-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />} />;
}
