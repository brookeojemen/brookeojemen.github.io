function formatProjectDate(value) {
  if (!value) return "Undated";
  const [year, month = "1"] = value.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

(() => {
  const escapeHTML = value => String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");

  function renderProjects() {
    const sections = [...document.querySelectorAll("[data-project-section]")];
    if (!sections.length || !Array.isArray(window.PROJECTS)) return;
    const buttons = [...document.querySelectorAll("[data-project-category]")];
    const count = document.querySelector("[data-project-count]");
    const empty = document.querySelector("[data-project-empty]");

    // Projects without an image, case study, or GitHub link skip that part of the card.
    const cardImage = project => {
      if (!project.image) return `<div class="project-card__visual"><span>${escapeHTML(project.status)}</span></div>`;
      return `<a class="project-image-link" href="${escapeHTML(project.caseStudy)}" aria-label="Read ${escapeHTML(project.title)} case study">
            <img class="project-card__image" src="${escapeHTML(project.image)}" alt="${escapeHTML(project.imageAlt)}" loading="lazy">
          </a>`;
    };

    const cardLinks = project => {
      const caseStudy = project.caseStudy ? `<a class="button" href="${escapeHTML(project.caseStudy)}">View case study</a>` : "";
      const github = project.github ? `<a class="text-link" href="${escapeHTML(project.github)}" target="_blank" rel="noopener">GitHub ↗</a>` : "";
      return caseStudy || github ? `<div class="project-card__foot">${caseStudy}${github}</div>` : "";
    };

    const projectCard = project => `
        <article class="project-card project-card--case-study">
          ${cardImage(project)}
          <div class="project-card__body">
            <div class="project-card__top">
              <div><p class="project-meta">${escapeHTML(formatProjectDate(project.date))} · ${escapeHTML(project.category)}</p><h3>${escapeHTML(project.title)}</h3></div>
              <span class="status ${project.status === "Completed" ? "status--done" : "status--wip"}">${escapeHTML(project.status)}</span>
            </div>
            <p class="project-description">${escapeHTML(project.description)}</p>
            <div class="tag-row">${project.tags.map(tag => `<span class="tag">${escapeHTML(tag)}</span>`).join("")}</div>
            ${cardLinks(project)}
          </div>
        </article>`;

    const draw = category => {
      const projects = window.PROJECTS.filter(project => category === "all" || project.section === category);
      sections.forEach(section => {
        const matches = projects.filter(project => project.section === section.dataset.projectSection);
        section.querySelector("[data-project-grid]").innerHTML = matches.map(projectCard).join("");
        section.hidden = matches.length === 0;
      });
      if (count) count.textContent = `${projects.length} project${projects.length === 1 ? "" : "s"}`;
      if (empty) empty.hidden = projects.length !== 0;
    };

    buttons.forEach(button => button.addEventListener("click", () => {
      buttons.forEach(item => item.classList.remove("is-active"));
      button.classList.add("is-active");
      draw(button.dataset.projectCategory);
    }));

    // Only show filters for sections that have projects, and only when there is more than one.
    const used = new Set(window.PROJECTS.map(project => project.section));
    buttons.forEach(button => {
      const category = button.dataset.projectCategory;
      button.hidden = category !== "all" && !used.has(category);
    });
    const controls = document.querySelector(".project-controls");
    if (controls) controls.hidden = used.size < 2;
    draw("all");
  }

  renderProjects();
})();
