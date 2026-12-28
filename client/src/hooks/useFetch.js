import { useCallback, useEffect, useState } from 'react';

// Runs `request` when `key` changes or reload() is called; ignores stale responses
export default function useFetch(request, key = '') {
  const [state, setState] = useState({ loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let current = true;
    setState({ loading: true });
    request()
      .then((data) => current && setState({ data }))
      .catch((error) => current && setState({ error: error.message }));
    return () => { current = false; };
  }, [key, version]);
  return { ...state, reload: useCallback(() => setVersion((v) => v + 1), []) };
}
