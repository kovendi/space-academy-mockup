// Leader view: the applicants waiting for an answer. Each one shows points and
// strengths, and what new strength they would add, so accepting is an informed choice.
// Attaches window.crewApplicants.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;

  function renderApplicant(person, crew, onDecide) {
    const row = el("div", "crew-applicant");
    const top = el("div", "crew-applicant-top");
    top.appendChild(parts.avatar(person.avatar, "md"));
    const text = el("div", "crew-person-text");
    text.appendChild(el("span", "crew-person-nick", person.nickname));
    text.appendChild(
      el("span", "crew-hint", parts.fill(t("crew.points_line"), { season: parts.number(person.seasonPoints) }) + " · " + parts.fill(t("crew.applicant_total"), { total: parts.number(person.totalPoints) })),
    );
    top.appendChild(text);
    row.appendChild(top);
    row.appendChild(parts.strengthChips(person.strengths, 3));
    if (person.fit.length) {
      const fit = el("p", "crew-applicant-fit");
      fit.appendChild(window.iconModule.renderIcon("sparkles"));
      fit.appendChild(document.createTextNode(parts.fill(t("crew.applicant_fit"), { topic: person.fit[0].name, score: person.fit[0].score })));
      row.appendChild(fit);
    }
    const full = crew.seatsFree <= 0;
    const buttons = el("div", "crew-applicant-actions");
    const accept = window.buttonModule.renderButton({
      label: t("crew.accept"),
      iconNode: window.iconModule.renderIcon("check"),
      disabled: full,
      onClick: () => {
        window.rewardBurst.play({ origin: accept, label: t("crew.reward_badge") });
        onDecide(row, person, "accept");
      },
    });
    const reject = window.buttonModule.renderButton({ label: t("crew.reject"), variant: "outline", onClick: () => onDecide(row, person, "reject") });
    buttons.append(accept, reject);
    row.appendChild(buttons);
    if (full) row.appendChild(el("p", "crew-hint", t("crew.crew_full")));
    return row;
  }

  function renderApplicants({ crew, applicants, onChanged }) {
    const section = el("section", "crew-section crew-section--alert");
    const badge = applicants.length ? el("span", "crew-badge", String(applicants.length)) : null;
    section.appendChild(parts.sectionHead(t("crew.applicants_title"), badge));

    function decide(row, person, choice) {
      window.motion.playOut(row, "crew-out", () => {
        if (choice === "accept") {
          window.storage.acceptApplicant(person.id);
          window.toastModule.showToast({ message: parts.fill(t("crew.accepted_toast"), { name: person.nickname }), icon: "check" });
        } else {
          window.storage.rejectApplicant(person.id);
          window.toastModule.showToast({ message: t("crew.rejected_toast"), icon: "close" });
        }
        onChanged(choice === "accept" ? person.id : null);
      });
    }

    if (!applicants.length) {
      section.appendChild(el("p", "crew-hint", t("crew.applicants_empty") + " " + t("crew.applicants_empty_hint")));
      section.appendChild(
        window.textButtonModule.renderTextButton({
          label: t("crew.demo_applicant"),
          icon: "refresh",
          onClick: () => {
            if (window.storage.revealApplicant()) onChanged(null);
            else window.toastModule.showToast({ message: t("crew.demo_none"), icon: "info" });
          },
        }),
      );
      return section;
    }
    applicants.forEach((person) => section.appendChild(renderApplicant(person, crew, decide)));
    return section;
  }

  window.crewApplicants = { renderApplicants };
})();
