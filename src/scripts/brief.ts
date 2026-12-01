type FieldName = "name" | "email" | "phone" | "project" | "stage";

type FieldError = {
  field: FieldName;
  message: string;
  focus: HTMLElement | null;
  summaryTarget: string;
};

const stageLabels: Record<string, string> = {
  idea: "Idea",
  progress: "In progress",
  live: "Live and growing",
  rescue: "Need a rescue",
};

function makeReference() {
  const year = String(new Date().getFullYear()).slice(-2);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  try {
    const values = new Uint8Array(4);
    crypto.getRandomValues(values);
    code = Array.from(values, (value) => alphabet[value % alphabet.length]).join("");
  } catch {
    code = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
  }
  return `SRT-${year}-${code}`;
}

export function initBrief() {
  const form = document.querySelector<HTMLFormElement>("[data-brief-form]");
  if (!form) return;

  const workOrder = document.querySelector<HTMLElement>("[data-brief-workorder]");
  const nameInput = form.querySelector<HTMLInputElement>("#brief-name");
  const emailInput = form.querySelector<HTMLInputElement>("#brief-email");
  const phoneInput = form.querySelector<HTMLInputElement>("#brief-phone");
  const projectInput = form.querySelector<HTMLTextAreaElement>("#brief-project");
  const timelineInput = form.querySelector<HTMLSelectElement>("#brief-timeline");
  const stageInputs = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="stage"]'));
  const stageGroup = form.querySelector<HTMLFieldSetElement>("#brief-stage-group");
  const summary = form.querySelector<HTMLElement>("[data-error-summary]");
  const summaryList = form.querySelector<HTMLElement>("[data-error-list]");
  const stamp = document.querySelector<HTMLElement>("[data-brief-stamp]");
  const actions = document.querySelector<HTMLElement>("[data-brief-actions]");
  const emailAction = document.querySelector<HTMLAnchorElement>("[data-brief-email]");
  const whatsappAction = document.querySelector<HTMLAnchorElement>("[data-brief-whatsapp]");
  const copyButton = document.querySelector<HTMLButtonElement>("[data-brief-copy]");
  const downloadButton = document.querySelector<HTMLButtonElement>("[data-brief-download]");
  const resetButton = document.querySelector<HTMLButtonElement>("[data-brief-reset]");
  const feedback = document.querySelector<HTMLElement>("[data-brief-feedback]");
  const status = document.querySelector<HTMLElement>("[data-brief-status]");
  const refEl = document.querySelector<HTMLElement>("[data-brief-ref]");
  const dateEl = document.querySelector<HTMLElement>("[data-brief-date]");

  if (!nameInput || !emailInput || !phoneInput || !projectInput || !timelineInput) return;

  let reference = makeReference();
  let prepared = false;

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  if (refEl) refEl.textContent = reference;
  if (dateEl) dateEl.textContent = formattedDate;

  const getStage = () => stageInputs.find((input) => input.checked)?.value ?? "";
  const getStageLabel = () => {
    const stage = getStage();
    return stage ? stageLabels[stage] ?? stage : "";
  };
  const getTimeline = () => {
    const option = timelineInput.options[timelineInput.selectedIndex];
    return timelineInput.value ? option?.text ?? "" : "";
  };

  const setPreview = (key: string, value: string, placeholder = "—") => {
    const el = workOrder?.querySelector<HTMLElement>(`[data-preview="${key}"]`);
    if (!el) return;
    const hasValue = value.trim().length > 0;
    el.textContent = hasValue ? value : placeholder;
    el.classList.toggle("is-placeholder", !hasValue);
  };

  const renderPreview = () => {
    setPreview("name", nameInput.value.trim());
    setPreview("email", emailInput.value.trim());
    setPreview("phone", phoneInput.value.trim());
    setPreview("project", projectInput.value.trim());
    setPreview("stage", getStageLabel());
    setPreview("timeline", getTimeline(), "Not set");
  };

  const clearFieldError = (field: FieldName) => {
    const error = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (error) {
      error.textContent = "";
      error.classList.remove("is-visible");
    }
    if (field === "stage") {
      stageGroup?.removeAttribute("aria-invalid");
    } else {
      const input = form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${field}"]`);
      input?.removeAttribute("aria-invalid");
    }
  };

  const clearErrors = () => {
    (["name", "email", "phone", "project", "stage"] as FieldName[]).forEach(clearFieldError);
    if (summary) summary.classList.remove("is-visible");
    if (summaryList) summaryList.innerHTML = "";
  };

  const showErrors = (errors: FieldError[]) => {
    clearErrors();
    if (!summary || !summaryList) return;

    errors.forEach((error) => {
      const message = form.querySelector<HTMLElement>(`[data-error-for="${error.field}"]`);
      if (message) {
        message.textContent = error.message;
        message.classList.add("is-visible");
      }
      if (error.field === "stage") {
        stageGroup?.setAttribute("aria-invalid", "true");
      } else {
        const input = form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${error.field}"]`);
        input?.setAttribute("aria-invalid", "true");
      }
      const link = document.createElement("a");
      link.href = error.summaryTarget;
      link.textContent = error.message;
      const item = document.createElement("li");
      item.appendChild(link);
      summaryList.appendChild(item);
    });

    summary.classList.add("is-visible");
    summary.focus();
  };

  const validate = () => {
    const errors: FieldError[] = [];
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const project = projectInput.value.trim();

    if (name.length < 2) {
      errors.push({
        field: "name",
        message: "Please add your name.",
        focus: nameInput,
        summaryTarget: "#brief-name",
      });
    }

    if (!email || !emailInput.checkValidity()) {
      errors.push({
        field: "email",
        message: "Please add a valid email address.",
        focus: emailInput,
        summaryTarget: "#brief-email",
      });
    }

    if (phone && (!/^[+()\d\s-]{7,20}$/.test(phone) || phone.replace(/\D/g, "").length < 7)) {
      errors.push({
        field: "phone",
        message: "That phone number does not look right.",
        focus: phoneInput,
        summaryTarget: "#brief-phone",
      });
    }

    if (project.length < 10) {
      errors.push({
        field: "project",
        message: "A sentence about what you're building helps — at least 10 characters.",
        focus: projectInput,
        summaryTarget: "#brief-project",
      });
    }

    if (!getStage()) {
      errors.push({
        field: "stage",
        message: "Pick the stage that fits best.",
        focus: stageInputs[0] ?? null,
        summaryTarget: "#brief-stage-idea",
      });
    }

    return { errors, valid: errors.length === 0 };
  };

  const buildBrief = () => {
    const stage = getStageLabel();
    const timeline = getTimeline();
    const lines = [
      "SARTHI TECHNOLOGY - SANKALP PATRA",
      `Ref: ${reference}`,
      `Date: ${formattedDate}`,
      "",
      `Name: ${nameInput.value.trim()}`,
      `Email: ${emailInput.value.trim()}`,
      phoneInput.value.trim() ? `Phone: ${phoneInput.value.trim()}` : null,
      "",
      "What we're building:",
      projectInput.value.trim(),
      "",
      `Stage: ${stage}`,
      timeline ? `Timeline: ${timeline}` : null,
      "",
      `Sent from ${window.location.origin}${import.meta.env.BASE_URL}contact`,
      "Nothing is sent automatically. This sankalp is sent by you.",
    ].filter((line): line is string => line !== null);

    return lines.join("\n");
  };

  const updateActionLinks = () => {
    const text = buildBrief();
    const subject = `Sarthi sankalp - ${reference}`;
    if (emailAction) {
      emailAction.href = `mailto:info@sarthi.technology?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
    if (whatsappAction) {
      whatsappAction.href = `https://wa.me/917985984080?text=${encodeURIComponent(text)}`;
    }
  };

  const prepare = () => {
    prepared = true;
    updateActionLinks();
    actions?.classList.add("is-visible");
    stamp?.classList.add("is-ready");
    if (stamp) stamp.textContent = "Ready";
    if (status) status.textContent = "Your sankalp is ready. Nothing has been sent yet.";
    if (feedback) feedback.textContent = "Choose how to send it below.";
    renderPreview();
    actions?.querySelector<HTMLAnchorElement>("a")?.focus();
  };

  const resetReady = () => {
    prepared = false;
    actions?.classList.remove("is-visible");
    stamp?.classList.remove("is-ready");
    if (stamp) stamp.textContent = "Draft";
    if (status) status.textContent = "";
    if (feedback) feedback.textContent = "";
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { errors, valid } = validate();
    if (!valid) {
      showErrors(errors);
      return;
    }
    clearErrors();
    prepare();
  });

  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    if (target?.name === "stage") {
      clearFieldError("stage");
    } else if (target?.name && ["name", "email", "phone", "project"].includes(target.name)) {
      clearFieldError(target.name as FieldName);
    }
    renderPreview();
    if (prepared) {
      updateActionLinks();
      if (feedback) feedback.textContent = "Sankalp updated. Send when ready.";
    }
  };

  form.addEventListener("input", onInput);
  form.addEventListener("change", onInput);

  const copyBrief = async () => {
    const text = buildBrief();
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      copied = document.execCommand("copy");
      area.remove();
    }
    if (feedback) feedback.textContent = copied ? "Copied to clipboard." : "Copy failed — select the card text instead.";
    if (copied) {
      const original = copyButton?.textContent;
      if (copyButton) copyButton.textContent = "Copied";
      window.setTimeout(() => {
        if (copyButton && original) copyButton.textContent = original;
      }, 2200);
    }
  };

  copyButton?.addEventListener("click", copyBrief);

  downloadButton?.addEventListener("click", () => {
    const text = buildBrief();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sarthi-sankalp-${reference}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (feedback) feedback.textContent = "Sankalp downloaded.";
  });

  resetButton?.addEventListener("click", () => {
    form.reset();
    clearErrors();
    resetReady();
    reference = makeReference();
    if (refEl) refEl.textContent = reference;
    renderPreview();
    if (status) status.textContent = "";
    if (feedback) feedback.textContent = "";
    nameInput.focus();
  });

  renderPreview();
}
