(function () {
  const STORAGE_KEY = "shiny-living-dex-v1";

  const games = [
    "Pokemon Legend Z-A", "Pokemon Ecarlate", "Pokemon Violet", "Legendes Pokemon Arceus", "Pokemon Epee",
    "Pokemon Bouclier", "Pokemon Diamant Etincelant", "Pokemon Perle Scintillante",
    "Pokemon Let's Go Pikachu", "Pokemon Let's Go Evoli", "Pokemon Ultra-Soleil", "Pokemon Ultra-Lune", "Pokemon Soleil", "Pokemon Lune",
    "Pokemon X", "Pokemon Y", "Pokemon Rubis Omega", "Pokemon Saphir Alpha", "Pokemon Noir 2", "Pokemon Blanc 2", "Pokemon Noir", "Pokemon Blanc",
    "Pokemon Platine", "Pokemon Diamant", "Pokemon Perle", "Pokemon HeartGold", "Pokemon SoulSilver", "Pokemon Rubis", "Pokemon Saphir", "Pokemon Emeraude",
    "Pokemon Or", "Pokemon Argent", "Pokemon Cristal", "Pokemon Jaune", "Pokemon Rouge Feu", "Pokemon Vert Feuille", "Pokemon Rouge", "Pokemon Bleu"
  ];
  const methods = [
    "Rencontre", "Masuda", "Reset", "Raid", "Expedition Dynamax", "Apparition massive",
    "SOS", "Safari des Amis", "Peche a la chaine", "Horde", "Navi-Dex", "Poke-Radar"
  ];
  const balls = [
    "", "Poke Ball", "Super Ball", "Hyper Ball", "Master Ball",
    "Honor Ball", "Luxe Ball", "Soin Ball", "Filet Ball", "Scuba Ball", "Faiblo Ball",
    "Chrono Ball", "Bis Ball", "Rapide Ball", "Sombre Ball", "Memoire Ball",
    "Safari Ball", "Parc Ball", "Speed Ball", "Niveau Ball", "Appat Ball",
    "Masse Ball", "Love Ball", "Copain Ball", "Lune Ball", "Reve Ball", "Ultra Ball", "Masse Ball", "Mégamasse Ball", "Gigamasse Ball", "Plume Ball", "Envol Ball", "Propulse Ball"
  ];

  const state = {
    pokemon: [],
    entries: {},
    profiles: [],
    viewingPlayerId: null,
    loadedPlayerId: null,
    routeRequestId: 0,
    localMigrationUserId: null,
    client: null,
    session: null,
    storageReady: false,
    mfaVerified: false,
    mfaFactorId: null,
    mfaMode: null,
    activePage: "home",
    activeFormCategory: "alola",
    huntPickId: null,
    search: "",
    status: "all",
    current: null
  };

  const el = {
    tabs: document.querySelector("#generation-tabs"),
    formTabs: document.querySelector("#form-tabs"),
    grid: document.querySelector("#dex-grid"),
    pageTitle: document.querySelector("#page-title"),
    pageSubtitle: document.querySelector("#page-subtitle"),
    progressBar: document.querySelector("#progress-bar"),
    progressPercent: document.querySelector("#progress-percent"),
    ownedCount: document.querySelector("#owned-count"),
    totalCount: document.querySelector("#total-count"),
    search: document.querySelector("#search-input"),
    status: document.querySelector("#status-filter"),
    searchLabel: document.querySelector("#search-label"),
    exportButton: document.querySelector("#export-button"),
    importControl: document.querySelector("#import-control"),
    importInput: document.querySelector("#import-input"),
    connectionStatus: document.querySelector("#connection-status"),
    accountStatus: document.querySelector("#account-status"),
    loginButton: document.querySelector("#login-button"),
    logoutButton: document.querySelector("#logout-button"),
    authDialog: document.querySelector("#auth-dialog"),
    authForm: document.querySelector("#auth-form"),
    authEmail: document.querySelector("#login-email"),
    authPassword: document.querySelector("#login-password"),
    authError: document.querySelector("#auth-error"),
    loginSubmit: document.querySelector("#login-submit"),
    mfaForm: document.querySelector("#mfa-form"),
    mfaTitle: document.querySelector("#mfa-title"),
    mfaInstructions: document.querySelector("#mfa-instructions"),
    mfaQr: document.querySelector("#mfa-qr"),
    mfaSecretLabel: document.querySelector("#mfa-secret-label"),
    mfaSecret: document.querySelector("#mfa-secret"),
    mfaCode: document.querySelector("#mfa-code"),
    mfaError: document.querySelector("#mfa-error"),
    mfaSubmit: document.querySelector("#mfa-submit"),
    huntButton: document.querySelector("#hunt-button"),
    dialog: document.querySelector("#entry-dialog"),
    form: document.querySelector("#entry-form"),
    dialogNumber: document.querySelector("#dialog-number"),
    dialogName: document.querySelector("#dialog-name"),
    dialogImage: document.querySelector("#dialog-image"),
    caught: document.querySelector("#caught-input"),
    game: document.querySelector("#game-input"),
    method: document.querySelector("#method-input"),
    encounters: document.querySelector("#encounters-input"),
    ball: document.querySelector("#ball-input"),
    gender: document.querySelector("#gender-input"),
    date: document.querySelector("#date-input"),
    origin: document.querySelector("#origin-input"),
    deleteEntry: document.querySelector("#delete-entry"),
    saveEntry: document.querySelector("#save-entry"),
    entryMode: document.querySelector("#entry-mode"),
    statsButton: document.querySelector("#stats-button"),
    profileButton: document.querySelector("#profile-button"),
    profileDialog: document.querySelector("#profile-dialog"),
    profileForm: document.querySelector("#profile-form"),
    profileNickname: document.querySelector("#profile-nickname"),
    profileError: document.querySelector("#profile-error"),
    profileSave: document.querySelector("#profile-save"),
    profilePanel: document.querySelector("#profile-panel"),
    accountNicknameForm: document.querySelector("#account-nickname-form"),
    accountNickname: document.querySelector("#account-nickname"),
    accountNicknameStatus: document.querySelector("#account-nickname-status"),
    accountEmailForm: document.querySelector("#account-email-form"),
    accountEmail: document.querySelector("#account-email"),
    accountEmailStatus: document.querySelector("#account-email-status"),
    accountPasswordForm: document.querySelector("#account-password-form"),
    accountPassword: document.querySelector("#account-password"),
    accountPasswordConfirm: document.querySelector("#account-password-confirm"),
    accountPasswordStatus: document.querySelector("#account-password-status"),
    resetMfaButton: document.querySelector("#reset-mfa-button"),
    accountMfaStatus: document.querySelector("#account-mfa-status")
  };

  const pages = [
    { id: "home", label: "Joueurs", title: "Joueurs", home: true },
    { id: "all", label: "Tous", title: "Tous les Pokemon", all: true },
    { id: "hunt", label: "Hunt", title: "Hunt aleatoire", hunt: true },
    { id: "gen-1", label: "Gen 1", title: "Generation 1", range: [1, 151] },
    { id: "gen-2", label: "Gen 2", title: "Generation 2", range: [152, 251] },
    { id: "gen-3", label: "Gen 3", title: "Generation 3", range: [252, 386] },
    { id: "gen-4", label: "Gen 4", title: "Generation 4", range: [387, 493] },
    { id: "gen-5", label: "Gen 5", title: "Generation 5", range: [494, 649] },
    { id: "gen-6", label: "Gen 6", title: "Generation 6", range: [650, 721] },
    { id: "gen-7", label: "Gen 7", title: "Generation 7", range: [722, 809] },
    { id: "gen-8", label: "Gen 8", title: "Generation 8", range: [810, 905] },
    { id: "gen-9", label: "Gen 9", title: "Generation 9", range: [906, 1025] },
    { id: "forms", label: "Formes", title: "Formes regionales et variantes", forms: true },
    { id: "stats", label: "Stats", title: "Statistiques", stats: true },
    { id: "profile", label: "Profil", title: "Mon profil", profile: true }
  ];

  const formCategories = [
    { id: "alola", label: "Alola", suffix: "-a" },
    { id: "galar", label: "Galar", suffix: "-g" },
    { id: "hisui", label: "Hisui", suffix: "-hisui" },
    { id: "paldea", label: "Paldea", suffix: "-p" }
  ];

  init();

  async function init() {
    fillSelect(el.game, games, "Jeu non renseigné");
    fillSelect(el.method, methods, "Méthode non renseignée");
    el.ball.innerHTML = balls.map((ball) => `<option value="${escapeHtml(ball)}">${escapeHtml(ball || "Non renseignee")}</option>`).join("");
    initializeReadOnlyFields();
    bindEvents();
    renderTabs();
    renderFormTabs();
    state.pokemon = await loadPokemon();
    await connectToSupabase();
    render();
    await offerLocalMigration();
  }

  function bindEvents() {
    el.search.addEventListener("input", () => {
      state.search = el.search.value.trim().toLowerCase();
      render();
    });
    el.status.addEventListener("change", () => {
      state.status = el.status.value;
      render();
    });
    el.form.addEventListener("submit", saveCurrentEntry);
    el.deleteEntry.addEventListener("click", deleteCurrentEntry);
    el.exportButton.addEventListener("click", exportData);
    el.loginButton.addEventListener("click", () => {
      el.authError.hidden = true;
      el.authDialog.showModal();
    });
    el.logoutButton.addEventListener("click", () => signOut());
    el.authForm.addEventListener("submit", signIn);
    el.mfaForm.addEventListener("submit", verifyMfa);
    el.profileForm.addEventListener("submit", saveProfile);
    el.accountNicknameForm.addEventListener("submit", updateProfileNickname);
    el.accountEmailForm.addEventListener("submit", updateAccountEmail);
    el.accountPasswordForm.addEventListener("submit", updateAccountPassword);
    el.resetMfaButton.addEventListener("click", resetMfa);
    document.querySelector("#mfa-signout").addEventListener("click", () => signOut());
    document.querySelector("#profile-logout").addEventListener("click", () => signOut());
    el.authDialog.addEventListener("cancel", (event) => {
      if (state.session && !state.mfaVerified) event.preventDefault();
    });
    el.profileDialog.addEventListener("cancel", (event) => {
      if (state.session && state.mfaVerified
        && !state.profiles.some((profile) => profile.user_id === state.session.user.id)) {
        event.preventDefault();
      }
    });
    document.querySelector("#cancel-auth").addEventListener("click", () => el.authDialog.close());
    document.querySelector("#close-auth").addEventListener("click", () => el.authDialog.close());
    el.huntButton.addEventListener("click", () => {
      navigateToPage("hunt");
    });
    el.importInput.addEventListener("change", importData);
    el.statsButton.addEventListener("click", () => {
      navigateToPage("stats");
    });
    el.profileButton.addEventListener("click", () => {
      navigateToPage("profile");
    });
    el.grid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-player-id]");
      if (card) navigateToPlayer(card.dataset.playerId);
    });
    el.grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-timeline-year]");

      if (!button) return;

      const group = button.closest(".tl-year-group");

      if (!group) return;

      const isOpen = group.classList.toggle("open");

      button.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });
    el.grid.addEventListener("click", (event) => {

      const bar = event.target.closest(
        "[data-timeline-open-year]"
      );

      if (!bar) return;

      const year = Number(
        bar.dataset.timelineOpenYear
      );

      const month = bar.dataset.timelineOpenMonth
        ? Number(bar.dataset.timelineOpenMonth)
        : null;

      openTimelinePeriod(year, month);
    });
    el.grid.addEventListener("click", (event) => {

      const row = event.target.closest("[data-open-method]");

      if (!row) return;

      openMethodPage(row.dataset.openMethod);
    });
    el.grid.addEventListener("click", (event) => {

      const row = event.target.closest("[data-open-game]");

      if (!row) return;

      openGamePage(row.dataset.openGame);
    });
    window.addEventListener("hashchange", handleHashChange);
  }

  function initializeReadOnlyFields() {
    el.form.querySelectorAll("input, select").forEach((control) => {
      const output = document.createElement("output");
      output.className = "readonly-value";
      output.dataset.readonlyFor = control.id;
      output.hidden = true;
      control.closest("label").append(output);
    });
  }

  async function connectToSupabase() {
    const config = window.SUPABASE_CONFIG;
    if (!window.supabase?.createClient) {
      setConnectionStatus("La bibliothèque Supabase n'a pas pu être chargée.", true);
      updateAccountUI();
      return;
    }
    if (!config?.url || !config?.anonKey
      || config.url.includes("YOUR_PROJECT_ID") || config.anonKey.includes("YOUR_SUPABASE")) {
      setConnectionStatus("Configure l'URL et la clé publique Supabase dans JS/supabase-config.js.");
      updateAccountUI();
      return;
    }

    try {
      state.client = window.supabase.createClient(config.url, config.anonKey);
      const { data, error } = await state.client.auth.getSession();
      if (error) throw error;
      state.session = data.session;
      await loadProfiles();
      state.storageReady = true;
      state.client.auth.onAuthStateChange((_event, session) => {
        state.session = session;
        if (!session) state.mfaVerified = false;
        updateAccountUI();
        if (!session && state.activePage === "profile") location.hash = "home";
      });
      if (state.session) await requireMfa();
      await handleHashChange();
      setConnectionStatus("");
      updateAccountUI();
    } catch (error) {
      state.storageReady = false;
      setConnectionStatus(`Connexion Supabase impossible : ${error.message}`, true);
      updateAccountUI();
      if (state.session && !state.mfaVerified) showMfaFailure(error);
    }
  }

  async function loadProfiles() {
    const { data, error } = await state.client
      .from("player_profiles")
      .select("user_id,nickname")
      .order("nickname", { ascending: true });
    if (error) throw error;
    state.profiles = data || [];
  }

  async function loadRemoteEntries(playerId) {
    const entries = {};
    const pageSize = 1000;
    for (let start = 0; ; start += pageSize) {
      const { data, error } = await state.client
        .from("shiny_entries")
        .select("pokemon_id,caught,game,method,encounters,ball,gender,date,origin")
        .eq("player_id", playerId)
        .range(start, start + pageSize - 1);
      if (error) throw error;
      for (const row of data) {
        entries[row.pokemon_id] = {
          caught: row.caught,
          game: row.game || "",
          method: row.method || "",
          encounters: row.encounters ?? "",
          ball: row.ball || "",
          gender: row.gender || "",
          date: row.date || "",
          origin: row.origin || ""
        };
      }
      if (data.length < pageSize) break;
    }
    return entries;
  }

  async function handleHashChange() {
    const hash = location.hash.replace(/^#/, "");
    let playerId = null;
    let pageId = "home";
    const playerRoute = hash.match(/^player\/([0-9a-f-]+)\/([a-z0-9-]+)$/i);

    if (playerRoute) {
      const profile = state.profiles.find((item) => item.user_id === playerRoute[1]);
      const requestedPage = pages.find((page) => page.id === playerRoute[2] && !page.home);
      const isOwnProfilePage = playerRoute[2] !== "profile"
        || (state.mfaVerified && profile?.user_id === state.session?.user.id);
      if (profile && requestedPage && isOwnProfilePage) {
        playerId = profile.user_id;
        pageId = playerRoute[2];
      }
    } else if (hash === "profile") {
      const ownProfile = state.profiles.find((item) => item.user_id === state.session?.user.id);
      if (state.mfaVerified && ownProfile) {
        playerId = ownProfile.user_id;
        pageId = "profile";
      }
    } else if (pages.some((page) => page.id === hash && !page.home)) {
      const ownProfile = state.profiles.find((item) => item.user_id === state.session?.user.id);
      if (ownProfile && hash !== "profile") {
        playerId = ownProfile.user_id;
        pageId = hash;
      }
    }

    state.viewingPlayerId = playerId;
    state.activePage = pageId;
    const requestId = ++state.routeRequestId;
    if (!playerId) {
      state.entries = {};
      state.loadedPlayerId = null;
      render();
      return;
    }
    if (!state.client || !state.storageReady) {
      render();
      return;
    }
    try {
      if (state.loadedPlayerId !== playerId) {
        state.entries = {};
        state.loadedPlayerId = null;
        el.grid.innerHTML = `<p class="empty-state">Chargement du Living Dex...</p>`;
        const entries = await loadRemoteEntries(playerId);
        if (requestId !== state.routeRequestId) return;
        state.entries = entries;
        state.loadedPlayerId = playerId;
      }
      if (requestId === state.routeRequestId) {
        render();
        await offerLocalMigration();
      }
    } catch (error) {
      if (requestId === state.routeRequestId) {
        setConnectionStatus(`Chargement du Living Dex impossible : ${error.message}`, true);
        render();
      }
    }
  }

  function navigateToPlayer(playerId) {
    location.hash = `player/${playerId}/all`;
  }

  function navigateToPage(pageId) {
    if (pageId === "home") {
      location.hash = "home";
      return;
    }
    if (pageId === "profile") {
      if (!state.session) {
        el.authError.hidden = true;
        el.authDialog.showModal();
        return;
      }
      if (!state.mfaVerified) return;
      const ownProfile = state.profiles.find((profile) => profile.user_id === state.session.user.id);
      if (!ownProfile) {
        promptProfileSetup();
        return;
      }
      location.hash = "profile";
      return;
    }
    const playerId = state.viewingPlayerId || state.session?.user.id;
    if (!playerId || !state.profiles.some((profile) => profile.user_id === playerId)) {
      location.hash = "home";
      return;
    }
    location.hash = `player/${playerId}/${pageId}`;
  }

  function promptProfileSetup() {
    if (!state.session || !state.mfaVerified) return;
    if (state.profiles.some((profile) => profile.user_id === state.session.user.id)) return;
    el.profileNickname.value = "";
    el.profileError.hidden = true;
    if (!el.profileDialog.open) el.profileDialog.showModal();
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!state.session || !state.mfaVerified) {
      el.profileError.textContent = "Connecte-toi et valide la double authentification pour créer ton profil.";
      el.profileError.hidden = false;
      return;
    }
    const nickname = el.profileNickname.value.trim();
    if (nickname.length < 2 || nickname.length > 32) {
      el.profileError.textContent = "Le pseudo doit contenir entre 2 et 32 caractères.";
      el.profileError.hidden = false;
      return;
    }
    el.profileSave.disabled = true;
    el.profileError.hidden = true;
    try {
      const { data, error } = await state.client.from("player_profiles")
        .insert({ user_id: state.session.user.id, nickname })
        .select("user_id,nickname")
        .single();
      if (error) throw error;
      state.profiles = [...state.profiles, data].sort((a, b) => a.nickname.localeCompare(b.nickname));
      el.profileDialog.close();
      setConnectionStatus("Profil créé. Ton Living Dex est prêt.");
      navigateToPlayer(data.user_id);
    } catch (error) {
      el.profileError.textContent = `Création du profil impossible : ${error.message}`;
      el.profileError.hidden = false;
    } finally {
      el.profileSave.disabled = false;
    }
  }

  async function updateProfileNickname(event) {
    event.preventDefault();
    const profile = state.profiles.find((item) => item.user_id === state.session?.user.id);
    if (!canEditCurrentPlayer() || !profile) {
      setProfileStatus(el.accountNicknameStatus, "Connecte-toi au compte du joueur et valide la double authentification.", true);
      return;
    }

    const nickname = el.accountNickname.value.trim();
    if (nickname.length < 2 || nickname.length > 32) {
      setProfileStatus(el.accountNicknameStatus, "Le pseudo doit contenir entre 2 et 32 caractères.", true);
      return;
    }

    const button = el.accountNicknameForm.querySelector("button[type='submit']");
    button.disabled = true;
    try {
      const { data, error } = await state.client.from("player_profiles")
        .update({ nickname })
        .eq("user_id", state.session.user.id)
        .select("user_id,nickname")
        .single();
      if (error) throw error;
      state.profiles = state.profiles.map((item) => item.user_id === data.user_id ? data : item)
        .sort((a, b) => a.nickname.localeCompare(b.nickname));
      setProfileStatus(el.accountNicknameStatus, "Pseudo mis à jour.");
      render();
    } catch (error) {
      setProfileStatus(el.accountNicknameStatus, `Modification du pseudo impossible : ${error.message}`, true);
    } finally {
      button.disabled = false;
    }
  }

  async function updateAccountEmail(event) {
    event.preventDefault();
    if (!canEditCurrentPlayer()) {
      setProfileStatus(el.accountEmailStatus, "Connecte-toi au compte du joueur et valide la double authentification.", true);
      return;
    }

    const email = el.accountEmail.value.trim();
    if (!email) {
      setProfileStatus(el.accountEmailStatus, "Saisis une adresse e-mail valide.", true);
      return;
    }

    const button = el.accountEmailForm.querySelector("button[type='submit']");
    button.disabled = true;
    el.accountEmailStatus.hidden = true;
    try {
      const { error } = await state.client.auth.updateUser({ email });
      if (error) throw error;
      setProfileStatus(el.accountEmailStatus, "Demande envoyée. Suis les e-mails de confirmation de Supabase pour valider la nouvelle adresse.");
    } catch (error) {
      setProfileStatus(el.accountEmailStatus, `Modification de l’e-mail impossible : ${error.message}`, true);
    } finally {
      button.disabled = false;
    }
  }

  async function updateAccountPassword(event) {
    event.preventDefault();
    if (!canEditCurrentPlayer()) {
      setProfileStatus(el.accountPasswordStatus, "Connecte-toi au compte du joueur et valide la double authentification.", true);
      return;
    }

    const password = el.accountPassword.value;
    if (!password || password !== el.accountPasswordConfirm.value) {
      setProfileStatus(el.accountPasswordStatus, "Les deux mots de passe doivent être identiques.", true);
      return;
    }

    const button = el.accountPasswordForm.querySelector("button[type='submit']");
    button.disabled = true;
    el.accountPasswordStatus.hidden = true;
    try {
      const { error } = await state.client.auth.updateUser({ password });
      if (error) throw error;
      el.accountPasswordForm.reset();
      setProfileStatus(el.accountPasswordStatus, "Mot de passe modifié.");
    } catch (error) {
      setProfileStatus(el.accountPasswordStatus, `Modification du mot de passe impossible : ${error.message}`, true);
    } finally {
      button.disabled = false;
    }
  }

  async function resetMfa() {
    if (!canEditCurrentPlayer()) {
      setProfileStatus(el.accountMfaStatus, "Connecte-toi au compte du joueur et valide la double authentification.", true);
      return;
    }
    if (!confirm("Supprimer le facteur TOTP actuel et te déconnecter ? Tu devras reconfigurer la double authentification à ta prochaine connexion.")) {
      return;
    }

    el.resetMfaButton.disabled = true;
    el.accountMfaStatus.hidden = true;
    try {
      const { data, error } = await state.client.auth.mfa.listFactors();
      if (error) throw error;
      const factors = Array.isArray(data.all)
        ? data.all.filter((factor) => factor.factor_type === "totp")
        : data.totp;
      if (!factors.length) {
        throw new Error("Aucun facteur TOTP n’est associé à ce compte.");
      }

      for (const factor of factors) {
        const { error: unenrollError } = await state.client.auth.mfa.unenroll({ factorId: factor.id });
        if (unenrollError) throw unenrollError;
      }

      state.mfaVerified = false;
      updateAccountUI();
      await signOut("Double authentification réinitialisée. Reconnecte-toi pour scanner un nouveau QR code.");
      if (state.session) {
        setProfileStatus(el.accountMfaStatus, "Le facteur a été supprimé, mais la déconnexion a échoué. Déconnecte-toi avant de te reconnecter.", true);
      }
    } catch (error) {
      setProfileStatus(el.accountMfaStatus, `Réinitialisation de la double authentification impossible : ${error.message}`, true);
    } finally {
      el.resetMfaButton.disabled = false;
    }
  }

  function setProfileStatus(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("error-message", isError);
    element.hidden = false;
  }

  function updateAccountUI() {
    const canEdit = canEditCurrentPlayer();
    const isAuthenticated = state.storageReady && Boolean(state.session) && state.mfaVerified;
    el.accountStatus.textContent = isAuthenticated
      ? "Connecté"
      : state.session ? "Validation 2FA requise" : "Consultation publique";
    el.loginButton.hidden = Boolean(state.session);
    el.logoutButton.hidden = !state.session;
    el.profileButton.hidden = !isAuthenticated
      || !state.profiles.some((profile) => profile.user_id === state.session?.user.id);
    el.profileButton.classList.toggle("active", state.activePage === "profile");
    el.importControl.hidden = !canEdit || state.activePage === "home" || state.activePage === "profile";
  }

  function canEditCurrentPlayer() {
    return state.storageReady
      && state.mfaVerified
      && Boolean(state.session)
      && state.viewingPlayerId === state.session.user.id;
  }

  function setConnectionStatus(message, isError = false) {
    el.connectionStatus.textContent = message;
    el.connectionStatus.classList.toggle("error-message", isError);
    el.connectionStatus.hidden = !message;
  }

  async function signIn(event) {
    event.preventDefault();
    if (!state.client) {
      el.authError.textContent = "Supabase n'est pas configuré.";
      el.authError.hidden = false;
      return;
    }
    el.loginSubmit.disabled = true;
    el.authError.hidden = true;
    try {
      const { data, error } = await state.client.auth.signInWithPassword({
        email: el.authEmail.value.trim(),
        password: el.authPassword.value
      });
      if (error) throw error;
      state.session = data.session;
      state.mfaVerified = false;
      el.authForm.reset();
      await requireMfa();
      await handleHashChange();
    } catch (error) {
      if (state.session && !state.mfaVerified) {
        showMfaFailure(error);
      } else {
        el.authError.textContent = `Connexion refusée : ${error.message}`;
        el.authError.hidden = false;
      }
    } finally {
      el.loginSubmit.disabled = false;
    }
  }

  async function requireMfa() {
    const { data: assurance, error: assuranceError } =
      await state.client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assuranceError) throw assuranceError;

    if (assurance.currentLevel === "aal2") {
      state.mfaVerified = true;
      state.mfaMode = null;
      el.authForm.hidden = false;
      el.mfaForm.hidden = true;
      el.mfaQr.removeAttribute("src");
      el.mfaSecret.textContent = "";
      updateAccountUI();
      el.authDialog.close();
      setConnectionStatus("Connexion sécurisée. Tes modifications sont synchronisées.");
      promptProfileSetup();
      await offerLocalMigration();
      render();
      return;
    }

    state.mfaVerified = false;
    const { data: factors, error: factorsError } = await state.client.auth.mfa.listFactors();
    if (factorsError) throw factorsError;
    const listedTotpFactors = Array.isArray(factors.all)
      ? factors.all.filter((factor) => factor.factor_type === "totp")
      : [];
    const totpFactors = listedTotpFactors.length ? listedTotpFactors : factors.totp;
    const verifiedFactor = totpFactors.find((factor) => factor.status === "verified");
    if (verifiedFactor) {
      state.mfaFactorId = verifiedFactor.id;
      state.mfaMode = "challenge";
      el.mfaTitle.textContent = "Vérification en deux étapes";
      el.mfaInstructions.textContent = "Saisis le code à 6 chiffres affiché dans Google Authenticator.";
      el.mfaQr.hidden = true;
      el.mfaSecretLabel.hidden = true;
    } else {
      for (const factor of totpFactors.filter((item) => item.status === "unverified")) {
        const { error } = await state.client.auth.mfa.unenroll({ factorId: factor.id });
        if (error) throw error;
      }
      let enrollmentResponse = await state.client.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Google Authenticator"
      });
      if (String(enrollmentResponse.error?.message || "").toLowerCase().includes("friendly name")) {
        enrollmentResponse = await state.client.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: `Google Authenticator ${Date.now()}`
        });
      }
      const { data: enrollment, error: enrollmentError } = enrollmentResponse;
      if (enrollmentError) throw enrollmentError;
      state.mfaFactorId = enrollment.id;
      state.mfaMode = "enroll";
      el.mfaTitle.textContent = "Activer la double authentification";
      el.mfaInstructions.textContent = "Scanne ce QR code avec Google Authenticator, puis saisis le code généré. Conserve la clé manuelle en lieu sûr.";
      el.mfaQr.src = enrollment.totp.qr_code;
      el.mfaQr.hidden = false;
      el.mfaSecret.textContent = enrollment.totp.secret;
      el.mfaSecretLabel.hidden = false;
    }

    el.authForm.hidden = true;
    el.mfaForm.hidden = false;
    el.mfaCode.disabled = false;
    el.mfaSubmit.hidden = false;
    el.mfaCode.value = "";
    el.mfaError.hidden = true;
    updateAccountUI();
    if (!el.authDialog.open) el.authDialog.showModal();
    el.mfaCode.focus();
  }

  function showMfaFailure(error) {
    state.mfaVerified = false;
    state.mfaMode = null;
    el.authForm.hidden = true;
    el.mfaForm.hidden = false;
    el.mfaTitle.textContent = "Vérification indisponible";
    el.mfaInstructions.textContent = "La double authentification n'a pas pu démarrer. Déconnecte-toi puis réessaie.";
    el.mfaQr.hidden = true;
    el.mfaSecretLabel.hidden = true;
    el.mfaCode.disabled = true;
    el.mfaSubmit.hidden = true;
    el.mfaError.textContent = error.message;
    el.mfaError.hidden = false;
    updateAccountUI();
    if (!el.authDialog.open) el.authDialog.showModal();
  }

  async function verifyMfa(event) {
    event.preventDefault();
    if (!state.mfaFactorId || !state.mfaMode) return;
    el.mfaSubmit.disabled = true;
    el.mfaError.hidden = true;
    try {
      const { data: challenge, error: challengeError } = await state.client.auth.mfa.challenge({
        factorId: state.mfaFactorId
      });
      if (challengeError) throw challengeError;
      const { data, error } = await state.client.auth.mfa.verify({
        factorId: state.mfaFactorId,
        challengeId: challenge.id,
        code: el.mfaCode.value.trim()
      });
      if (error) throw error;

      const { data: assurance, error: assuranceError } =
        await state.client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) throw assuranceError;
      if (assurance.currentLevel !== "aal2") {
        throw new Error("Supabase n'a pas confirmé le niveau AAL2.");
      }
      state.session = data.session || state.session;
      state.mfaVerified = true;
      state.mfaMode = null;
      state.mfaFactorId = null;
      el.mfaQr.removeAttribute("src");
      el.mfaSecret.textContent = "";
      el.mfaForm.reset();
      el.mfaForm.hidden = true;
      el.authForm.hidden = false;
      el.mfaCode.disabled = false;
      el.mfaSubmit.hidden = false;
      el.authDialog.close();
      updateAccountUI();
      setConnectionStatus("Double authentification validée. Tes modifications sont synchronisées.");
      promptProfileSetup();
      await offerLocalMigration();
      await handleHashChange();
    } catch (error) {
      el.mfaError.textContent = `Code invalide ou vérification impossible : ${error.message}`;
      el.mfaError.hidden = false;
    } finally {
      el.mfaSubmit.disabled = false;
    }
  }

  async function signOut(successMessage = "") {
    if (typeof successMessage !== "string") {
      successMessage = "";
    }
    try {
      const { error } = await state.client.auth.signOut();
      if (error) throw error;
      state.session = null;
      state.mfaVerified = false;
      state.localMigrationUserId = null;
      state.mfaFactorId = null;
      state.mfaMode = null;
      el.mfaQr.removeAttribute("src");
      el.mfaSecret.textContent = "";
      el.authForm.reset();
      el.mfaForm.reset();
      el.authForm.hidden = false;
      el.mfaForm.hidden = true;
      el.mfaCode.disabled = false;
      el.mfaSubmit.hidden = false;
      el.authDialog.close();
      el.profileDialog.close();
      updateAccountUI();
      if (state.activePage === "profile") location.hash = "home";
      setConnectionStatus(successMessage);
      render();
    } catch (error) {
      setConnectionStatus(`Déconnexion impossible : ${error.message}`, true);
    }
  }

  async function loadPokemon() {
    const localSprites = Array.isArray(window.LOCAL_SHINY_SPRITES) ? window.LOCAL_SHINY_SPRITES : [];
    const localMap = buildLocalMap(localSprites);
    const baseData = Array.isArray(window.POKEMON_DATA) ? window.POKEMON_DATA : [];

    if (!baseData.length) {
      return localSprites.map((item, index) => ({
        id: item.slug,
        dex: index + 1,
        name: item.name,
        slug: item.slug,
        generation: guessGeneration(index + 1),
        image: item.path,
        isForm: item.slug.includes("-")
      }));
    }

    return baseData
      .map((item) => {
        const slug = normaliseSlug(item.name);
        const local = findLocalSprite(item.name, localMap);
        return {
          id: String(item.dex),
          dex: item.dex,
          name: item.name,
          slug,
          generation: item.generation,
          image: local ? local.path : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${item.dex}.png`,
          isForm: false
        };
      })
      .concat(buildLocalForms(localSprites, baseData))
      .sort((a, b) => (a.dex || 9999) - (b.dex || 9999) || a.name.localeCompare(b.name));
  }

  function buildLocalMap(localSprites) {
    const map = new Map();
    localSprites.forEach((item) => {
      const slug = normaliseSlug(item.slug);
      map.set(slug, item);
      map.set(slug.replace(/-/g, ""), item);
    });
    return map;
  }

  function findLocalSprite(name, localMap) {
    const slug = normaliseSlug(name);
    const compact = slug.replace(/-/g, "");
    const aliases = {
      "m-mime": "mmime",
      "mime-jr": "mimejr",
      "type-0": "type0",
      "ho-oh": "ho-oh",
      "porygon-z": "porygon-z",
      "flabebe": "flabebe",
      "nidoran-f": "nidoran-f",
      "nidoran-m": "nidoran-m"
    };
    return localMap.get(slug) || localMap.get(compact) || localMap.get(aliases[slug]);
  }

  function buildLocalForms(localSprites, baseData) {
    return localSprites
      .map((item) => {
        const category = getFormCategory(item.slug);
        return category ? { item, category } : null;
      })
      .filter(Boolean)
      .map((item, index) => ({
        id: `form-${item.item.slug}`,
        dex: getBaseDexNumber(item.item.name, item.category, baseData) || 10000 + index,
        name: formatRegionalFormName(item.item.name, item.category),
        slug: item.item.slug,
        generation: 0,
        image: item.item.path,
        isForm: true,
        formCategory: item.category.id
      }));
  }

  function getFormCategory(slug) {
    return formCategories.find((category) => slug.endsWith(category.suffix));
  }

  function formatRegionalFormName(name, category) {
    const suffix = category.suffix.slice(1);
    const pattern = new RegExp(`\\s+${suffix}$`, "i");
    return name.replace(pattern, "");
  }

  function getBaseDexNumber(name, category, baseData) {
    const baseName = formatRegionalFormName(name, category);
    const baseSlug = normaliseSlug(baseName);
    const basePokemon = baseData.find((pokemon) => normaliseSlug(pokemon.name) === baseSlug);
    return basePokemon ? basePokemon.dex : null;
  }

  function renderTabs() {
    el.tabs.innerHTML = pages.filter((page) => !page.hunt && !page.stats && !page.profile).map((page) => (
      `<button class="tab" type="button" data-page="${page.id}">${page.label}</button>`
    )).join("");
    el.tabs.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (!button) return;
      navigateToPage(button.dataset.page);
    });
  }

  function renderFormTabs() {
    el.formTabs.innerHTML = formCategories.map((category) => (
      `<button class="tab" type="button" data-form-category="${category.id}">${category.label}</button>`
    )).join("");
    el.formTabs.addEventListener("click", (event) => {
      const button = event.target.closest("[data-form-category]");
      if (!button) return;
      state.activeFormCategory = button.dataset.formCategory;
      render();
    });
  }

  function render() {
    document.querySelector(".progress-panel").style.display = "";
    document.querySelector(".progress-track").style.display = "";
    if (state.activePage === "profile" && !canEditCurrentPlayer()) state.activePage = "home";
    if (!pages.some((page) => page.id === state.activePage)) state.activePage = "all";
    const page = pages.find((item) => item.id === state.activePage);
    const pagePokemon = getPagePokemon(page);
    const filtered = pagePokemon.filter(matchesFilters);
    const owned = pagePokemon.filter((pokemon) => state.entries[pokemon.id]?.caught).length;
    const totalOwned = state.pokemon.filter((pokemon) => state.entries[pokemon.id]?.caught).length;
    const isHome = Boolean(page.home);
    const isProfile = Boolean(page.profile);
    document.body.dataset.view = isHome ? "directory"
      : isProfile ? "profile"
        : page.hunt ? "hunt"
          : page.stats ? "stats"
            : "dex";
    document.body.classList.toggle("directory-view", isHome);
    document.body.classList.toggle("profile-view", isProfile);

    document.querySelectorAll(".tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.page === page.id);
    });
    el.search.closest("label").hidden = isHome || isProfile;
    el.searchLabel.textContent = isHome ? "Rechercher un joueur" : "Recherche";
    el.search.placeholder = isHome ? "Pseudo..." : "Nom, jeu, méthode...";
    el.status.closest("label").hidden = isHome || isProfile;
    el.exportButton.hidden = isHome || isProfile;
    el.importControl.hidden = isHome || isProfile || !state.session || !state.mfaVerified
      || state.viewingPlayerId !== state.session?.user.id;
    el.huntButton.hidden = isHome || isProfile;
    el.statsButton.hidden = isHome || isProfile;
    el.huntButton.closest(".toolbar-actions").hidden = isHome || isProfile;
    el.huntButton.classList.toggle("active", Boolean(page.hunt));
    el.statsButton.classList.toggle("active", Boolean(page.stats));
    el.formTabs.classList.toggle("visible", Boolean(page.forms));
    el.profilePanel.hidden = !isProfile;
    el.grid.hidden = isProfile;
    el.formTabs.querySelectorAll("[data-form-category]").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.formCategory === state.activeFormCategory);
    });

    if (page.home) {
      renderHomePage();
      return;
    }

    if (page.profile) {
      renderProfilePage();
      return;
    }

    if (page.hunt) {
      renderHuntPage(pagePokemon, owned);
      return;
    }

    if (page.stats) {
      renderStatsPageOptimized();
      return;
    }

    const formCategory = formCategories.find((category) => category.id === state.activeFormCategory);
    const profile = state.profiles.find((item) => item.user_id === state.viewingPlayerId);
    el.pageTitle.textContent = profile ? `${profile.nickname} — ${page.forms ? `${page.title} - ${formCategory.label}` : page.title}` : page.title;
    el.pageSubtitle.textContent = `${owned} / ${pagePokemon.length} shiny renseignes`;
    setProgress(pagePokemon.length ? (owned / pagePokemon.length) * 100 : 0);
    el.ownedCount.textContent = totalOwned;
    el.totalCount.textContent = `/ ${state.pokemon.length} captures`;
    el.grid.innerHTML = filtered.length ? renderGridCards(filtered, page) : `<p class="empty-state">Aucun Pokemon pour ces filtres.</p>`;
    el.grid.querySelectorAll(".pokemon-card").forEach((button) => {
      button.addEventListener("click", () => openEntry(button.dataset.id));
    });
  }

  function renderHomePage() {
    const search = state.search;
    const profiles = state.profiles.filter((profile) => profile.nickname.toLowerCase().includes(search));
    const progressTrack = document.querySelector(".progress-track");
    progressTrack.style.display = "none";
    el.grid.hidden = false;
    el.profilePanel.hidden = true;
    el.formTabs.classList.remove("visible");
    el.pageTitle.textContent = "Living Dex communautaire";
    el.pageSubtitle.textContent = "Choisis un joueur pour consulter son Living Dex.";
    setProgress(0);
    el.ownedCount.textContent = state.profiles.length;
    el.totalCount.textContent = "/ joueurs";
    el.grid.innerHTML = profiles.length
      ? profiles.map((profile) => `
        <button class="player-card" type="button" data-player-id="${escapeHtml(profile.user_id)}">
          <span>Living Dex de</span>
          <strong>${escapeHtml(profile.nickname)}</strong>
          <span>Consulter le dex →</span>
        </button>
      `).join("")
      : `<p class="empty-state">${search ? "Aucun joueur correspondant." : "Aucun profil pour le moment."}</p>`;
  }

  function renderProfilePage() {
    const profile = state.profiles.find((item) => item.user_id === state.session.user.id);
    document.querySelector(".progress-track").style.display = "none";
    el.formTabs.classList.remove("visible");
    el.pageTitle.textContent = "Mon profil";
    el.pageSubtitle.textContent = "Gère tes informations de connexion et ta sécurité.";
    setProgress(0);
    el.ownedCount.textContent = state.pokemon.filter((pokemon) => state.entries[pokemon.id]?.caught).length;
    el.totalCount.textContent = `/ ${state.pokemon.length} captures`;
    el.accountNickname.value = profile.nickname;
    if (!el.accountEmail.value) el.accountEmail.value = state.session.user.email || "";
    el.accountMfaStatus.hidden = true;
    el.grid.hidden = true;
  }

  function getPagePokemon(page) {
    if (page.home || page.profile) return [];
    if (page.all || page.hunt) {
      return getAllPokemonOrdered();
    }
    if (page.forms) {
      return state.pokemon.filter((pokemon) => pokemon.isForm && pokemon.formCategory === state.activeFormCategory);
    }
    if (page.stats) {
      return [];
    }
    return state.pokemon.filter((pokemon) => pokemon.dex >= page.range[0] && pokemon.dex <= page.range[1] && !pokemon.isForm);
  }

  function setProgress(percentage) {
    const progress = Number.isFinite(percentage) ? Math.min(100, Math.max(0, percentage)) : 0;
    el.progressBar.style.width = `${progress}%`;
    el.progressPercent.textContent = `${progress.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}%`;
  }

  function getAllPokemonOrdered() {
    return state.pokemon
      .slice()
      .sort((a, b) => {
        if (a.isForm !== b.isForm) return a.isForm ? 1 : -1;
        return (a.dex || 9999) - (b.dex || 9999) || a.name.localeCompare(b.name);
      });
  }

  function matchesFilters(pokemon) {
    const entry = state.entries[pokemon.id] || {};
    if (state.status === "owned" && !entry.caught) return false;
    if (state.status === "missing" && entry.caught) return false;
    if (!state.search) return true;
    return [pokemon.name, pokemon.slug, entry.game, entry.method, entry.ball, entry.gender, formatOriginLabel(entry.origin)]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(state.search));
  }

  function formatOriginLabel(origin) {
    if (!origin) return "";
    if (origin === "direct") return "Obtenu direct";
    if (origin === "trade") return "Echange / transfert";
    if (origin.startsWith("evolved:")) return `Evolue depuis ${origin.slice(8)}`;
    return origin;
  }

  function renderCard(pokemon) {
    const entry = state.entries[pokemon.id] || {};
    const originLabel = formatOriginLabel(entry.origin);
    const dateLabel = entry.date ? new Date(entry.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
    const meta = [entry.game, entry.method, entry.encounters !== "" && entry.encounters !== null && entry.encounters !== undefined ? `${entry.encounters} rencontres` : "", originLabel, dateLabel].filter(Boolean).join(" - ");
    return `
      <button class="pokemon-card ${entry.caught ? "owned" : ""}" type="button" data-id="${escapeHtml(pokemon.id)}">
        <span class="dex-number">#${String(pokemon.dex).padStart(3, "0")}</span>
        ${entry.caught ? `<span class="owned-mark">*</span>` : ""}
        <img src="${escapeHtml(pokemon.image)}" alt="${escapeHtml(pokemon.name)}" loading="lazy">
        <span class="pokemon-name">${escapeHtml(pokemon.name)}</span>
        ${meta ? `<span class="meta-line">${escapeHtml(meta)}</span>` : ""}
      </button>
    `;
  }

  function renderGridCards(pokemon, page) {
    let hasInsertedFormsTitle = false;
    return pokemon.map((item) => {
      if (page.all && item.isForm && !hasInsertedFormsTitle) {
        hasInsertedFormsTitle = true;
        return `<h3 class="grid-separator">Formes</h3>${renderCard(item)}`;
      }
      return renderCard(item);
    }).join("");
  }

  function renderHuntPage(pagePokemon, owned) {
    const missing = pagePokemon.filter((pokemon) => !state.entries[pokemon.id]?.caught);
    let currentPick =
      missing.find((pokemon) => pokemon.id === state.huntPickId);

    if (!currentPick)
      currentPick = chooseRandomPokemon(missing);
    state.huntPickId = currentPick ? currentPick.id : null;

    const profile = state.profiles.find((item) => item.user_id === state.viewingPlayerId);
    el.pageTitle.textContent = profile ? `${profile.nickname} — Hunt aleatoire` : "Hunt aleatoire";
    el.pageSubtitle.textContent = missing.length
      ? `${missing.length} shiny encore manquants`
      : "Tous les shiny sont deja renseignes";
    setProgress(pagePokemon.length ? (owned / pagePokemon.length) * 100 : 0);
    el.ownedCount.textContent = owned;
    el.totalCount.textContent = `/ ${pagePokemon.length} captures`;

    if (!currentPick) {
      el.grid.innerHTML = `<p class="empty-state">Aucun Pokemon manquant a tirer.</p>`;
      return;
    }

    el.grid.innerHTML = `
      <section class="hunt-panel">
        <div class="hunt-copy">
          <p class="eyebrow">Prochaine cible</p>
          <p>Choix aléatoire de la prochaine cible parmi les shiny manquants</p>
          <h3>${escapeHtml(currentPick.name)}</h3>
        </div>
        <div class="hunt-card">
          ${renderCard(currentPick)}
        </div>
        <button id="reroll-hunt" class="primary" type="button">Relancer</button>
      </section>
    `;
    el.grid.querySelector("#reroll-hunt").addEventListener("click", async () => {
      await animateHuntRoll(missing);
      render();
    });
    el.grid.querySelector(".pokemon-card").addEventListener("click", () => openEntry(currentPick.id));
  }

  // ========================
  // Page Stats
  // ========================

  function renderStatsPage() {
    const caught = state.pokemon.filter(p => state.entries[p.id]?.caught);
    const total = state.pokemon.length;

    el.pageTitle.textContent = "Statistiques";
    el.pageSubtitle.textContent = `${caught.length} shiny captures sur ${total}`;
    setProgress(total ? (caught.length / total) * 100 : 0);
    el.ownedCount.textContent = caught.length;
    el.totalCount.textContent = `/ ${total} captures`;

    if (!caught.length) {
      el.grid.innerHTML = `<p class="empty-state">Aucun shiny capture pour l'instant. Lance une chasse !</p>`;
      return;
    }

    // --- Calcul des données ---
    const countBy = (key) => {
      const map = {};
      caught.forEach(p => {
        const v = state.entries[p.id][key] || "Non renseigne";
        map[v] = (map[v] || 0) + 1;
      });
      return Object.entries(map).sort((a, b) => b[1] - a[1]);
    };

    const byGame = countBy("game");
    const byMethod = countBy("method");
    const byBall = countBy("ball");
    const methodEncounterAverages = {};
    byMethod.forEach(([method]) => {
      const values = caught
        .filter((p) => (state.entries[p.id].method || "Non renseigne") === method)
        .map((p) => Number(state.entries[p.id].encounters))
        .filter((value) => Number.isFinite(value) && value > 0);
      methodEncounterAverages[method] = values.length
        ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
        : null;
    });

    // Par génération
    const byGen = {};
    caught.forEach(p => {
      const g = p.isForm ? "Formes" : `Gen ${p.generation || "?"}`;
      byGen[g] = (byGen[g] || 0) + 1;
    });
    const byGenEntries = Object.entries(byGen).sort((a, b) => {
      if (a[0] === "Formes") return 1;
      if (b[0] === "Formes") return -1;
      return a[0].localeCompare(b[0], undefined, { numeric: true });
    });

    // Par mois/année
    const byMonth = {};
    caught.forEach(p => {
      const d = state.entries[p.id].date;
      if (d) {
        const key = d.slice(0, 7); // YYYY-MM
        byMonth[key] = (byMonth[key] || 0) + 1;
      }
    });
    const byMonthEntries = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0]));

    // Streak / meilleur mois
    const bestMonth = byMonthEntries.reduce((best, cur) => cur[1] > (best?.[1] || 0) ? cur : best, null);
    const withEncounters = caught.filter(p => state.entries[p.id].encounters > 0);
    const avgEncounters = withEncounters.length
      ? Math.round(withEncounters.reduce((s, p) => s + Number(state.entries[p.id].encounters), 0) / withEncounters.length)
      : null;
    const maxEncountersEntry = withEncounters.reduce((best, p) => {
      const e = Number(state.entries[p.id].encounters);
      return e > (best ? Number(state.entries[best.id].encounters) : 0) ? p : best;
    }, null);
    const minEncountersEntry = withEncounters.reduce((best, p) => {
      const e = Number(state.entries[p.id].encounters);
      return e < (best ? Number(state.entries[best.id].encounters) : Infinity) ? p : best;
    }, null);

    // Dernier shiny capturé
    const withDate = caught.filter(p => state.entries[p.id].date).sort((a, b) =>
      state.entries[b.id].date.localeCompare(state.entries[a.id].date)
    );
    const lastCaught = withDate[0];

    el.grid.innerHTML = `
      <div class="stats-page">

        <!-- KPIs -->
        <div class="stats-kpis">
          <div class="stats-kpi">
            <span class="stats-kpi-value">${caught.length}</span>
            <span class="stats-kpi-label">Shiny captures</span>
            <em class="stats-kpi-note">Total des Shiny obtenus.</em>
          </div>
          <div class="stats-kpi">
            <span class="stats-kpi-value">${((caught.length / total) * 100).toFixed(1)}%</span>
            <span class="stats-kpi-label">Completion</span>
            <em class="stats-kpi-note">Part du living dex deja remplie.</em>
          </div>
          ${avgEncounters !== null ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${avgEncounters.toLocaleString("fr-FR")}</span>
            <span class="stats-kpi-label">Moy. rencontres</span>
            <em class="stats-kpi-note">Moyenne des rencontres globales.</em>
          </div>` : ""}
          ${bestMonth ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${bestMonth[1]}</span>
            <span class="stats-kpi-label">Record mensuel (${formatMonth(bestMonth[0])})</span>
            <em class="stats-kpi-note">Mois le plus productif en shiny.</em>
          </div>` : ""}
          ${lastCaught ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value stats-kpi-name">${escapeHtml(lastCaught.name)}</span>
            <span class="stats-kpi-label">Dernier shiny (${new Date(state.entries[lastCaught.id].date + "T00:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })})</span>
            <em class="stats-kpi-note">Derniere capture.</em>
          </div>` : ""}
          ${maxEncountersEntry ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${Number(state.entries[maxEncountersEntry.id].encounters).toLocaleString("fr-FR")}</span>
            <span class="stats-kpi-label">Max rencontres (${escapeHtml(maxEncountersEntry.name)})</span>
            <em class="stats-kpi-note">La shasse la plus longue.</em>
          </div>` : ""}
          ${minEncountersEntry ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${Number(state.entries[minEncountersEntry.id].encounters).toLocaleString("fr-FR")}</span>
            <span class="stats-kpi-label">Min rencontres (${escapeHtml(minEncountersEntry.name)})</span>
            <em class="stats-kpi-note">La shasse la plus courte.</em>
          </div>` : ""}
        </div>

        <!-- Charts row 1 -->
        <div class="stats-grid stats-grid-duo">
          ${renderBarChart("Par génération", byGenEntries, caught.length)}
          ${byMonthEntries.length ? renderTimelineChart("Captures dans le temps", byMonthEntries) : ""}
        </div>

        <!-- Charts row 2 -->
        <div class="stats-grid stats-grid-duo">
          ${renderBarChart("Par méthode", byMethod, caught.length, false, methodEncounterAverages)}
          ${renderBarChart("Par Poké Ball", byBall.slice(0, 12), caught.length)}
        </div>

        <!-- Charts row 3 -->
        <div class="stats-grid stats-grid-single">
          ${renderBarChart("Par jeu", byGame, caught.length, true)}
        </div>

      </div>
    `;
  }

  function renderStatsPageOptimized() {
    const profile = state.profiles.find((item) => item.user_id === state.viewingPlayerId);
    const statsTitle = profile ? `${profile.nickname} — Statistiques` : "Statistiques";
    const total = state.pokemon.length;
    const caught = [];
    const byGame = {};
    const byMethod = {};
    const byBall = {};
    const byGen = {};
    const byMonth = {};
    const methodEncounterSum = {};
    const methodEncounterCount = {};
    let totalEncounterSum = 0;
    let totalEncounterCount = 0;
    let maxEncountersEntry = null;
    let minEncountersEntry = null;
    let lastCaught = null;

    for (const pokemon of state.pokemon) {
      const entry = state.entries[pokemon.id];
      if (!entry?.caught) continue;
      caught.push(pokemon);

      const game = entry.game || "Non renseigne";
      const method = entry.method || "Non renseigne";
      const ball = entry.ball || "Non renseigne";
      const gen = pokemon.isForm ? "Formes" : `Gen ${pokemon.generation || "?"}`;
      const encounters = Number(entry.encounters);

      byGame[game] = (byGame[game] || 0) + 1;
      byMethod[method] = (byMethod[method] || 0) + 1;
      byBall[ball] = (byBall[ball] || 0) + 1;
      byGen[gen] = (byGen[gen] || 0) + 1;

      if (entry.date) {
        const monthKey = entry.date.slice(0, 7);
        byMonth[monthKey] = (byMonth[monthKey] || 0) + 1;
        if (!lastCaught || entry.date > state.entries[lastCaught.id].date) {
          lastCaught = pokemon;
        }
      }

      if (Number.isFinite(encounters) && encounters > 0) {
        totalEncounterSum += encounters;
        totalEncounterCount += 1;
        methodEncounterSum[method] = (methodEncounterSum[method] || 0) + encounters;
        methodEncounterCount[method] = (methodEncounterCount[method] || 0) + 1;
        if (!maxEncountersEntry || encounters > Number(state.entries[maxEncountersEntry.id].encounters)) {
          maxEncountersEntry = pokemon;
        }
        if (!minEncountersEntry || encounters < Number(state.entries[minEncountersEntry.id].encounters)) {
          minEncountersEntry = pokemon;
        }
      }
    }

    if (!caught.length) {
      el.pageTitle.textContent = statsTitle;
      el.pageSubtitle.textContent = "Aucune capture";
      el.grid.innerHTML = `<p class="empty-state">Aucun shiny capture pour l'instant. Lance une chasse !</p>`;
      setProgress(0);
      el.ownedCount.textContent = "0";
      el.totalCount.textContent = `/ ${total} captures`;
      return;
    }

    const byGameEntries = Object.entries(byGame).sort((a, b) => b[1] - a[1]);
    const byMethodEntries = Object.entries(byMethod).sort((a, b) => b[1] - a[1]);
    const byBallEntries = Object.entries(byBall).sort((a, b) => b[1] - a[1]);
    const byGenEntries = Object.entries(byGen).sort((a, b) => {
      if (a[0] === "Formes") return 1;
      if (b[0] === "Formes") return -1;
      return a[0].localeCompare(b[0], undefined, { numeric: true });
    });
    const byMonthEntries = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0]));
    const bestMonth = byMonthEntries.reduce((best, cur) => cur[1] > (best?.[1] || 0) ? cur : best, null);
    const avgEncounters = totalEncounterCount ? Math.round(totalEncounterSum / totalEncounterCount) : null;
    const methodEncounterAverages = {};
    for (const method of Object.keys(methodEncounterSum)) {
      methodEncounterAverages[method] = Math.round(methodEncounterSum[method] / methodEncounterCount[method]);
    }

    const completion = (caught.length / total) * 100;
    el.pageTitle.textContent = statsTitle;
    el.pageSubtitle.textContent = `${caught.length} shiny captures sur ${total}`;
    setProgress(completion);
    el.ownedCount.textContent = caught.length;
    el.totalCount.textContent = `/ ${total} captures`;

    el.grid.innerHTML = `
      <div class="stats-page">
        <div class="stats-kpis">
          <div class="stats-kpi">
            <span class="stats-kpi-value">${caught.length}</span>
            <span class="stats-kpi-label">Shiny captures</span>
            <em class="stats-kpi-note">Total des shiny obtenues</em>
          </div>
          <div class="stats-kpi">
            <span class="stats-kpi-value">${completion.toFixed(1)}%</span>
            <span class="stats-kpi-label">Completion</span>
            <em class="stats-kpi-note">Part du living dex deja remplie.</em>
          </div>
          ${avgEncounters !== null ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${avgEncounters.toLocaleString("fr-FR")}</span>
            <span class="stats-kpi-label">Moy. rencontres</span>
            <em class="stats-kpi-note">Moyenne de rencontre globale</em>
          </div>` : ""}
          ${bestMonth ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${bestMonth[1]}</span>
            <span class="stats-kpi-label">Record mensuel (${formatMonth(bestMonth[0])})</span>
            <em class="stats-kpi-note">Mois le plus productif</em>
          </div>` : ""}
          ${lastCaught ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value stats-kpi-name">${escapeHtml(lastCaught.name)}</span>
            <span class="stats-kpi-label">Dernier shiny (${new Date(state.entries[lastCaught.id].date + "T00:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })})</span>
            <em class="stats-kpi-note">Derniere capture</em>
          </div>` : ""}
          ${maxEncountersEntry ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${Number(state.entries[maxEncountersEntry.id].encounters).toLocaleString("fr-FR")}</span>
            <span class="stats-kpi-label">Max rencontres (${escapeHtml(maxEncountersEntry.name)})</span>
            <em class="stats-kpi-note">La shasse la plus longue</em>
          </div>` : ""}
          ${minEncountersEntry ? `
          <div class="stats-kpi">
            <span class="stats-kpi-value">${Number(state.entries[minEncountersEntry.id].encounters).toLocaleString("fr-FR")}</span>
            <span class="stats-kpi-label">Min rencontres (${escapeHtml(minEncountersEntry.name)})</span>
            <em class="stats-kpi-note">La shasse la plus courte</em>
          </div>` : ""}
        </div>
        <div class="stats-grid stats-grid-duo">
          ${renderBarChart("Par génération", byGenEntries, caught.length)}
          ${byMonthEntries.length ? renderTimelineChart("Captures dans le temps", byMonthEntries) : ""}
        </div>
        <div class="stats-grid stats-grid-duo">
          ${renderBarChart("Par méthode", byMethodEntries, caught.length, false, methodEncounterAverages)}
          ${renderBarChart("Par Poké Ball", byBallEntries.slice(0, 12), caught.length)}
        </div>
        <div class="stats-grid stats-grid-single">
          ${renderBarChart("Par jeu", byGameEntries, caught.length, true)}
        </div>
      </div>
    `;
  }

  function formatMonth(ym) {
    const [y, m] = ym.split("-");
    const months = ["jan", "fév", "mar", "avr", "mai", "jun", "jul", "aoû", "sep", "oct", "nov", "déc"];
    return `${months[parseInt(m, 10) - 1]} ${y}`;
  }

  function formatMonthCompact(ym) {
    const [y, m] = ym.split("-");
    const months = ["jan", "fév", "mar", "avr", "mai", "jun", "jul", "aoû", "sep", "oct", "nov", "déc"];
    return `${months[parseInt(m, 10) - 1]} ${y.slice(2)}`;
  }

  function getStatsDescription(title) {
    const cleanTitle = title.toLowerCase();
    if (cleanTitle.includes("jeu")) return "Repartition par version.";
    if (cleanTitle.includes("ball")) return "Top des balls utilisees.";
    if (cleanTitle.includes("méthode") || cleanTitle.includes("methode")) return "Repartition par methode & moyenne de rencontre.";
    if (cleanTitle.includes("temps")) return "Evolution de tes captures selon les dates renseignees.";
    return "Complétion par génération.";
  }

  function renderBarChart(title, entries, total, wide = false, averages = null) {
    if (!entries.length) return "";
    const max = entries[0][1];
    const bars = entries.map(([label, count]) => {
      const pct = Math.round((count / max) * 100);
      const share = ((count / total) * 100).toFixed(1);
      const averagePart = averages && averages[label] !== null && averages[label] !== undefined
        ? ` - moy. ${averages[label].toLocaleString("fr-FR")}`
        : "";
      const cleanTitle = title.toLowerCase();

      const isMethodChart =
        cleanTitle.includes("méthode") ||
        cleanTitle.includes("methode");

      const isGameChart =
        cleanTitle.includes("jeu");

      let clickableAttributes = "";

      if (isMethodChart) {
        clickableAttributes = `data-open-method="${escapeHtml(label)}"`;
      }

      if (isGameChart) {
        clickableAttributes = `data-open-game="${escapeHtml(label)}"`;
      }

      const isClickable = isMethodChart || isGameChart;
      return `
        <div class="stat-bar-row ${isClickable ? "stat-bar-clickable" : ""}" ${clickableAttributes}>
          <span class="stat-bar-label" title="${escapeHtml(label)}">${escapeHtml(label)}${escapeHtml(averagePart)}</span>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" style="width:${pct}%"></div>
          </div>
          <span class="stat-bar-count">${count} <em>${share}%</em></span>
        </div>
      `;
    }).join("");
    return `
      <div class="stats-card${wide ? " stats-card-wide" : ""}">
        <h3 class="stats-card-title">${escapeHtml(title)}</h3>
        <p class="stats-card-description"><em>${escapeHtml(getStatsDescription(title))}</em></p>
        <div class="stat-bars">${bars}</div>
      </div>
    `;
  }

  function openMethodPage(method) {
    document.querySelector(".progress-panel").style.display = "none";
    const pokemon = state.pokemon
      .filter((p) => {
        const entry = state.entries[p.id];

        return (
          entry?.caught &&
          (entry.method || "Non renseigne") === method
        );
      })
      .sort((a, b) => {
        return (a.dex || 9999) - (b.dex || 9999)
          || a.name.localeCompare(b.name);
      });

    el.pageTitle.textContent = method;

    el.pageSubtitle.textContent =
      `${pokemon.length} shiny${pokemon.length > 1 ? "s" : ""} obtenu${pokemon.length > 1 ? "s" : ""} avec cette méthode`;

    setProgress(100);

    el.grid.innerHTML = `
    <div class="timeline-results">

      <div class="timeline-results-header">

        <button
          id="method-back"
          class="timeline-back"
          type="button"
        >
          <span>←</span>
          Retour aux statistiques
        </button>

        <div class="timeline-results-title">

          <span class="eyebrow">
            Méthode de chasse
          </span>

          <h3>
            ${escapeHtml(method)}
          </h3>

          <p>
            ${pokemon.length}
            shiny${pokemon.length > 1 ? "s" : ""}
          </p>

        </div>

      </div>

      <div class="timeline-pokemon-grid">

        ${pokemon.length
        ? renderGridCards(pokemon, { all: false })
        : `
              <p class="empty-state">
                Aucun shiny obtenu avec cette méthode.
              </p>
            `
      }

      </div>

    </div>
  `;

    // Retour aux statistiques
    el.grid
      .querySelector("#method-back")
      ?.addEventListener("click", () => {
        document.querySelector(".progress-panel").style.display = "";
        renderStatsPageOptimized();
      });

    // Les cartes Pokémon restent cliquables
    el.grid
      .querySelectorAll(".pokemon-card")
      .forEach((card) => {
        card.addEventListener("click", () => {
          openEntry(card.dataset.id);
        });
      });
  }

  function openGamePage(game) {
    // On masque le bloc progression
    document.querySelector(".progress-panel").style.display = "none";

    const pokemon = state.pokemon
      .filter((p) => {
        const entry = state.entries[p.id];

        return (
          entry?.caught &&
          (entry.game || "Non renseigne") === game
        );
      })

      // Tri par numéro du Pokédex
      .sort((a, b) => {
        return (a.dex || 9999) - (b.dex || 9999)
          || a.name.localeCompare(b.name);
      });

    el.grid.innerHTML = `
    <div class="timeline-results">

      <div class="timeline-results-header">

        <button
          id="game-back"
          class="timeline-back"
          type="button"
        >
          <span>←</span>
          Retour aux statistiques
        </button>

        <div class="timeline-results-title">

          <span class="eyebrow">
            Jeu
          </span>

          <h3>
            ${escapeHtml(game)}
          </h3>

          <p>
            ${pokemon.length}
            shiny${pokemon.length > 1 ? "s" : ""}
          </p>

        </div>

      </div>

      <div class="timeline-pokemon-grid">

        ${pokemon.length
        ? renderGridCards(pokemon, { all: false })
        : `
              <p class="empty-state">
                Aucun shiny obtenu sur ce jeu.
              </p>
            `
      }

      </div>

    </div>
  `;

    // Retour aux statistiques
    el.grid
      .querySelector("#game-back")
      ?.addEventListener("click", () => {
        document.querySelector(".progress-panel").style.display = "";
        renderStatsPageOptimized();
      });

    // Ouverture des fiches Pokémon
    el.grid
      .querySelectorAll(".pokemon-card")
      .forEach((card) => {
        card.addEventListener("click", () => {
          openEntry(card.dataset.id);
        });
      });
  }

  function renderTimelineChart(title, entries) {
    if (!entries.length) return "";

    const years = {};

    // Création de toutes les années / tous les mois
    entries.forEach(([ym, count]) => {
      const [year, month] = ym.split("-");

      if (!years[year]) {
        years[year] = {
          total: 0,
          months: Array.from({ length: 12 }, (_, i) => ({
            month: i + 1,
            count: 0
          }))
        };
      }

      years[year].total += count;
      years[year].months[Number(month) - 1].count += count;
    });

    const yearEntries = Object.entries(years)
      .sort(([a], [b]) => Number(a) - Number(b));

    // Même échelle pour TOUT le graphique
    const maxValue = Math.max(
      ...yearEntries.map(([, data]) => data.total),
      ...yearEntries.flatMap(([, data]) =>
        data.months.map(month => month.count)
      )
    );

    const monthNames = [
      "Jan", "Fév", "Mar", "Avr",
      "Mai", "Juin", "Juil", "Aoû",
      "Sep", "Oct", "Nov", "Déc"
    ];

    const groups = yearEntries.map(([year, data]) => {

      const yearHeight = Math.max(
        3,
        Math.round((data.total / maxValue) * 100)
      );

      const months = data.months.map(month => {

        const h = month.count === 0
          ? 0
          : Math.max(
            3,
            Math.round((month.count / maxValue) * 100)
          );

        const fullMonth = new Date(
          Number(year),
          month.month - 1,
          1
        ).toLocaleDateString("fr-FR", {
          month: "long",
          year: "numeric"
        });

        return `
        <div class="tl-month-col">

          <div class="tl-bar-zone">

            ${month.count > 0 ? `
              <div
                class="tl-bar tl-month-bar"
                style="height:${h}%"
                data-timeline-open-year="${year}"
                data-timeline-open-month="${month.month}"
              >
                <div class="tl-tooltip">
                  <span class="tl-tooltip-date">
                    ${escapeHtml(fullMonth)}
                  </span>

                  <span class="tl-tooltip-value">
                    <strong>${month.count}</strong>
                    shiny${month.count > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            ` : ""}

          </div>

          <span class="tl-month-label">
            ${monthNames[month.month - 1]}
          </span>

        </div>
      `;
      }).join("");

      return `
      <div class="tl-year-group" data-year="${year}">

        <!-- ANNÉE FERMÉE -->
        <div class="tl-year-closed">

          <div class="tl-bar-zone">

            <div
              class="tl-bar tl-year-bar"
              style="height:${yearHeight}%"
              data-timeline-open-year="${year}"
            >
              <div class="tl-tooltip">

                <span class="tl-tooltip-date">
                  Année ${year}
                </span>

                <span class="tl-tooltip-value">
                  <strong>${data.total}</strong>
                  shiny${data.total > 1 ? "s" : ""}
                </span>

              </div>
            </div>

          </div>

          <button
            class="tl-year-toggle"
            type="button"
            data-timeline-year="${year}"
            aria-expanded="false"
          >
            ${year}
            <span class="tl-year-arrow">⌄</span>
          </button>

        </div>


        <!-- ANNÉE OUVERTE -->
        <div class="tl-year-open">

          <div class="tl-open-header">
            <button
              class="tl-year-toggle tl-year-toggle-open"
              type="button"
              data-timeline-year="${year}"
              aria-expanded="true"
            >
              <span>${year}</span>
              <span class="tl-year-total">
                ${data.total} shiny
              </span>
              <span class="tl-year-arrow">⌃</span>
            </button>
          </div>

          <div class="tl-months">
            ${months}
          </div>

        </div>

      </div>
    `;
    }).join("");

    return `
    <div class="stats-card timeline-card">

      <h3 class="stats-card-title">
        ${escapeHtml(title)}
      </h3>

      <p class="stats-card-description">
        <em>${escapeHtml(getStatsDescription(title))}</em>
      </p>

      <div class="tl-years">
        ${groups}
      </div>

    </div>
  `;
  }

  function openTimelinePeriod(year, month = null) {
    document.querySelector(".progress-panel").style.display = "none";
    const periodPrefix = month
      ? `${year}-${String(month).padStart(2, "0")}`
      : String(year);

    const pokemon = state.pokemon
      .filter((p) => {
        const entry = state.entries[p.id];

        if (!entry?.caught || !entry.date) {
          return false;
        }

        return month
          ? entry.date.startsWith(periodPrefix)
          : entry.date.startsWith(`${year}-`);
      })
      .sort((a, b) => {
        const dateA = state.entries[a.id].date;
        const dateB = state.entries[b.id].date;

        return dateA.localeCompare(dateB);
      });

    const title = month
      ? new Date(year, month - 1, 1)
        .toLocaleDateString("fr-FR", {
          month: "long",
          year: "numeric"
        })
      : `Année ${year}`;

    el.pageTitle.textContent = title;

    el.pageSubtitle.textContent =
      `${pokemon.length} shiny${pokemon.length > 1 ? "s" : ""} obtenu${pokemon.length > 1 ? "s" : ""}`;

    setProgress(100);

    el.grid.innerHTML = `
    <div class="timeline-results">

      <div class="timeline-results-header">

        <button
          id="timeline-back"
          class="timeline-back"
          type="button"
        >
          <span>←</span>
          Retour aux statistiques
        </button>

        <div class="timeline-results-title">
          <span class="eyebrow">
            Captures dans le temps
          </span>

          <h3>
            ${escapeHtml(title)}
          </h3>

          <p>
            ${pokemon.length}
            shiny${pokemon.length > 1 ? "s" : ""}
          </p>
        </div>

      </div>

      <div class="timeline-pokemon-grid">
        ${pokemon.length
        ? renderGridCards(pokemon, { all: false })
        : `<p class="empty-state">
                 Aucun shiny pour cette période.
               </p>`
      }
      </div>

    </div>
  `;

    /* Retour */

    el.grid
      .querySelector("#timeline-back")
      ?.addEventListener("click", () => {
        document.querySelector(".progress-panel").style.display = "";
        renderStatsPageOptimized();
      });

    /* Cartes Pokémon */

    el.grid
      .querySelectorAll(".pokemon-card")
      .forEach((card) => {
        card.addEventListener("click", () => {
          openEntry(card.dataset.id);
        });
      });
  }

  function chooseRandomPokemon(pokemon) {
    if (!pokemon.length) return null;
    return pokemon[Math.floor(Math.random() * pokemon.length)];
  }

  async function openEntry(id) {
    const pokemon = state.pokemon.find((item) => item.id === id);
    if (!pokemon) return;
    const entry = state.entries[id] || {};
    state.current = pokemon;

    // Reset explicite pour éviter tout résidu d'une ouverture précédente
    el.caught.checked = false;
    el.game.value = "";
    el.method.value = "";
    el.encounters.value = "";
    el.ball.value = "";
    el.gender.value = "";
    el.date.value = "";
    el.date.removeAttribute("value");
    el.origin.disabled = true;

    el.dialogNumber.textContent = `#${String(pokemon.dex).padStart(3, "0")}`;
    el.dialogName.textContent = pokemon.name;
    el.dialogImage.src = pokemon.image;
    el.dialogImage.alt = pokemon.name;

    // Remplissage avec les vraies valeurs
    el.caught.checked = Boolean(entry.caught);
    el.game.value = entry.game || "";
    el.method.value = entry.method || "";
    el.encounters.value = entry.encounters ?? "";
    el.ball.value = entry.ball || "";
    el.gender.value = entry.gender || "";
    el.date.value = entry.date || "";

    const chain = await fetchEvolutionChain(pokemon);
    buildOriginSelect(chain, pokemon.name, entry.origin || "");

    const canEdit = canEditCurrentPlayer();
    el.entryMode.textContent = canEdit
    el.form.querySelectorAll("input, select").forEach((input) => {
      input.disabled = !canEdit;
      const output = el.form.querySelector(`[data-readonly-for="${input.id}"]`);
      output.textContent = getReadOnlyValue(input);
      output.hidden = canEdit;
    });
    el.form.classList.toggle("read-only", !canEdit);
    el.saveEntry.hidden = !canEdit;
    el.deleteEntry.hidden = !canEdit;
    el.dialog.showModal();
  }

  function getReadOnlyValue(control) {
    if (control.type === "checkbox") return control.checked ? "Shiny obtenu" : "Pas encore obtenu";
    if (control instanceof HTMLSelectElement) {
      return control.selectedOptions[0]?.textContent.trim() || "Non renseigné";
    }
    if (control.type === "date" && control.value) {
      const [year, month, day] = control.value.split("-");
      return `${day}/${month}/${year}`;
    }
    return control.value.trim() || "Non renseigné";
  }

  // Cache pour éviter des requêtes répétées
  const evoCache = new Map();

  async function fetchEvolutionChain(pokemon) {
    if (pokemon.isForm || !pokemon.dex) return [];
    const cacheKey = pokemon.dex;
    if (evoCache.has(cacheKey)) return evoCache.get(cacheKey);
    try {
      const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemon.dex}/`);
      if (!speciesRes.ok) throw new Error();
      const species = await speciesRes.json();
      const chainRes = await fetch(species.evolution_chain.url);
      if (!chainRes.ok) throw new Error();
      const chainData = await chainRes.json();

      // Collecter tous les slugs de la chaîne
      const slugs = [];
      extractSlugs(chainData.chain, slugs);

      // Récupérer les noms FR pour chaque slug en parallèle
      const names = await Promise.all(slugs.map(async (slug) => {
        try {
          const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${slug}/`);
          if (!res.ok) return slug;
          const data = await res.json();
          return data.names?.find(n => n.language.name === "fr")?.name || slug;
        } catch {
          return slug;
        }
      }));

      evoCache.set(cacheKey, names);
      return names;
    } catch {
      return [];
    }
  }

  function extractSlugs(node, result = []) {
    result.push(node.species.name);
    for (const next of node.evolves_to || []) extractSlugs(next, result);
    return result;
  }

  function normaliseForCompare(str) {
    return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function buildOriginSelect(chain, currentName, savedValue) {
    const currentNorm = normaliseForCompare(currentName);
    const currentIndex = chain.findIndex(n => normaliseForCompare(n) === currentNorm);

    if (currentIndex <= 0) {
      el.origin.innerHTML = `
        <option value="">Non renseignee</option>
        <option value="direct">Obtenu directement (${escapeHtml(currentName)})</option>
      `;
    } else {
      const prevOptions = chain.slice(0, currentIndex).map(name =>
        `<option value="evolved:${escapeHtml(name)}">Evolue depuis ${escapeHtml(name)}</option>`
      ).join("");
      el.origin.innerHTML = `
        <option value="">Non renseignee</option>
        <option value="direct">Obtenu directement (${escapeHtml(currentName)})</option>
        ${prevOptions}
      `;
    }

    el.origin.value = savedValue;
    el.origin.disabled = false;
  }

  async function saveCurrentEntry(event) {
    if (event.submitter?.value === "cancel") return;
    event.preventDefault();
    if (!state.current || !canEditCurrentPlayer()) {
      setConnectionStatus("Connecte-toi avec le compte du joueur pour modifier ce dex.", true);
      return;
    }

    const id = state.current.id;
    const entry = {
      caught: el.caught.checked,
      game: el.game.value.trim(),
      method: el.method.value.trim(),
      encounters: el.encounters.value === "" ? "" : Number(el.encounters.value),
      ball: el.ball.value,
      gender: el.gender.value,
      date: el.date.value,
      origin: el.origin.value
    };
    const shouldDelete = !entry.caught && !hasDetails(entry);
    try {
      if (shouldDelete) {
        await deleteRemoteEntry(id);
        delete state.entries[id];
      } else {
        await saveRemoteEntries([toDatabaseRow(id, entry)]);
        state.entries[id] = entry;
      }
      el.dialog.close();
      setConnectionStatus("Capture enregistrée.");
      render();
    } catch (error) {
      setConnectionStatus(`Enregistrement impossible : ${error.message}`, true);
    }
  }

  async function deleteCurrentEntry() {
    if (!state.current) return;
    if (!canEditCurrentPlayer()) {
      setConnectionStatus("Connecte-toi avec le compte du joueur pour supprimer cette capture.", true);
      return;
    }
    try {
      await deleteRemoteEntry(state.current.id);
      delete state.entries[state.current.id];
      el.dialog.close();
      setConnectionStatus("Capture retirée.");
      render();
    } catch (error) {
      setConnectionStatus(`Suppression impossible : ${error.message}`, true);
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state.entries, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "shiny-living-dex.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!imported || typeof imported !== "object" || Array.isArray(imported)) {
          throw new Error("Le fichier doit contenir un objet JSON d'entrées.");
        }
        if (!canEditCurrentPlayer()) {
          throw new Error("Connecte-toi au compte du joueur dont tu veux remplacer le Living Dex.");
        }
        const knownIds = new Set(state.pokemon.map((pokemon) => pokemon.id));
        const rows = Object.entries(imported).map(([id, entry]) => {
          if (!knownIds.has(id) || !entry || typeof entry !== "object" || Array.isArray(entry)) {
            throw new Error(`Entree invalide ou Pokemon inconnu : ${id}`);
          }
          return toDatabaseRow(id, entry);
        }).filter((entry) => entry.caught || hasDetails(entry));
        if (!confirm(`Remplacer les captures en base par ${rows.length} entrée(s) du fichier ?`)) return;
        const { error } = await state.client.rpc("replace_shiny_entries", { p_entries: rows });
        if (error) throw error;
        state.entries = Object.fromEntries(rows.map((row) => [row.pokemon_id, fromDatabaseRow(row)]));
        setConnectionStatus(`${rows.length} entrée(s) importée(s) dans Supabase.`);
        render();
      } catch (error) {
        setConnectionStatus(`Import impossible : ${error.message}`, true);
      } finally {
        event.target.value = "";
      }
    };
    reader.onerror = () => {
      setConnectionStatus(`Lecture du fichier impossible : ${reader.error?.message || "erreur inconnue"}.`, true);
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  function loadLocalEntries() {
    try {
      const entries = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return entries && typeof entries === "object" && !Array.isArray(entries) ? entries : {};
    } catch (error) {
      return {};
    }
  }

  async function offerLocalMigration() {
    if (!canEditCurrentPlayer() || state.profiles.length > 1) return;
    const userId = state.session.user.id;
    if (state.localMigrationUserId === userId) return;
    state.localMigrationUserId = userId;
    if (Object.keys(state.entries).length) return;
    try {
      const localEntries = loadLocalEntries();
      const knownIds = new Set(state.pokemon.map((pokemon) => pokemon.id));
      const rows = Object.entries(localEntries)
        .filter(([id, entry]) => knownIds.has(id) && entry && typeof entry === "object" && (entry.caught || hasDetails(entry)))
        .map(([id, entry]) => toDatabaseRow(id, entry));
      if (!rows.length || !confirm(`Une ancienne sauvegarde locale contient ${rows.length} entrée(s). Les importer dans Supabase ?`)) return;
      await saveRemoteEntries(rows);
      state.entries = Object.fromEntries(rows.map((row) => [row.pokemon_id, fromDatabaseRow(row)]));
      setConnectionStatus(`${rows.length} ancienne(s) capture(s) importée(s) dans Supabase.`);
      render();
    } catch (error) {
      setConnectionStatus(`Migration locale impossible : ${error.message}`, true);
    }
  }

  async function saveRemoteEntries(rows) {
    const batchSize = 250;
    for (let start = 0; start < rows.length; start += batchSize) {
      const { error } = await state.client.from("shiny_entries")
        .upsert(rows.slice(start, start + batchSize), { onConflict: "player_id,pokemon_id" });
      if (error) throw error;
    }
  }

  async function deleteRemoteEntry(id) {
    const { error } = await state.client.from("shiny_entries")
      .delete()
      .eq("player_id", state.viewingPlayerId)
      .eq("pokemon_id", id);
    if (error) throw error;
  }

  function toDatabaseRow(id, entry) {
    const encounters = entry.encounters === "" || entry.encounters === null || entry.encounters === undefined
      ? null
      : Number(entry.encounters);
    if (encounters !== null && (!Number.isInteger(encounters) || encounters < 0)) {
      throw new Error(`Nombre de rencontres invalide pour ${id}.`);
    }
    return {
      player_id: state.viewingPlayerId,
      pokemon_id: id,
      caught: Boolean(entry.caught),
      game: entry.game || null,
      method: entry.method || null,
      encounters,
      ball: entry.ball || null,
      gender: entry.gender || null,
      date: entry.date || null,
      origin: entry.origin || null
    };
  }

  function fromDatabaseRow(row) {
    return {
      caught: row.caught,
      game: row.game || "",
      method: row.method || "",
      encounters: row.encounters ?? "",
      ball: row.ball || "",
      gender: row.gender || "",
      date: row.date || "",
      origin: row.origin || ""
    };
  }

  function hasDetails(entry) {
    return Boolean(entry.game || entry.method || (entry.encounters !== "" && entry.encounters !== null && entry.encounters !== undefined)
      || entry.ball || entry.gender || entry.date || entry.origin);
  }

  function fillSelect(select, values, emptyLabel) {
    select.innerHTML = `
    <option value="">${escapeHtml(emptyLabel)}</option>
    ${values.map(value => `
      <option value="${escapeHtml(value)}">
        ${escapeHtml(value)}
      </option>
    `).join("")}
  `;
  }

  function normaliseSlug(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\u2640/g, "-f")
      .replace(/\u2642/g, "-m")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function guessGeneration(index) {
    if (index <= 151) return 1;
    if (index <= 251) return 2;
    if (index <= 386) return 3;
    if (index <= 493) return 4;
    if (index <= 649) return 5;
    if (index <= 721) return 6;
    if (index <= 809) return 7;
    if (index <= 905) return 8;
    return 9;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  async function animateHuntRoll(missing) {

    const huntCard = document.querySelector(".hunt-card");
    const rerollButton = document.querySelector("#reroll-hunt");

    if (!huntCard || !rerollButton) return;

    rerollButton.disabled = true;
    rerollButton.textContent = "🎲 Tirage...";

    const finalPokemon = chooseRandomPokemon(missing);

    huntCard.classList.add("rolling");

    // durée des changements
    let delay = 45;

    // nombre de pokémon affichés
    for (let i = 0; i < 18; i++) {

      const randomPokemon = missing[Math.floor(Math.random() * missing.length)];

      updateHuntCard(randomPokemon);

      await new Promise(resolve => setTimeout(resolve, delay));

      // ralentissement progressif
      delay += 10;
    }

    // affichage du vrai résultat
    updateHuntCard(finalPokemon);

    huntCard.classList.remove("rolling");
    huntCard.classList.add("revealed");

    setTimeout(() => {
      huntCard.classList.remove("revealed");
    }, 800);

    rerollButton.disabled = false;
    rerollButton.textContent = "Relancer";

    state.huntPickId = finalPokemon.id;
  }

  function updateHuntCard(pokemon) {

    const card = document.querySelector(".hunt-card .pokemon-card");

    if (!card) return;

    const img = card.querySelector("img");
    const name = card.querySelector(".pokemon-name");
    const dex = card.querySelector(".dex-number");

    img.src = pokemon.image;
    img.alt = pokemon.name;

    name.textContent = pokemon.name;

    dex.textContent = "#" + String(pokemon.dex).padStart(3, "0");

    card.dataset.id = pokemon.id;
  }
})();
