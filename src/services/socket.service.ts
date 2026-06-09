const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const socketUrl = import.meta.env.VITE_SOCKET_URL ?? apiUrl.replace(/\/api\/?$/, '');

export function listenLetterEvents(onEvent: (eventName: string) => void) {
  const source = new EventSource(`${socketUrl}/api/outgoing-letter-numbers/events`);
  const events = ['letter.created', 'letter.updated', 'letter.published'];

  for (const eventName of events) {
    source.addEventListener(eventName, () => onEvent(eventName));
  }

  source.onerror = () => {
    // Browser EventSource reconnects automatically.
  };

  return () => source.close();
}
