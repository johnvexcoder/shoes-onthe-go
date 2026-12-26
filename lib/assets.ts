/** The compressed product model (WebP textures, meshopt geometry). */
export const MODEL_URL = '/models/footwear.glb';

/**
 * Size of the model file, used for the progress count when the server sends no
 * Content-Length. Update it if the model is re-exported (`stat -c %s`).
 */
export const MODEL_BYTES = 2_790_864;
