import test from 'node:test';
import assert from 'node:assert/strict';
import { toPersonalTrack } from '../src/lib/libraryApi.js';

const VIDEO_ID = 'dQw4w9WgXcQ';

test('un resultado de búsqueda usa el proxy /stream del backend', () => {
  const track = toPersonalTrack({
    id: VIDEO_ID,
    title: 'Never Gonna Give You Up',
    uploader: 'Rick Astley',
    url: `https://www.youtube.com/watch?v=${VIDEO_ID}`,
    thumbnail: 'https://i.ytimg.com/vi/example/hqdefault.jpg',
    duration: 212,
  });

  assert.equal(track.id, VIDEO_ID);
  assert.equal(track.directSrc, null, 'la URL de YouTube no es audio');
  assert.equal(track.title, 'Never Gonna Give You Up');
  assert.equal(track.artist, 'Rick Astley');
});

test('una URL externa de watch nunca se acepta como fuente de audio', () => {
  const track = toPersonalTrack({
    id: VIDEO_ID,
    title: 'Canción',
    src: `https://www.youtube.com/watch?v=${VIDEO_ID}`,
  });

  assert.equal(track.directSrc, null);
});

test('la música subida por artistas conserva su URL local', () => {
  const track = toPersonalTrack({
    id: 'track-local-1',
    title: 'Producción propia',
    artist_name: 'Artista',
    url: '/tracks/track-local-1/audio',
    cover: '/artists/share/1/cover.jpg',
  });

  assert.equal(track.localTrackId, 'track-local-1');
  assert.equal(track.directSrc, '/tracks/track-local-1/audio');
  assert.equal(track.thumbnail, '/artists/share/1/cover.jpg');
});

test('un historial clásico con stream/<id> recupera el identificador', () => {
  const track = toPersonalTrack({
    title: 'Clásico',
    artist: 'Artista',
    src: `stream/${VIDEO_ID}`,
  });

  assert.equal(track.id, VIDEO_ID);
  assert.equal(track.directSrc, null);
});
