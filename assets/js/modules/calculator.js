/**
 * Calculator Module — Solutech MSP Plans
 * Selects the exact official plan based on number of endpoints and coverage tier.
 */
export function initCalculator() {
  const endpointsInput = document.getElementById("input-endpoints");
  const valEndpoints = document.getElementById("val-endpoints");
  const priceDisplay = document.getElementById("calc-total-price");
  const planNameDisplay = document.getElementById("calc-plan-name");
  const benefitsList = document.getElementById("calc-benefits-list");
  const slaCards = document.querySelectorAll(".sla-card");
  const levelGroup = document.getElementById("calc-level-group");

  if (!endpointsInput || !priceDisplay || !planNameDisplay) return;

  let currentTier = "essential";

  const PLANS = {
    s_essential: {
      name: "Esencial",
      price: 99,
      benefits: [
        "Soporte remoto, primera respuesta en 48 h laborables",
        "Actualizaciones y mantenimiento preventivo",
        "Protección de equipos gestionada",
        "Copias de seguridad con comprobaciones",
        "2 revisiones al año en tu oficina"
      ]
    },
    s_pro: {
      name: "Profesional",
      price: 149,
      benefits: [
        "Primera respuesta en 24 h laborables",
        "Avisos antes de que el problema vaya a más",
        "Seguridad y copias ampliadas",
        "Red y WiFi de la oficina gestionadas",
        "4 revisiones al año en tu oficina"
      ]
    },
    m_basic: {
      name: "Empresa",
      price: 199,
      benefits: [
        "Primera respuesta en 24 h laborables",
        "Seguridad y copias gestionadas",
        "Todo documentado e inventariado",
        "Reunión tecnológica y automatizaciones sencillas",
        "6 revisiones al año en tu oficina"
      ]
    },
    m_pro: {
      name: "Empresa Plus",
      price: 299,
      benefits: [
        "Primera respuesta prioritaria en 8 h laborables",
        "Seguridad y copias de nivel avanzado",
        "Informe mensual y ejecutivo trimestral",
        "Plan de mejora con seguimiento",
        "Revisión mensual en tu oficina"
      ]
    }
  };

  function updateCalculator() {
    const endpoints = parseInt(endpointsInput.value, 10) || 1;
    valEndpoints.textContent = String(endpoints);

    let selectedPlan;
    const isGamaS = endpoints <= 5;

    // Show/hide the level selector — only relevant for Gama S
    if (levelGroup) {
      levelGroup.style.display = isGamaS ? "" : "none";
    }

    if (endpoints <= 5) {
      selectedPlan = currentTier === "pro" ? PLANS.s_pro : PLANS.s_essential;
    } else if (endpoints <= 10) {
      selectedPlan = PLANS.m_basic;
    } else {
      selectedPlan = PLANS.m_pro;
    }

    planNameDisplay.textContent = selectedPlan.name;
    priceDisplay.textContent = String(selectedPlan.price);

    if (benefitsList) {
      benefitsList.innerHTML = selectedPlan.benefits
        .map(b => `<li>✓ ${b}</li>`)
        .join("");
    }
  }

  endpointsInput.addEventListener("input", updateCalculator);

  slaCards.forEach(card => {
    card.addEventListener("click", () => {
      slaCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      currentTier = card.dataset.tier || "essential";
      const radio = card.querySelector("input[type='radio']");
      if (radio) radio.checked = true;
      updateCalculator();
    });
  });

  // Initial render
  updateCalculator();
}
