/* =====================================================================
   BEYOND ENGINEERING: this is the only file you edit to add photos,
   piano recordings and Suno tracks. Copy an example, remove the // and
   change the words. Keep the quotes and the comma at the end.
   The order here is the order on the page.
   ===================================================================== */
const BEYOND = {

  /* ----- PHOTOGRAPHS -----
     1. Put the photo in assets/images/photography/ in the right folder:
        wildlife, birds, nature, architecture or travel.
     2. Add a line here. Only "file" is required. The folder decides the category. */
  photos: [
    // { file: 'birds/kingfisher-01.jpg', caption: 'Waiting for a catch', species: 'Common Kingfisher', place: 'Pune', camera: 'Camera and lens, 1/1000 s, f/5.6, ISO 400' },
    // { file: 'nature/monsoon-01.jpg', caption: 'After the rain' },
  ],

  /* ----- PIANO -----
     Audio goes in assets/audio/piano/, videos in assets/videos/piano/. Use "audio" or "video". */
  piano: [
    // { title: 'Name of the piece', about: 'One short sentence about it.', audio: 'my-recording.mp3' },
    // { title: 'Name of the piece', about: 'One short sentence about it.', video: 'my-performance.mp4' },
  ],

  /* ----- SUNO AI -----
     Each track needs a title and ONE of:
       youtube: 'the code after watch?v= in the address'
       audio:   'file.mp3'  (put it in assets/audio/suno-ai/)
     Optional: genre, about, length, suno: 'https://suno.com/song/...' and
     cover: 'file.jpg' (put it beside the audio file).
     Titles, genres and lengths below come from youtube.com/@Taalmay. */
  suno: [
    { title: 'Where the Mountains Breathe', genre: 'Bamboo flute lofi', about: '', length: '3:02', youtube: 'MES9pJRhvGY' },
    { title: 'Ugra Naad', genre: 'Cinematic devotional', about: 'Divine Wrath of Narasimha', length: '5:08', youtube: 'Pfd8RsTz6jA' },
    { title: 'Sitar Tandav', genre: 'Cinematic instrumental', about: '', length: '4:49', youtube: 'bFiYnSgZKKY' },
    { title: 'Slow River In My Chest', genre: 'Afrobeat funk', about: '', length: '3:17', youtube: 'qcOkSxDmF7Y' },
    { title: 'Black Leather Halo', genre: 'Garage alt-rock', about: '', length: '3:28', youtube: 'bjQsaZic0rw' },
    { title: 'Eclipse of the Eternal', genre: 'Orchestral film score', about: '', length: '4:34', youtube: 'dAJqwZ6iAyM' },
  ],
};
