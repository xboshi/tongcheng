const STORAGE_KEY = "city-portal-listings-v1";
const DEFAULT_IMAGE =
  "linear-gradient(135deg, rgba(199, 104, 47, 0.9), rgba(244, 216, 190, 0.7)), radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.28), transparent 22%)";

const CITY_LABELS = {
  shanghai: "上海",
  hangzhou: "杭州",
  guangzhou: "广州",
  chengdu: "成都"
};

const CATEGORY_LABELS = {
  business: "本地商家",
  service: "生活服务",
  job: "招聘兼职",
  activity: "同城活动"
};

const seedListings = [
  {
    id: "seed-1",
    title: "高转化商家主页模板",
    subtitle: "上海 · 今日",
    city: "shanghai",
    category: "business",
    description: "适合做品牌介绍、门店展示、预约咨询和地图导流。",
    popular: true,
    date: "today",
    image: "",
    video: ""
  },
  {
    id: "seed-2",
    title: "家政与上门服务展示页",
    subtitle: "杭州 · 今日",
    city: "hangzhou",
    category: "service",
    description: "可以继续加价格区间、服务范围、预约表单和用户评价。",
    popular: false,
    date: "today",
    image: "",
    video: ""
  },
  {
    id: "seed-3",
    title: "轻量职位信息卡片模板",
    subtitle: "广州 · 本周",
    city: "guangzhou",
    category: "job",
    description: "适合放职位名称、薪资范围、地区、联系人和发布时间。",
    popular: true,
    date: "week",
    image: "",
    video: ""
  },
  {
    id: "seed-4",
    title: "活动报名专题页卡片",
    subtitle: "成都 · 本周",
    city: "chengdu",
    category: "activity",
    description: "支持活动时间、地点、主办方、票价和报名状态展示。",
    popular: false,
    date: "week",
    image: "",
    video: ""
  }
];

const counters = Array.from(document.querySelectorAll("[data-counter]"));
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
const categoryCards = Array.from(document.querySelectorAll(".category-card"));
const quickFilters = Array.from(document.querySelectorAll(".chip"));
const searchInput = document.querySelector("#search-input");
const citySelect = document.querySelector("#city-select");
const categorySelect = document.querySelector("#category-select");
const searchButton = document.querySelector("#search-button");
const searchFeedback = document.querySelector("#search-feedback");
const emptyState = document.querySelector("#empty-state");
const listingGrid = document.querySelector("#listing-grid");

const listingForm = document.querySelector("#listing-form");
const listingIdInput = document.querySelector("#listing-id");
const adminTitleInput = document.querySelector("#admin-title");
const adminSubtitleInput = document.querySelector("#admin-subtitle");
const adminCityInput = document.querySelector("#admin-city");
const adminCategoryInput = document.querySelector("#admin-category");
const adminDateInput = document.querySelector("#admin-date");
const adminPopularInput = document.querySelector("#admin-popular");
const adminDescriptionInput = document.querySelector("#admin-description");
const adminImageInput = document.querySelector("#admin-image");
const adminVideoInput = document.querySelector("#admin-video");
const imagePreview = document.querySelector("#image-preview");
const videoPreview = document.querySelector("#video-preview");
const imagePlaceholder = document.querySelector("#image-placeholder");
const adminList = document.querySelector("#admin-list");
const adminEmpty = document.querySelector("#admin-empty");
const adminCount = document.querySelector("#admin-count");
const adminFeedback = document.querySelector("#admin-feedback");
const resetFormButton = document.querySelector("#reset-form-button");
const cancelEditButton = document.querySelector("#cancel-edit-button");
const formTitle = document.querySelector("#form-title");
const formModeBadge = document.querySelector("#form-mode-badge");

const filters = {
  category: "all",
  city: "all",
  keyword: "",
  quick: "all"
};

let uploadedImageData = "";
let uploadedVideoData = "";
let customListings = loadCustomListings();

initialize();

function initialize() {
  setupCounterAnimation();
  setupMobileMenu();
  setupCategoryFilter();
  setupQuickFilters();
  setupSearch();
  setupAdminForm();
  renderAll();
  resetForm();
}

function loadCustomListings() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.map((item) => ({
          ...item,
          image: item.image || "",
          video: item.video || ""
        }))
      : [];
  } catch (error) {
    return [];
  }
}

function saveCustomListings() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customListings));
    return true;
  } catch (error) {
    return false;
  }
}

function getAllListings() {
  return [...customListings, ...seedListings];
}

function setupCounterAnimation() {
  if (!counters.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function animateCounter(element) {
  const target = Number(element.dataset.counter);
  const duration = 1200;
  const startedAt = performance.now();

  function frame(now) {
    const progress = Math.min((now - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    element.textContent = target >= 1000 ? `${value.toLocaleString("zh-CN")}+` : value;

    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

function setupMobileMenu() {
  if (!menuToggle || !mobileMenu) {
    return;
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.hidden = isOpen;
  });
}

function setupCategoryFilter() {
  categoryCards.forEach((card) => {
    card.addEventListener("click", () => {
      filters.category = card.dataset.filter || "all";

      categoryCards.forEach((item) => item.classList.remove("active"));
      card.classList.add("active");

      if (categorySelect) {
        categorySelect.value = filters.category;
      }

      renderListings();
    });
  });
}

function setupQuickFilters() {
  quickFilters.forEach((chip) => {
    chip.addEventListener("click", () => {
      filters.quick = chip.dataset.quick || "all";

      quickFilters.forEach((item) => item.classList.remove("is-active"));
      chip.classList.add("is-active");

      renderListings();
    });
  });
}

function setupSearch() {
  if (!searchButton) {
    return;
  }

  searchButton.addEventListener("click", () => {
    filters.keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
    filters.city = citySelect ? citySelect.value : "all";
    filters.category = categorySelect ? categorySelect.value : filters.category;

    syncCategoryCardState();
    renderListings();
  });
}

function setupAdminForm() {
  if (!listingForm) {
    return;
  }

  listingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      id: listingIdInput.value || `custom-${Date.now()}`,
      title: adminTitleInput.value.trim(),
      subtitle: adminSubtitleInput.value.trim(),
      city: adminCityInput.value,
      category: adminCategoryInput.value,
      description: adminDescriptionInput.value.trim(),
      popular: adminPopularInput.checked,
      date: adminDateInput.value,
      image: uploadedImageData,
      video: uploadedVideoData
    };

    if (!payload.title || !payload.subtitle || !payload.description) {
      setAdminFeedback("请先填写完整的标题、副标题和简介。", "danger");
      return;
    }

    const existingIndex = customListings.findIndex((item) => item.id === payload.id);

    if (existingIndex >= 0) {
      if (!payload.image) {
        payload.image = customListings[existingIndex].image || "";
      }

      if (!payload.video) {
        payload.video = customListings[existingIndex].video || "";
      }

      customListings[existingIndex] = payload;
      setAdminFeedback("内容已更新，前台列表已经同步刷新。", "success");
    } else {
      customListings.unshift(payload);
      setAdminFeedback("新内容已发布成功，已经显示到前台列表。", "success");
    }

    const saved = saveCustomListings();

    if (!saved) {
      setAdminFeedback("保存失败，可能是图片过大导致浏览器存储空间不足。", "danger");
      return;
    }

    renderAll();
    resetForm();
  });

  adminImageInput.addEventListener("change", async () => {
    const [file] = adminImageInput.files || [];

    if (!file) {
      return;
    }

    try {
      uploadedImageData = await readFileAsDataUrl(file);
      updateImagePreview(uploadedImageData);
      setAdminFeedback("图片已加载，保存后会出现在前台。", "success");
    } catch (error) {
      setAdminFeedback("图片读取失败，请换一张图片再试。", "danger");
    }
  });

  adminVideoInput.addEventListener("change", async () => {
    const [file] = adminVideoInput.files || [];

    if (!file) {
      return;
    }

    try {
      uploadedVideoData = await readFileAsDataUrl(file);
      updateMediaPreview({ image: uploadedImageData, video: uploadedVideoData });
      setAdminFeedback("视频已加载，保存后会显示在前台。", "success");
    } catch (error) {
      setAdminFeedback("视频读取失败，请换一个更小的视频再试。", "danger");
    }
  });

  resetFormButton.addEventListener("click", () => {
    resetForm();
    setAdminFeedback("表单已清空，可以开始录入新内容。", "success");
  });

  cancelEditButton.addEventListener("click", () => {
    resetForm();
    setAdminFeedback("已退出编辑模式。", "success");
  });

  adminList.addEventListener("click", (event) => {
    const actionTarget = event.target.closest("[data-action]");

    if (!actionTarget) {
      return;
    }

    const { action, id } = actionTarget.dataset;

    if (action === "edit") {
      editListing(id);
      return;
    }

    if (action === "delete") {
      deleteListing(id);
    }
  });
}

function editListing(id) {
  const current = customListings.find((item) => item.id === id);

  if (!current) {
    return;
  }

  listingIdInput.value = current.id;
  adminTitleInput.value = current.title;
  adminSubtitleInput.value = current.subtitle;
  adminCityInput.value = current.city;
  adminCategoryInput.value = current.category;
  adminDateInput.value = current.date;
  adminPopularInput.checked = current.popular;
  adminDescriptionInput.value = current.description;
  uploadedImageData = current.image || "";
  uploadedVideoData = current.video || "";

  updateMediaPreview({ image: uploadedImageData, video: uploadedVideoData });
  formTitle.textContent = "编辑内容";
  formModeBadge.textContent = "编辑模式";
  cancelEditButton.hidden = false;
  setAdminFeedback("你正在编辑这条内容，改完后点保存即可。", "success");

  window.location.hash = "admin";
}

function deleteListing(id) {
  customListings = customListings.filter((item) => item.id !== id);
  const saved = saveCustomListings();

  if (!saved) {
    setAdminFeedback("删除后写入失败，请刷新页面后重试。", "danger");
    return;
  }

  renderAll();

  if (listingIdInput.value === id) {
    resetForm();
  }

  setAdminFeedback("内容已删除，前台列表和后台列表都已更新。", "success");
}

function renderAll() {
  renderListings();
  renderAdminList();
}

function renderListings() {
  const filteredListings = getFilteredListings();
  listingGrid.innerHTML = filteredListings.map(createListingCardMarkup).join("");
  emptyState.hidden = filteredListings.length > 0;

  if (searchFeedback) {
    searchFeedback.textContent =
      filteredListings.length > 0
        ? `当前共匹配到 ${filteredListings.length} 条内容，包含你后台新增的数据。`
        : "没有匹配到内容，你可以修改筛选条件或去后台新增信息。";
  }
}

function renderAdminList() {
  adminCount.textContent = `${customListings.length} 条`;
  adminEmpty.hidden = customListings.length > 0;

  if (!customListings.length) {
    adminList.innerHTML = "";
    return;
  }

  adminList.innerHTML = customListings.map(createAdminItemMarkup).join("");
}

function getFilteredListings() {
  return getAllListings().filter((listing) => {
    const categoryMatched = filters.category === "all" || listing.category === filters.category;
    const cityMatched = filters.city === "all" || listing.city === filters.city;
    const quickMatched =
      filters.quick === "all" ||
      (filters.quick === "today" && listing.date === "today") ||
      (filters.quick === "popular" && listing.popular);
    const keywordMatched =
      !filters.keyword ||
      `${listing.title} ${listing.subtitle} ${listing.description}`.toLowerCase().includes(filters.keyword);

    return categoryMatched && cityMatched && quickMatched && keywordMatched;
  });
}

function createListingCardMarkup(listing) {
  const mediaMarkup = createListingMediaMarkup(listing);
  const popularBadge = listing.popular ? '<span class="meta-pill">热门推荐</span>' : "";

  return `
    <article class="listing-card">
      ${mediaMarkup}
      <div class="listing-body">
        <div class="listing-meta">
          <span class="meta-pill">${CATEGORY_LABELS[listing.category]}</span>
          <span>${escapeHtml(listing.subtitle)}</span>
        </div>
        <h3>${escapeHtml(listing.title)}</h3>
        <p>${escapeHtml(listing.description)}</p>
        ${popularBadge}
      </div>
    </article>
  `;
}

function createAdminItemMarkup(listing) {
  const mediaMarkup = createAdminMediaMarkup(listing);

  return `
    <article class="admin-item">
      ${mediaMarkup}
      <div>
        <strong>${escapeHtml(listing.title)}</strong>
        <div class="admin-item-meta">
          <span class="meta-pill">${CATEGORY_LABELS[listing.category]}</span>
          <span>${CITY_LABELS[listing.city]}</span>
          <span>${listing.date === "today" ? "今日更新" : "本周更新"}</span>
          ${listing.popular ? '<span class="meta-pill">热门</span>' : ""}
        </div>
        <p>${escapeHtml(listing.description)}</p>
        <div class="admin-item-actions">
          <button class="action-button" type="button" data-action="edit" data-id="${listing.id}">编辑</button>
          <button class="action-button danger" type="button" data-action="delete" data-id="${listing.id}">删除</button>
        </div>
      </div>
    </article>
  `;
}

function syncCategoryCardState() {
  categoryCards.forEach((card) => {
    const isActive = card.dataset.filter === filters.category;
    card.classList.toggle("active", isActive);
  });

  if (filters.category === "all") {
    categoryCards[0]?.classList.add("active");
  }
}

function resetForm() {
  listingForm.reset();
  listingIdInput.value = "";
  uploadedImageData = "";
  uploadedVideoData = "";
  updateMediaPreview({ image: "", video: "" });
  formTitle.textContent = "新增内容";
  formModeBadge.textContent = "新建模式";
  cancelEditButton.hidden = true;
}

function updateMediaPreview(media) {
  const { image, video } = media;

  if (video) {
    videoPreview.src = video;
    videoPreview.hidden = false;
    imagePreview.hidden = true;
    imagePreview.removeAttribute("src");
    imagePlaceholder.hidden = true;
    return;
  }

  videoPreview.hidden = true;
  videoPreview.pause();
  videoPreview.removeAttribute("src");
  videoPreview.load();

  if (image) {
    imagePreview.src = image;
    imagePreview.hidden = false;
    imagePlaceholder.hidden = true;
    return;
  }

  imagePreview.hidden = true;
  imagePreview.removeAttribute("src");
  imagePlaceholder.hidden = false;
}

function setAdminFeedback(message, type = "") {
  adminFeedback.textContent = message;
  adminFeedback.classList.remove("is-success", "is-danger");

  if (type === "success") {
    adminFeedback.classList.add("is-success");
  }

  if (type === "danger") {
    adminFeedback.classList.add("is-danger");
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("图片读取失败"));
    reader.readAsDataURL(file);
  });
}

function getImageStyle(image) {
  if (image) {
    return `background-image: url('${image}');`;
  }

  return `background: ${DEFAULT_IMAGE};`;
}

function createListingMediaMarkup(listing) {
  if (listing.video) {
    return `
      <video class="listing-cover" controls muted playsinline preload="metadata">
        <source src="${listing.video}" />
      </video>
    `;
  }

  const backgroundStyle = getImageStyle(listing.image);
  return `<div class="listing-cover" style="${backgroundStyle}"></div>`;
}

function createAdminMediaMarkup(listing) {
  if (listing.video) {
    return `
      <div class="admin-item-cover">
        <video controls muted playsinline preload="metadata">
          <source src="${listing.video}" />
        </video>
      </div>
    `;
  }

  const backgroundStyle = getImageStyle(listing.image);
  return `<div class="admin-item-cover" style="${backgroundStyle}"></div>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
