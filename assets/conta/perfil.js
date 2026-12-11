const avatarRoot = 'https://orquestrator.ai/assets/home/avatares/';
export const avatars = [
  ['pequi', 'Pequi'],
  ['caju', 'Caju'],
  ['buriti', 'Buriti'],
  ['pitanga', 'Pitanga'],
  ['jabuticaba', 'Jabuticaba'],
  ['acai', 'Açaí'],
  ['jenipapo', 'Jenipapo'],
  ['mangaba', 'Mangaba'],
  ['araca', 'Araçá'],
  ['gabiroba', 'Gabiroba'],
  ['baru', 'Baru'],
  ['murici', 'Murici'],
  ['cagaita', 'Cagaita'],
  ['jatoba', 'Jatobá'],
  ['guariroba', 'Guariroba'],
  ['marolo', 'Marolo'],
  ['pequi-preto', 'Pequi Preto'],
];
export function avatarURL(id) {
  return avatarRoot + id + '.svg';
}
export function portrait(user) {
  const saved = user.photoURL || '';
  const chosen = avatars.find(([id]) => avatarURL(id) === saved);
  let hash = 2166136261;
  for (let i = 0; i < user.uid.length; i++) hash = Math.imul(hash ^ user.uid.charCodeAt(i), 16777619);
  const [id, name] = chosen || avatars[(hash >>> 0) % (avatars.length - 1)];
  const result = { id, name, header: avatarURL(id), photo: avatarURL(id), revision: null };
  if (!chosen && saved.endsWith('#foto-escolhida')) {
    try {
      const u = new URL(saved);
      const revision = u.pathname.match(
        /^\/home\/foto-pessoal\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i,
      );
      if (u.protocol !== 'https:' || u.port || u.username || u.password) return result;
      if (u.hostname === 'orquestrator.ai' && revision && !u.search) {
        result.revision = revision[1].toLowerCase();
      } else if (
        u.hostname === 'avatars.githubusercontent.com' ||
        u.hostname.endsWith('.googleusercontent.com')
      ) {
        u.hash = '';
        result.photo = u.href;
      }
    } catch {
      /* Uma referência externa inválida mantém o personagem da conta. */
    }
  }
  return result;
}

export async function loadGalleryPicture(app, uid, revision) {
  const dbSDK = await import('./dados-13.4.0.js');
  const ref = dbSDK.doc(dbSDK.getFirestore(app), 'users', uid, 'profilePhotos', revision);
  const snapshot = await dbSDK.getDoc(ref);
  const data = snapshot.data();
  const bytes = data?.jpeg?.toUint8Array?.();
  if (
    !bytes ||
    data.mime !== 'image/jpeg' ||
    bytes.length > 96 * 1024 ||
    bytes[0] !== 255 ||
    bytes[1] !== 216 ||
    bytes[2] !== 255 ||
    bytes.at(-2) !== 255 ||
    bytes.at(-1) !== 217
  )
    throw Error('Foto indisponível');
  return URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
}

export async function deleteSharedRecords(app, uid, stillOwner) {
  const sdk = await import('./dados-13.4.0.js');
  const db = sdk.getFirestore(app);
  const profile = sdk.doc(db, 'users', uid);
  const collections = [
    sdk.query(sdk.collection(profile, 'profilePhotos'), sdk.limit(100)),
    sdk.query(sdk.collection(profile, 'appDevices'), sdk.limit(100)),
    sdk.query(sdk.collection(db, 'accessSessions'), sdk.where('uid', '==', uid), sdk.limit(100)),
  ];
  for (const collection of collections) {
    for (;;) {
      stillOwner();
      const records = await sdk.getDocs(collection);
      if (records.empty) break;
      stillOwner();
      const batch = sdk.writeBatch(db);
      for (const record of records.docs) batch.delete(record.ref);
      await batch.commit();
    }
  }
  stillOwner();
  await sdk.deleteDoc(profile);
}
