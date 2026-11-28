import { Redirect } from 'expo-router';

export default function Index() {
  // TODO: quando ci sarà il login, se la sessione è salvata andare a /home.
  return <Redirect href="/welcome" />;
}
