/**
 * MotoCraft SLT — centralized catalog and page rendering.
 *
 * Business rules reflected here:
 * - No prices are published. Every item shows "Contact for Price".
 * - No stock, authenticity, or OEM claim is made.
 * - Inquiries use the verified direct WhatsApp number with prefilled text.
 * - The site has no cart, checkout, account, or payment functionality.
 */

(function () {
  "use strict";

  const BRAND = {
    name: "MotoCraft SLT",
    phoneDisplay: "01350-590514",
    phoneHref: "tel:+8801350590514",
    whatsappChat: "https://wa.me/message/E7TKUN2VND7MM1",
    whatsappNumber: "8801350590514",
    facebookHref: "https://www.facebook.com/profile.php?id=61591070776094",
    location: "Sylhet, Bangladesh",
    deliveryInfo: "Free home delivery within Sylhet City only."
  };

  const CONTACT_PRICE = "Contact for Price";
  const CONFIRM_AVAILABILITY = "Confirm Authenticity & Availability";

  const accessories = [
    {
      id: "acc-mobile-holder",
      name: "Motorcycle Mobile Holder",
      category: "Mounts & Holders",
      desc: "Handlebar-mounted phone holder for navigation on daily rides. Ask about fitment for your handlebar."
    },
    {
      id: "acc-mirror-set",
      name: "Handlebar Mirror Set",
      category: "Mirrors",
      desc: "Replacement-style side mirror set. Confirm the mounting type and fitment for your motorcycle."
    },
    {
      id: "acc-led-headlight",
      name: "LED Headlight Bulb",
      category: "Lighting",
      desc: "LED headlight upgrade option. Ask about compatible fitment and wiring for your motorcycle."
    },
    {
      id: "acc-bike-lock",
      name: "Heavy-Duty Bike Lock",
      category: "Security",
      desc: "A durable lock option for securing your motorcycle when parked. Ask which type suits your bike."
    },
    {
      id: "acc-plate-frame",
      name: "Number Plate Frame",
      category: "Number Plate Accessories",
      desc: "Decorative number-plate frame. Available styles can be confirmed directly on WhatsApp."
    },
    {
      id: "acc-bike-cover",
      name: "All-Weather Bike Cover",
      category: "Covers",
      desc: "Protective cover for dust, sun, and light rain exposure. Confirm the right size for your motorcycle."
    },
    {
      id: "acc-tire-gel",
      name: "Tire Sealant Gel",
      category: "Tire Care",
      desc: "Tire-care gel option for puncture-related maintenance. Ask about suitable applications before use."
    },
    {
      id: "acc-polish",
      name: "Bike Polish",
      category: "Cleaning & Care",
      desc: "Surface polish for routine cleaning and shine. Ask about the right product for your bike's finish."
    },
    {
      id: "acc-octane-booster",
      name: "Octane Booster",
      category: "Fuel Additives",
      desc: "Fuel additive option. Confirm suitability for your motorcycle and riding needs before use."
    },
    {
      id: "acc-grips",
      name: "Comfort Handlebar Grips",
      category: "Grips",
      desc: "Anti-slip handlebar grips for everyday comfort. Confirm bar size and fitment for your motorcycle."
    },
    {
      id: "acc-stickers",
      name: "Decorative Sticker Set",
      category: "Styling",
      desc: "Decorative sticker set for personalizing your motorcycle's look. Ask about available designs."
    },
    {
      id: "acc-led-indicators",
      name: "LED Indicator Lights",
      category: "Lighting",
      desc: "LED indicator light option. Confirm compatibility and wiring requirements before purchase."
    }
  ];

  /**
   * Only the Hero and Honda models already established in the project are
   * listed. Parts are "commonly requested" listings; compatibility is never
   * guaranteed by the website and must be confirmed directly.
   */
  const models = [
    {
      id: "hero-xtreme-125r",
      brand: "Hero",
      modelName: "Hero Xtreme 125R",
      parts: [
        { name: "Chain Sprocket Kit", category: "Drivetrain" },
        { name: "Drive Chain", category: "Drivetrain" },
        { name: "Front Disc Brake Pad", category: "Braking" },
        { name: "Rear Brake Shoe", category: "Braking" },
        { name: "Clutch Plate Set", category: "Clutch & Transmission" },
        { name: "Air Filter Element", category: "Filters" },
        { name: "Spark Plug", category: "Engine & Electrical" }
      ]
    },
    {
      id: "hero-splendor-plus",
      brand: "Hero",
      modelName: "Hero Splendor Plus",
      parts: [
        { name: "Chain Sprocket Kit", category: "Drivetrain" },
        { name: "Clutch Cable", category: "Cables & Controls" },
        { name: "Brake Cable", category: "Cables & Controls" },
        { name: "Rear Brake Shoe Set", category: "Braking" },
        { name: "Carburetor Assembly", category: "Fuel System" },
        { name: "Air Filter Element", category: "Filters" },
        { name: "Spark Plug", category: "Engine & Electrical" }
      ]
    },
    {
      id: "honda-sp-125",
      brand: "Honda",
      modelName: "Honda SP 125",
      parts: [
        { name: "Chain Sprocket Full Set", category: "Drivetrain" },
        { name: "Front Disc Brake Pad", category: "Braking" },
        { name: "Brake Shoe Set", category: "Braking" },
        { name: "Clutch Cable", category: "Cables & Controls" },
        { name: "Air Filter Element", category: "Filters" },
        { name: "Spark Plug", category: "Engine & Electrical" }
      ]
    },
    {
      id: "honda-shine-125",
      brand: "Honda",
      modelName: "Honda Shine 125",
      parts: [
        { name: "Drive Chain Kit", category: "Drivetrain" },
        { name: "Brake Shoe Set", category: "Braking" },
        { name: "Clutch Friction Plate Set", category: "Clutch & Transmission" },
        { name: "Clutch Cable", category: "Cables & Controls" },
        { name: "Engine Oil Filter", category: "Filters" },
        { name: "Spark Plug", category: "Engine & Electrical" }
      ]
    }
  ];

  const WHATSAPP_ICON = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.5a8.4 8.4 0 1 1 15.5-4.4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8.4 8.1c.2-.4.5-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.5l-.5.6c-.1.2-.2.3 0 .6.4.7 1.1 1.4 1.9 1.8.3.2.5.1.6 0l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.2.3.4 0 .5-.2 1.2-.6 1.5-.4.4-1 .6-1.6.5-1.3-.2-3-1.1-4.4-2.5-1.4-1.4-2.3-3.1-2.5-4.4-.1-.6.1-1.2.5-1.6Z" fill="currentColor"/>
    </svg>
  `;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function slugify(value) {
    return String(value)
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function whatsappUrl(message) {
    return "https://wa.me/" + BRAND.whatsappNumber + "?text=" + encodeURIComponent(message);
  }

  function accessoryMessage(item) {
    return (
      "Hello MotoCraft SLT,\n\n" +
      "I would like to inquire about:\n\n" +
      "Product: " + item.name + "\n" +
      "Category: " + item.category + "\n\n" +
      "Please let me know the current price and availability.\n\n" +
      "Thank you."
    );
  }

  function partMessage(model, part) {
    return (
      "Hello MotoCraft SLT,\n\n" +
      "I would like to inquire about:\n\n" +
      "Motorcycle brand: " + model.brand + "\n" +
      "Motorcycle model: " + model.modelName + "\n" +
      "Part: " + part.name + "\n\n" +
      "Please let me know the current price, authenticity, and availability. " +
      "I will share my exact model year and variant so compatibility can be confirmed.\n\n" +
      "Thank you."
    );
  }

  function accessoryCard(item) {
    const inquiryUrl = whatsappUrl(accessoryMessage(item));
    const name = escapeHtml(item.name);

    return `
      <article class="product-card">
        <div class="product-media">
          <img src="assets/images/placeholder-accessory.svg" alt="Illustrative placeholder for ${name}" width="200" height="200" loading="lazy" decoding="async">
          <span class="media-label">Illustrative image</span>
        </div>
        <div class="product-body">
          <span class="badge">${escapeHtml(item.category)}</span>
          <h3>${name}</h3>
          <p class="product-desc">${escapeHtml(item.desc)}</p>
          <div class="product-meta">
            <span class="price">${CONTACT_PRICE}</span>
            <span class="availability">${CONFIRM_AVAILABILITY}</span>
          </div>
          <a class="btn btn-whatsapp btn-sm btn-block" href="${escapeHtml(inquiryUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Ask about ${name} on WhatsApp">
            ${WHATSAPP_ICON}
            Ask on WhatsApp
          </a>
        </div>
      </article>
    `;
  }

  function renderAccessoryGrid(container, items) {
    container.innerHTML = items.map(accessoryCard).join("");
  }

  function initFeaturedAccessories() {
    const grid = document.getElementById("featuredAccessoriesGrid");
    if (!grid) {
      return;
    }

    renderAccessoryGrid(grid, accessories.slice(0, 4));
  }

  function initHomeModels() {
    const wrap = document.getElementById("homeModelChips");
    if (!wrap) {
      return;
    }

    wrap.innerHTML = models
      .map(function (model) {
        return `<a class="chip" href="spare-parts.html?model=${encodeURIComponent(model.id)}">${escapeHtml(model.modelName)}</a>`;
      })
      .join("");
  }

  function initShop() {
    const grid = document.getElementById("accessoryGrid");
    if (!grid) {
      return;
    }

    const searchInput = document.getElementById("catalogSearch");
    const categoryFilters = document.getElementById("categoryFilters");
    const catalogCount = document.getElementById("catalogCount");
    const emptyState = document.getElementById("catalogEmpty");
    const clearButton = document.getElementById("clearFilters");
    const categories = ["All"].concat(
      accessories
        .map(function (item) {
          return item.category;
        })
        .filter(function (category, index, list) {
          return list.indexOf(category) === index;
        })
    );

    const state = {
      category: "All",
      query: ""
    };

    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get("category");
    if (requestedCategory) {
      const matchedCategory = categories.find(function (category) {
        return slugify(category) === requestedCategory.toLowerCase();
      });
      if (matchedCategory) {
        state.category = matchedCategory;
      }
    }

    const requestedQuery = params.get("q");
    if (requestedQuery) {
      state.query = requestedQuery.trim().toLowerCase();
      if (searchInput) {
        searchInput.value = requestedQuery;
      }
    }

    if (categoryFilters) {
      categoryFilters.innerHTML = categories
        .map(function (category) {
          const pressed = category === state.category ? "true" : "false";
          return `<button class="chip" type="button" data-category="${escapeHtml(category)}" aria-pressed="${pressed}">${escapeHtml(category)}</button>`;
        })
        .join("");
    }

    function applyFilters() {
      const filtered = accessories.filter(function (item) {
        const matchesCategory = state.category === "All" || item.category === state.category;
        const haystack = (item.name + " " + item.category + " " + item.desc).toLowerCase();
        const matchesQuery = !state.query || haystack.indexOf(state.query) !== -1;
        return matchesCategory && matchesQuery;
      });

      renderAccessoryGrid(grid, filtered);

      if (catalogCount) {
        const total = accessories.length;
        catalogCount.textContent =
          filtered.length === total
            ? "Showing all " + total + " accessories"
            : "Showing " + filtered.length + " of " + total + " accessories";
      }

      if (emptyState) {
        emptyState.hidden = filtered.length !== 0;
      }

      if (clearButton) {
        clearButton.hidden = state.category === "All" && !state.query;
      }

      if (categoryFilters) {
        categoryFilters.querySelectorAll("[data-category]").forEach(function (button) {
          const isActive = button.getAttribute("data-category") === state.category;
          button.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
      }
    }

    if (categoryFilters) {
      categoryFilters.addEventListener("click", function (event) {
        const button = event.target.closest("[data-category]");
        if (!button) {
          return;
        }
        state.category = button.getAttribute("data-category");
        applyFilters();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value.trim().toLowerCase();
        applyFilters();
      });
    }

    if (clearButton) {
      clearButton.addEventListener("click", function () {
        state.category = "All";
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        applyFilters();
      });
    }

    applyFilters();
  }

  function initSpareParts() {
    const brandFilters = document.getElementById("brandFilters");
    const modelList = document.getElementById("modelList");
    const partsPanel = document.getElementById("partsPanel");
    if (!brandFilters || !modelList || !partsPanel) {
      return;
    }

    const brands = ["All"].concat(
      models
        .map(function (model) {
          return model.brand;
        })
        .filter(function (brand, index, list) {
          return list.indexOf(brand) === index;
        })
    );

    const state = {
      brand: "All",
      modelId: models[0].id
    };

    const params = new URLSearchParams(window.location.search);
    const requestedModel = params.get("model");
    const requestedBrand = params.get("brand");

    if (requestedModel) {
      const matchedModel = models.find(function (model) {
        return model.id === requestedModel;
      });
      if (matchedModel) {
        state.modelId = matchedModel.id;
      }
    } else if (requestedBrand) {
      const matchedBrand = brands.find(function (brand) {
        return brand.toLowerCase() === requestedBrand.toLowerCase();
      });
      if (matchedBrand) {
        state.brand = matchedBrand;
        const firstModel = models.find(function (model) {
          return matchedBrand === "All" || model.brand === matchedBrand;
        });
        if (firstModel) {
          state.modelId = firstModel.id;
        }
      }
    }

    brandFilters.innerHTML = brands
      .map(function (brand) {
        return `<button class="chip" type="button" data-brand="${escapeHtml(brand)}" aria-pressed="${brand === state.brand ? "true" : "false"}">${escapeHtml(brand)}</button>`;
      })
      .join("");

    function visibleModels() {
      if (state.brand === "All") {
        return models;
      }
      return models.filter(function (model) {
        return model.brand === state.brand;
      });
    }

    function renderModels() {
      modelList.innerHTML = visibleModels()
        .map(function (model) {
          return `
            <button class="model-card" type="button" data-model-id="${escapeHtml(model.id)}" aria-pressed="${model.id === state.modelId ? "true" : "false"}">
              <span class="model-brand">${escapeHtml(model.brand)}</span>
              <span class="model-name">${escapeHtml(model.modelName)}</span>
              <span class="model-count">${model.parts.length} part listings</span>
            </button>
          `;
        })
        .join("");
    }

    function updatePressedStates() {
      brandFilters.querySelectorAll("[data-brand]").forEach(function (button) {
        button.setAttribute(
          "aria-pressed",
          button.getAttribute("data-brand") === state.brand ? "true" : "false"
        );
      });

      modelList.querySelectorAll("[data-model-id]").forEach(function (button) {
        button.setAttribute(
          "aria-pressed",
          button.getAttribute("data-model-id") === state.modelId ? "true" : "false"
        );
      });
    }

    function renderParts() {
      const model = models.find(function (item) {
        return item.id === state.modelId;
      });
      if (!model) {
        return;
      }

      const groups = new Map();
      model.parts.forEach(function (part) {
        if (!groups.has(part.category)) {
          groups.set(part.category, []);
        }
        groups.get(part.category).push(part);
      });

      const groupMarkup = Array.from(groups.entries())
        .map(function (entry) {
          const category = entry[0];
          const parts = entry[1];
          return `
            <section class="part-group" aria-labelledby="part-group-${escapeHtml(slugify(category))}">
              <h3 id="part-group-${escapeHtml(slugify(category))}">${escapeHtml(category)}</h3>
              <div class="part-grid">
                ${parts
                  .map(function (part) {
                    const inquiryUrl = whatsappUrl(partMessage(model, part));
                    return `
                      <article class="part-card">
                        <h4>${escapeHtml(part.name)}</h4>
                        <p class="part-meta">${escapeHtml(model.modelName)} · ${escapeHtml(part.category)}</p>
                        <div class="product-meta">
                          <span class="price">${CONTACT_PRICE}</span>
                          <span class="availability">${CONFIRM_AVAILABILITY}</span>
                        </div>
                        <a class="btn btn-whatsapp btn-sm btn-block" href="${escapeHtml(inquiryUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Ask about ${escapeHtml(part.name)} for ${escapeHtml(model.modelName)} on WhatsApp">
                          ${WHATSAPP_ICON}
                          Ask on WhatsApp
                        </a>
                      </article>
                    `;
                  })
                  .join("")}
              </div>
            </section>
          `;
        })
        .join("");

      partsPanel.innerHTML = `
        <div class="parts-header">
          <div>
            <span class="badge badge--brand">${escapeHtml(model.brand)}</span>
            <h2>${escapeHtml(model.modelName)}</h2>
            <p class="parts-note">Parts listed for this model. Confirm the exact model year and variant before ordering.</p>
          </div>
          <span class="badge">${model.parts.length} part listings</span>
        </div>
        <div class="compat-note">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/>
            <path d="M12 11v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            <circle cx="12" cy="8" r="1" fill="currentColor"/>
          </svg>
          <span>Compatibility, authenticity, price, and availability must be confirmed directly. The website does not guarantee fitment.</span>
        </div>
        ${groupMarkup}
        <div class="parts-help">
          <div>
            <h3>Don't see the part you need?</h3>
            <p>Send us your motorcycle brand, model, year, and the part name. We will confirm whether we can help.</p>
          </div>
          <a class="btn btn-whatsapp btn-sm" href="${escapeHtml(
            whatsappUrl(
              "Hello MotoCraft SLT,\n\nI am looking for a spare part.\n\nMotorcycle brand:\nMotorcycle model:\nModel year / variant:\nPart needed:\n\nPlease let me know the current price, authenticity, and availability.\n\nThank you."
            )
          )}" target="_blank" rel="noopener noreferrer">
            ${WHATSAPP_ICON}
            Ask on WhatsApp
          </a>
        </div>
      `;
    }

    brandFilters.addEventListener("click", function (event) {
      const button = event.target.closest("[data-brand]");
      if (!button) {
        return;
      }

      state.brand = button.getAttribute("data-brand");
      const availableModels = visibleModels();
      const selectedIsVisible = availableModels.some(function (model) {
        return model.id === state.modelId;
      });

      if (!selectedIsVisible && availableModels.length > 0) {
        state.modelId = availableModels[0].id;
      }

      updatePressedStates();
      renderModels();
      renderParts();
    });

    modelList.addEventListener("click", function (event) {
      const button = event.target.closest("[data-model-id]");
      if (!button) {
        return;
      }

      state.modelId = button.getAttribute("data-model-id");
      updatePressedStates();
      renderParts();
    });

    renderModels();
    renderParts();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFeaturedAccessories();
    initHomeModels();
    initShop();
    initSpareParts();
  });

  // Kept for backwards compatibility with earlier inline helpers. Nothing on
  // the current pages depends on this global, but it is useful for debugging.
  window.motoCraftData = {
    brand: BRAND,
    accessories: accessories,
    models: models
  };
})();
