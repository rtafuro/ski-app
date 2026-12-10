import type { VideoSource } from 'expo-video';

/**
 * Clip mostrate in loop sullo sfondo della schermata di benvenuto.
 * Vengono riprodotte una dopo l'altra, poi si ricomincia dalla prima.
 *
 * Per aggiungerne una, metti il file in `assets/videos/` e aggiungi qui una riga:
 *   require('../../../assets/videos/powder.mp4'),
 * Si possono usare anche URL remoti: 'https://.../clip.mp4'.
 *
 * Standard per tutte le clip: verticali 9:16, 720×1280, 30 fps, H.264, senza audio,
 * 5–10 s, ognuna sotto i 4 MB. L'app le mostra a riempimento (contentFit="cover"),
 * quindi sugli schermi più allungati si perde una fascia ai lati: tieni il soggetto al centro.
 * Per convertire una clip (ritaglia al centro se è orizzontale):
 *   ffmpeg -i input.mp4 -t 10 -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30" \
 *     -c:v libx264 -profile:v high -preset slow -crf 26 -pix_fmt yuv420p -an -movflags +faststart output.mp4
 * Se la lista è vuota viene mostrato uno sfondo sfumato al posto dei video.
 *
 * TODO: usare un CDN o un database per evitare di bundlare i file mp4 nell'app.
// Oppure, inserirli nella cache del dispositivo su cui gira l'app.
 */
export const WELCOME_VIDEOS: VideoSource[] = [
    require("../../../assets/videos/snowboard.mp4"),
    require("../../../assets/videos/slope.mp4"),
    require("../../../assets/videos/ski-slide.mp4"),
    require("../../../assets/videos/ski-lift.mp4"),
    require("../../../assets/videos/ski-lift-2.mp4")
];
