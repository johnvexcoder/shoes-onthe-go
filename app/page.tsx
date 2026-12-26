import { preload } from 'react-dom';
import Experience from '@/components/Experience';
import { MODEL_URL } from '@/lib/assets';

export default function Home() {
  // Start the model download alongside the scripts instead of after hydration.
  preload(MODEL_URL, { as: 'fetch', crossOrigin: 'anonymous', type: 'model/gltf-binary' });
  return <Experience />;
}
