import { Redirect } from 'expo-router';

export default function Index() {
  // TODO: quando ci sarà il login, andare a /welcome se non c'è una sessione salvata.
  return <Redirect href="/home" />;
}
