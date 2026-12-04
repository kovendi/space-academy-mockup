// Crew page controller: picks the view by the player's crew status
// (none -> browse, pending -> waiting, member / leader -> crew home).
window.i18n.initI18n();
const t = window.i18n.t;
const parts = window.crewParts;
const content = document.getElementById("crew-content");
const CREATE_URL = "../crew-create/crew-create.html";

document.getElementById("crew-top-appbar").appendChild(window.topAppbarModule.renderTopAppbar({ title: t("crew.title"), chip: true }));
document.getElementById("crew-nav").appendChild(window.bottomNavModule.renderMainNav("crew"));

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "crew-feed";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("crew-skeleton-hero"),
    window.skeletonModule.renderSkeleton("crew-skeleton-row"),
    window.skeletonModule.renderSkeleton("crew-skeleton-row"),
    window.skeletonModule.renderSkeleton("crew-skeleton-row"),
  );
  return box;
}

function show(node, highlightId) {
  content.setAttribute("aria-busy", "false");
  content.replaceChildren(node);
  window.motion.fadeIn(node);
  const fresh = highlightId && node.querySelector(`[data-person="${highlightId}"]`);
  if (fresh) {
    window.motion.replay(fresh, "crew-pop");
    fresh.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function confirmThen({ title, message, confirmLabel, toast, icon, run }) {
  window.confirmDialogModule.showConfirmDialog({
    title,
    message,
    confirmLabel,
    onConfirm: () => {
      run();
      window.toastModule.showToast({ message: toast, icon });
      load();
    },
  });
}

function manageMember(person) {
  const sheet = window.bottomSheetModule.showBottomSheet({
    title: person.nickname,
    content: window.menuListModule.renderMenuList([
      {
        title: t("crew.member_actions"),
        items: [
          {
            icon: "star",
            title: t("crew.make_leader"),
            onSelect: () => {
              sheet.close();
              confirmThen({
                title: t("crew.make_leader_title"),
                message: parts.fill(t("crew.make_leader_message"), { name: person.nickname }),
                confirmLabel: t("crew.make_leader"),
                toast: parts.fill(t("crew.transferred"), { name: person.nickname }),
                icon: "star",
                run: () => window.storage.makeLeader(person.id),
              });
            },
          },
          {
            icon: "trash",
            title: t("crew.remove"),
            tone: "danger",
            onSelect: () => {
              sheet.close();
              confirmThen({
                title: parts.fill(t("crew.remove_title"), { name: person.nickname }),
                message: t("crew.remove_message"),
                confirmLabel: t("crew.remove"),
                toast: parts.fill(t("crew.removed"), { name: person.nickname }),
                icon: "close",
                run: () => window.storage.removeMember(person.id),
              });
            },
          },
        ],
      },
    ]),
  });
}

const homeActions = {
  reload: (highlightId) => load(highlightId, { silent: true }),
  member: manageMember,
  edit: () => window.pageTransition.go(CREATE_URL + "?edit=1"),
  disband: () =>
    confirmThen({
      title: t("crew.disband_title"),
      message: t("crew.disband_message"),
      confirmLabel: t("crew.disband_confirm"),
      toast: t("crew.disbanded"),
      icon: "trash",
      run: () => window.storage.leaveCrew(),
    }),
  leave: () =>
    confirmThen({
      title: t("crew.leave_title"),
      message: t("crew.leave_message"),
      confirmLabel: t("crew.leave_confirm"),
      toast: t("crew.left"),
      icon: "logout",
      run: () => window.storage.leaveCrew(),
    }),
};

const pendingActions = {
  withdraw: () =>
    confirmThen({
      title: t("crew.withdraw_title"),
      message: t("crew.withdraw_message"),
      confirmLabel: t("crew.withdraw"),
      toast: t("crew.withdrawn"),
      icon: "close",
      run: () => window.storage.withdrawApplication(),
    }),
  demoAccept: () => {
    window.storage.acceptMyApplication();
    load();
  },
};

function renderView(data) {
  const status = data.state.status;
  if (status === "pending") return window.crewPending.renderPending({ crew: data.crew, actions: pendingActions });
  if (status === "member" || status === "leader") {
    return window.crewHome.renderHome({ crew: data.crew, state: data.state, applicants: data.applicants, actions: homeActions });
  }
  return window.crewBrowse.renderBrowse({
    crews: data.crews,
    onOpen: (crew) => window.crewDetail.showCrewSheet(crew, { onApplied: load }),
    onCreate: () => window.pageTransition.go(CREATE_URL),
  });
}

function renderError() {
  return window.stateViewModule.renderStateView({
    variant: "error",
    title: t("state.error_title"),
    message: t("state.error_message"),
    actionLabel: t("state.retry"),
    onAction: () => load(),
  });
}

function readCrewData() {
  return {
    state: window.storage.getCrewState(),
    crews: window.mockNetwork.isEmptyMock() ? [] : window.storage.getCrews(),
    crew: window.storage.getMyCrew(),
    applicants: window.storage.getApplicants(),
  };
}

// silent: the user already sees the screen and just changed local data, so
// refresh in place (no skeleton flash over the reward animation).
function load(highlightId, { silent = false } = {}) {
  if (silent) {
    show(renderView(readCrewData()), typeof highlightId === "string" ? highlightId : null);
    return;
  }
  content.setAttribute("aria-busy", "true");
  content.replaceChildren(renderSkeleton());
  window.mockNetwork
    .request("crew", readCrewData)
    .then((data) => {
      const node = renderView(data);
      window.storage.takeCelebration();
      show(node, typeof highlightId === "string" ? highlightId : null);
    })
    .catch(() => show(renderError()));
}

if (!window.storage.getCurrentUser()) {
  window.location.href = "../login/login.html";
} else {
  // ?crew=none|pending|member|leader jumps straight to a demo state, then cleans the URL.
  const demo = new URLSearchParams(window.location.search).get("crew");
  if (demo) {
    window.storage.setCrewDemo(demo);
    window.history.replaceState(null, "", window.location.pathname);
  }
  load();
}

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}
