import config from './assets/conta/firebase-config.js';
import {
  initializeApp,
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  linkWithPopup,
  signOut,
  updateProfile,
  reload,
  reauthenticateWithPopup,
  revokeAccessToken,
  deleteUser,
} from './assets/conta/identidade-13.4.0.js';
import {
  avatars,
  avatarURL,
  portrait,
  loadGalleryPicture,
  deleteSharedRecords,
} from './assets/conta/perfil.js';

const app = initializeApp(config);
const auth = getAuth(app);
auth.languageCode = 'pt-BR';
const providers = { 'apple.com': 'Apple', 'google.com': 'Google', 'github.com': 'GitHub' };
const panel = document.querySelector('#tev-account-controls');
const headerAvatar = document.querySelector('#tev-profile-avatar');
const sheet = document.querySelector('#account-sheet');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let busy = false,
  ready = false,
  info = '',
  selection = null,
  galleryBlob = null,
  galleryVersion = 0;
function provider(id) {
  if (id === 'google.com')
    return new GoogleAuthProvider().setCustomParameters({ prompt: 'select_account' });
  if (id === 'github.com') return new GithubAuthProvider().addScope('user:email');
  const result = new OAuthProvider('apple.com');
  result.addScope('email');
  result.addScope('name');
  return result;
}
function element(tag, text, className) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (className) n.className = className;
  return n;
}
function button(label, action, className = '') {
  const b = element('button', label, className);
  b.type = 'button';
  b.disabled = busy;
  b.addEventListener('click', action);
  return b;
}
function friendly(error) {
  const code = error?.code || '';
  if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(code))
    return 'Entrada cancelada.';
  if (code === 'auth/popup-blocked')
    return 'Permita a abertura da janela de entrada neste navegador e tente novamente.';
  if (
    [
      'auth/credential-already-in-use',
      'auth/account-exists-with-different-credential',
      'auth/email-already-in-use',
    ].includes(code)
  )
    return 'Entre com o método já associado a essa conta. Depois, vincule a outra identidade no seu perfil.';
  if (code === 'auth/user-mismatch') return 'Confirme a identidade que está aberta neste perfil.';
  if (code === 'auth/unauthorized-domain')
    return 'Este endereço ainda não está autorizado para a entrada.';
  if (code === 'auth/operation-not-allowed') return 'O provedor de entrada está indisponível.';
  return 'Não foi possível concluir. Confira a conexão e tente novamente.';
}
function assertOwner(user) {
  if (!user || auth.currentUser?.uid !== user.uid) throw Error('Sessão alterada');
}
async function run(action, success = '', failure = '') {
  if (busy) return;
  busy = true;
  info = 'Aguardando confirmação…';
  setStatus();
  panel.querySelectorAll('button,select').forEach((n) => (n.disabled = true));
  try {
    await action();
    info = success;
    selection = null;
  } catch (error) {
    info = failure || friendly(error);
  } finally {
    busy = false;
    render();
  }
}
function imageFor(src, alt) {
  const img = element('img');
  img.src = src;
  img.alt = alt;
  img.referrerPolicy = 'no-referrer';
  return img;
}
function imgSrc(url) {
  return motion.matches && url.endsWith('.svg') ? url + '#sem-movimento' : url;
}
function showHeader(user) {
  if (!headerAvatar) return;
  const url = user
    ? imgSrc(portrait(user).header)
    : motion.matches
      ? 'assets/tev/pequi.png'
      : 'assets/tev/pequi.svg';
  if (headerAvatar.getAttribute('src') !== url) headerAvatar.src = url;
}
function setStatus() {
  let status = panel.querySelector('[data-account-status]');
  if (!status) {
    status = element('p', '', 'acct-status');
    status.dataset.accountStatus = '';
    status.setAttribute('role', 'status');
    panel.append(status);
  }
  status.textContent = info;
  status.hidden = !info;
}
function resetGallery() {
  ++galleryVersion;
  if (galleryBlob) URL.revokeObjectURL(galleryBlob);
  galleryBlob = null;
}
async function paintGallery(user, picture, img) {
  if (!picture.revision || !sheet?.open) return;
  const ticket = galleryVersion;
  try {
    const url = await loadGalleryPicture(app, user.uid, picture.revision);
    if (
      ticket !== galleryVersion ||
      auth.currentUser?.uid !== user.uid ||
      !img.isConnected ||
      !sheet.open
    ) {
      URL.revokeObjectURL(url);
      return;
    }
    galleryBlob = url;
    img.src = url;
  } catch {
    if (ticket === galleryVersion) img.alt = 'Foto indisponível';
  }
}
function signInPanel() {
  panel.append(element('p', 'Use a mesma identidade da sua Conta Orquestrator.', 'acct-intro'));
  for (const [id, label] of Object.entries(providers)) {
    const b = button(
      'Continuar com ' + label,
      () => run(() => signInWithPopup(auth, provider(id))),
      'acct-provider',
    );
    if (id === 'apple.com') {
      b.setAttribute('aria-label', 'Continuar com Apple');
      b.classList.add('acct-apple');
      b.replaceChildren(imageFor('./assets/conta/apple-entrar.png', ''));
    }
    panel.append(b);
  }
}
function confirmAction(title, detail, label, act) {
  panel.append(
    element('h4', title),
    element('p', detail),
    button(label, act, 'acct-provider'),
    button(
      'Cancelar',
      () => {
        selection = null;
        info = '';
        render();
      },
      'acct-quiet',
    ),
  );
}
function chooseAvatar(user) {
  const options = element('div', '', 'acct-avatars');
  for (const [id, name] of avatars) {
    const b = button(name, () =>
      run(async () => {
        assertOwner(user);
        const url = avatarURL(id);
        await updateProfile(user, { photoURL: url });
        assertOwner(user);
        await reload(user);
        assertOwner(user);
        if (user.photoURL !== url) throw Error('Atualize o perfil para conferir a escolha.');
      }, 'Avatar salvo na Conta Orquestrator.'),
    );
    b.prepend(imageFor(imgSrc(avatarURL(id)), ''));
    b.setAttribute('aria-pressed', String(user.photoURL === avatarURL(id)));
    options.append(b);
  }
  panel.append(
    element('h4', 'Avatares Orquestrator'),
    options,
    button(
      'Voltar ao perfil',
      () => {
        selection = null;
        render();
      },
      'acct-quiet',
    ),
  );
}
function deletion(user, linked) {
  const id = linked.includes('apple.com') ? 'apple.com' : selection.provider || linked[0];
  panel.append(
    element('h4', 'Excluir Conta Orquestrator'),
    element(
      'p',
      'A exclusão remove o perfil e os acessos dessa identidade em todos os aplicativos Orquestrator. Confirme entrando novamente.',
    ),
  );
  if (linked.length > 1 && !linked.includes('apple.com')) {
    const label = element('label', 'Confirmar identidade com ', 'acct-method');
    const select = element('select');
    for (const key of linked) {
      const option = element('option', providers[key]);
      option.value = key;
      option.selected = key === id;
      select.append(option);
    }
    select.addEventListener('change', () => {
      selection.provider = select.value;
      render();
    });
    label.append(select);
    panel.append(label);
  }
  panel.append(
    button(
      'Confirmar com ' + providers[id] + ' e excluir',
      () =>
        run(
          async () => {
            assertOwner(user);
            const verified = await reauthenticateWithPopup(user, provider(id));
            assertOwner(user);
            if (verified.user.uid !== user.uid) throw Error('Identidade divergente');
            if (id === 'apple.com') {
              const token = OAuthProvider.credentialFromResult(verified)?.accessToken;
              if (!token) throw Error('Revogação não confirmada');
              await revokeAccessToken(auth, token);
            }
            await user.getIdToken(true);
            assertOwner(user);
            await deleteSharedRecords(app, user.uid, () => assertOwner(user));
            assertOwner(user);
            await deleteUser(user);
          },
          'Conta Orquestrator excluída.',
          'A exclusão não foi concluída. Confirme novamente a mesma identidade ou contate o suporte.',
        ),
      'acct-danger',
    ),
    button(
      'Cancelar',
      () => {
        selection = null;
        render();
      },
      'acct-quiet',
    ),
  );
}
function profile(user) {
  const linked = user.providerData.map((x) => x.providerId).filter((id) => Object.hasOwn(providers, id));
  if (selection?.type === 'avatar') {
    chooseAvatar(user);
    return;
  }
  if (selection?.type === 'delete' && linked.length) {
    deletion(user, linked);
    return;
  }
  if (selection?.type === 'link') {
    const id = selection.provider;
    confirmAction(
      'Vincular ' + providers[id] + '?',
      'Confirme apenas se as duas identidades são suas. Elas passarão a abrir a mesma Conta Orquestrator.',
      'Confirmar vínculo com ' + providers[id],
      () =>
        run(async () => {
          assertOwner(user);
          await linkWithPopup(user, provider(id));
          assertOwner(user);
          await reload(user);
        }, 'Método vinculado.'),
    );
    return;
  }
  const picture = portrait(user);
  const img = imageFor(imgSrc(picture.photo), 'Foto do perfil');
  const head = element('div', '', 'acct-profile');
  const text = element('div');
  text.append(element('strong', user.displayName || 'Conta Orquestrator'));
  if (user.email) text.append(element('p', user.email));
  head.append(img, text);
  panel.append(head);
  void paintGallery(user, picture, img);
  if (linked.length)
    panel.append(element('p', 'Métodos vinculados: ' + linked.map((id) => providers[id]).join(', ')));
  panel.append(
    button(
      'Escolher avatar',
      () => {
        selection = { type: 'avatar' };
        render();
      },
      'acct-provider',
    ),
    button(
      'Atualizar perfil',
      () =>
        run(async () => {
          assertOwner(user);
          await reload(user);
        }, 'Perfil atualizado.'),
      'acct-quiet',
    ),
  );
  for (const [id, label] of Object.entries(providers)) {
    if (!linked.includes(id))
      panel.append(
        button(
          'Vincular ' + label,
          () => {
            selection = { type: 'link', provider: id };
            render();
          },
          'acct-quiet',
        ),
      );
  }
  panel.append(
    button(
      'Sair deste navegador',
      () => run(() => signOut(auth), 'Sessão encerrada neste navegador.'),
      'acct-quiet',
    ),
  );
  if (linked.length)
    panel.append(
      button(
        'Excluir Conta Orquestrator',
        () => {
          selection = { type: 'delete' };
          render();
        },
        'acct-danger',
      ),
    );
}
function render() {
  if (!panel) return;
  resetGallery();
  const user = auth.currentUser;
  showHeader(user);
  panel.replaceChildren();
  if (!ready) panel.append(element('p', 'Verificando sua conta…'));
  else if (!user) signInPanel();
  else profile(user);
  setStatus();
}
let lastUID = null;
onAuthStateChanged(
  auth,
  (user) => {
    if (lastUID !== user?.uid) {
      selection = null;
      info = '';
    }
    lastUID = user?.uid;
    ready = true;
    render();
  },
  () => {
    ready = true;
    info = 'Não foi possível restaurar a sessão. Reabra o perfil para tentar novamente.';
    render();
  },
);
document.addEventListener('tev:perfil-aberto', () => {
  selection = null;
  render();
  const user = auth.currentUser;
  if (user && !busy)
    reload(user)
      .then(() => {
        if (user === auth.currentUser && !selection && !busy) render();
      })
      .catch(() => {});
});
sheet?.addEventListener('close', resetGallery);
motion.addEventListener('change', () => showHeader(auth.currentUser));
