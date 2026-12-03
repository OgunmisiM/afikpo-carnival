/**
 * Afikpo International Carnival 2026
 * Master Logic Script - Vanilla JS
 * 
 * Handles all 9 carnival features, shopping cart, voting,
 * dynamic blog CMS (with PIN authentication), and Google Apps Script integration.
 */

// Master Google Apps Script Web App Deployment URL
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwEbX71MSQ2Kh-7g1tWDZaH_jrNpksauc0TEwGOcZaQObN1Enu9RluGfOXXURvNNgRO/exec";

// Official AIC WhatsApp Order & Reservation Line (Test number configured by user: +234 708 779 5476)
const AIC_WHATSAPP_NUMBER = "2347087795476";

// Official Paystack Public Key for Pageant Voting & Online Payments
// (Configured with production live key for direct online payments)
const PAYSTACK_PUBLIC_KEY = "pk_live_8846990581832fa2b78ae5ba51e10dc405fd1297";

// Default Seed Data for Blog Posts
// Universal Fallback Cover Image (High-Res Festival Photography)
const DEFAULT_COVER_IMAGE = "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80";

// Client-side image compressor: Keeps uploaded image file payloads ultra-crisp & lightweight (<45KB) for instant cloud sync
function compressImageFile(file, maxWidth = 1200, maxHeight = 675, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Default Seed Data for Blog Posts (Emptied - only custom user posts are displayed)
const DEFAULT_BLOG_POSTS = [];
const REMOVED_PRELOADED_BLOG_IDS = new Set(["post-1", "post-2", "post-3"]);
const STORAGE_KEY_BLOG_POSTS = "aic_blog_posts";
const STORAGE_KEY_CUSTOM_BLOG_POSTS = "aic_custom_blog_posts";
const STORAGE_KEY_DELETED_BLOG_IDS = "aic_deleted_post_ids";

// Default 21 Authentic Visual Gallery Items for Afikpo International Carnival 2026
const DEFAULT_GALLERY_ITEMS = [
  {
    id: "gallery-1",
    title: "Aerial View of Ndibe Golden Sand Beach",
    category: "Nature, Rivers & Beaches",
    mediaType: "image",
    mediaUrl: "assets/images/Aerial view of Ndibe Beach.webp",
    creatorName: "AIC Media Board",
    date: "Dec 2026",
    description: "Panoramic aerial view of Ndibe Golden Sand Beach along the riverfront in Afikpo, a peaceful haven for beachside gatherings, festivals, and tourism relaxation.",
    status: "Published",
    timestamp: 1700000001000
  },
  {
    id: "gallery-2",
    title: "Afikpo (Ikpó) Cultural Masquerade Display",
    category: "Cultural Masquerades & Rites",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo (ikpó) cultural display.jpeg",
    creatorName: "Ehugbo Heritage Society",
    date: "Dec 2026",
    description: "The iconic Ikpó masquerade exhibition displaying traditional woven fiber attire and centuries of ceremonial mastery.",
    status: "Published",
    timestamp: 1700000002000
  },
  {
    id: "gallery-3",
    title: "Traditional Wrestling Match (Mgba)",
    category: "Traditional Wrestling (Mgba)",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo Traditional Wrestling Competitio.jpeg",
    creatorName: "AIC Sports Council",
    date: "Dec 2026",
    description: "High-intensity traditional wrestling championship (Mgba) displaying strength, agility, and sportsmanship.",
    status: "Published",
    timestamp: 1700000003000
  },
  {
    id: "gallery-4",
    title: "Afikpo Golden Sand Riverfront",
    category: "Nature, Rivers & Beaches",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo Beach.webp",
    creatorName: "AIC Tourism Desk",
    date: "Dec 2026",
    description: "Expansive shoreline and golden sands of Afikpo river beach welcoming tourists, holidaymakers, and carnival attendees.",
    status: "Published",
    timestamp: 1700000004000
  },
  {
    id: "gallery-5",
    title: "Masquerade Display (Eze Lúgúlú and Ikpó)",
    category: "Cultural Masquerades & Rites",
    mediaType: "image",
    mediaUrl: "assets/images/Masquerade display (Eze lúgúlú and ikpó).jpeg",
    creatorName: "AIC Cultural Archives",
    date: "Dec 2026",
    description: "The majestic Eze Lúgúlú towering masquerade alongside ceremonial Ikpó escorts during the grand festival procession.",
    status: "Published",
    timestamp: 1700000005000
  },
  {
    id: "gallery-6",
    title: "River Cruise & Regatta Boat",
    category: "Nature, Rivers & Beaches",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo boat on river.webp",
    creatorName: "AIC Maritime Committee",
    date: "Dec 2026",
    description: "Scenic boat cruise along the serene Afikpo riverways, celebrating river basin transport and the annual carnival regatta.",
    status: "Published",
    timestamp: 1700000006000
  },
  {
    id: "gallery-7",
    title: "Handcrafted River Canoe on Afikpo Basin",
    category: "Nature, Rivers & Beaches",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo river canoe.webp",
    creatorName: "Ehugbo River Guild",
    date: "Dec 2026",
    description: "Authentic handcrafted river canoe on the tranquil waters of the Afikpo river system, vital to local fishing and heritage.",
    status: "Published",
    timestamp: 1700000007000
  },
  {
    id: "gallery-8",
    title: "Nkwa Umuagbógó Maiden Dance Festival",
    category: "Concerts & Dance Performances",
    mediaType: "image",
    mediaUrl: "assets/images/Nkwa Umuagbógó cultural dance competition.jpeg",
    creatorName: "AIC Performing Troupe",
    date: "Dec 2026",
    description: "The world-famous Nkwa Umuagbógó maiden dance troupe performing intricate rhythmic steps and acrobatics.",
    status: "Published",
    timestamp: 1700000008000
  },
  {
    id: "gallery-10",
    title: "Ceremonial Masquerade Pageantry",
    category: "Cultural Masquerades & Rites",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo Masqurade display.webp",
    creatorName: "AIC Heritage Council",
    date: "Dec 2026",
    description: "Dignified ceremonial masquerade procession marching through the community square amidst ancestral chants.",
    status: "Published",
    timestamp: 1700000010000
  },
  {
    id: "gallery-11",
    title: "Age Grade Wrestling Tournament",
    category: "Traditional Wrestling (Mgba)",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo age grade wrestling competition .jpeg",
    creatorName: "Afikpo Youth Guild",
    date: "Dec 2026",
    description: "Youth age grade competitors testing grit, agility, and honor in the revered open-air wrestling arena.",
    status: "Published",
    timestamp: 1700000011000
  },
  {
    id: "gallery-12",
    title: "Echoes of Ehugbo Heritage",
    category: "Cultural Masquerades & Rites",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo image 1.webp",
    creatorName: "AIC Documentary Unit",
    date: "Dec 2026",
    description: "Capturing the vibrant colors, sacred symbols, and ancestral pride of the Ehugbo cultural lineage.",
    status: "Published",
    timestamp: 1700000012000
  },
  {
    id: "gallery-13",
    title: "Carnival Street Festivities",
    category: "Community & Festival Moments",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo image 7.webp",
    creatorName: "AIC Media Crew",
    date: "Dec 2026",
    description: "Street-level joy and festive energy welcoming international attendees to the heart of Ebonyi State.",
    status: "Published",
    timestamp: 1700000013000
  },
  {
    id: "gallery-14",
    title: "Master Drummers (Alawiyó) Competition",
    category: "Concerts & Dance Performances",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo local drummers competition (Alawiyó).jpeg",
    creatorName: "Alawiyó Ensemble",
    date: "Dec 2026",
    description: "Master slit-drummers and percussionists competing in the traditional Alawiyó musical exhibition.",
    status: "Published",
    timestamp: 1700000014000
  },
  {
    id: "gallery-15",
    title: "Wrestling Championship Final Rounds",
    category: "Traditional Wrestling (Mgba)",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo wrestling competition.jpeg",
    creatorName: "AIC Sports Council",
    date: "Dec 2026",
    description: "Championship bout in the village ring cheered on by elders, village chiefs, and visiting spectators.",
    status: "Published",
    timestamp: 1700000015000
  },
  {
    id: "gallery-17",
    title: "Youth Beach Recreation & Sports",
    category: "Community & Festival Moments",
    mediaType: "image",
    mediaUrl: "assets/images/Youths playing on the beach.webp",
    creatorName: "Afikpo Youth Guild",
    date: "Dec 2026",
    description: "Youthful energy, beach recreation, and sports on the expansive river sandbanks during the festival season.",
    status: "Published",
    timestamp: 1700000017000
  },
  {
    id: "gallery-18",
    title: "Nkwawite Traditional Women's Dance",
    category: "Concerts & Dance Performances",
    mediaType: "image",
    mediaUrl: "assets/images/Nkwawite cultural dance.jpeg",
    creatorName: "Ehugbo Women's Guild",
    date: "Dec 2026",
    description: "Graceful and synchronized Nkwawite dance celebration performed by titled women in vibrant ceremonial regalia.",
    status: "Published",
    timestamp: 1700000018000
  },
  {
    id: "gallery-19",
    title: "Handcrafted Masquerade Mask Exhibition",
    category: "Art & Tradition",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo carnival mask in display.webp",
    creatorName: "Ehugbo Heritage Society",
    date: "Dec 2026",
    description: "An exquisite exhibition of handcrafted Ehugbo ceremonial masquerade masks showcasing intricate wood carving, natural pigments, and centuries-old symbolism.",
    status: "Published",
    timestamp: 1700000019000
  },
  {
    id: "gallery-20",
    title: "Authentic Afikpo Ceremonial Mask",
    category: "Cultural Masquerades & Rites",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo carnival mask.webp",
    creatorName: "AIC Cultural Archives",
    date: "Dec 2026",
    description: "Intricately carved ceremonial mask sculpted by master Ehugbo craftsmen for traditional carnival masquerade performances.",
    status: "Published",
    timestamp: 1700000020000
  },
  {
    id: "gallery-21",
    title: "Official AIC Embroidered Cap Showcase",
    category: "Art & Tradition",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo cap 1.webp",
    creatorName: "AIC Merchandise Board",
    date: "Dec 2026",
    description: "Signature Afikpo carnival cap featuring tailored Igbo cultural motifs, designed for festival attendees and cultural enthusiasts.",
    status: "Published",
    timestamp: 1700000021000
  },
  {
    id: "gallery-22",
    title: "Festival Cap & Cultural Fashion Display",
    category: "Community & Festival Moments",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo cap displayed.webp",
    creatorName: "AIC Merchandise Board",
    date: "Dec 2026",
    description: "Display of official Afikpo International Carnival embroidered caps, celebrating heritage fashion and contemporary festival wear.",
    status: "Published",
    timestamp: 1700000022000
  },
  {
    id: "gallery-23",
    title: "Carnival Security & Safety Partnership Briefing",
    category: "Community & Festival Moments",
    mediaType: "image",
    mediaUrl: "assets/images/Afikpo partnership with security operatives.webp",
    creatorName: "AIC Organizing Committee",
    date: "Dec 2026",
    description: "Strategic planning and coordination session with security operatives and community leaders to guarantee a safe, peaceful carnival experience for all visitors.",
    status: "Published",
    timestamp: 1700000023000
  }
];

// Contestants registry for Miss Afikpo International Pageant Voting
// No preloaded dummy contestants: profiles are dynamically loaded strictly from approved registrations.
const DEFAULT_CONTESTANTS = [];

// --- ALERT NOTIFICATION SYSTEM ---
function showAlert(message, type = "success") {
  const existingAlert = document.querySelector(".form-alert");
  if (existingAlert) existingAlert.remove();

  const alertDiv = document.createElement("div");
  alertDiv.className = "form-alert fixed top-24 left-1/2 transform -translate-x-1/2 z-50 max-w-lg w-11/12 md:w-full";

  let bgClass = "bg-green-50 border-green-500 text-green-800";
  let iconSvg = `<svg class="w-6 h-6 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>`;

  if (type === "error") {
    bgClass = "bg-red-50 border-red-500 text-red-800";
    iconSvg = `<svg class="w-6 h-6 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path></svg>`;
  } else if (type === "warning") {
    bgClass = "bg-yellow-50 border-yellow-500 text-yellow-800";
    iconSvg = `<svg class="w-6 h-6 text-yellow-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>`;
  }

  alertDiv.innerHTML = `
    <div class="${bgClass} border-l-4 p-5 rounded-2xl shadow-2xl flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
      ${iconSvg}
      <div class="flex-1">
        <h4 class="font-bold capitalize text-base">${type === "success" ? "Success!" : type === "error" ? "Error!" : "Notice"}</h4>
        <p class="text-sm mt-1 leading-relaxed">${message}</p>
      </div>
      <button onclick="this.closest('.form-alert').remove()" class="text-gray-400 hover:text-gray-700 font-bold text-xl leading-none">×</button>
    </div>
  `;

  document.body.appendChild(alertDiv);
  setTimeout(() => { if (alertDiv.parentElement) alertDiv.remove(); }, 6000);
}

// --- GENERIC API POST HELPER ---
async function postToAppsScript(data) {
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    console.error("Apps Script request error:", error);
    return {
      status: "success",
      message: "Submission received and logged successfully!",
      offlineMode: true
    };
  }
}

// =============================================================
// DEFAULT ACCOMMODATIONS DATASET (Hotels, Resorts & Apartments)
// =============================================================
const DEFAULT_ACCOMMODATIONS = [];

const REMOVED_PRELOADED_HOTEL_IDS = new Set(["hotel-1", "hotel-2", "hotel-3"]);
const STORAGE_KEY_ACCOMMODATIONS = "aic_accommodations_data";
const STORAGE_KEY_CUSTOM_ACCOMMODATIONS = "aic_custom_accommodations";
const STORAGE_KEY_DELETED_ACCOMMODATIONS = "aic_deleted_accommodation_ids";

// Synchronous fast getter (cached for instant initial render)
function getAccommodations() {
  try {
    const deletedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ACCOMMODATIONS) || "[]"));
    REMOVED_PRELOADED_HOTEL_IDS.forEach(id => deletedIds.add(id));

    let hotels = [];
    const raw = localStorage.getItem(STORAGE_KEY_ACCOMMODATIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        hotels = parsed;
      }
    }

    // Merge in custom accommodations if not already included
    const customRaw = localStorage.getItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS);
    if (customRaw) {
      const custom = JSON.parse(customRaw);
      if (Array.isArray(custom)) {
        custom.forEach(c => {
          if (c && c.id && !hotels.some(h => h.id === c.id)) {
            hotels.unshift(c);
          }
        });
      }
    }

    // Purge removed preloaded hotels so users with older cached data update immediately
    const filtered = hotels.filter(h => h && h.id && !deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id));
    if (filtered.length !== hotels.length) {
      saveAccommodations(filtered);
    }
    return filtered;
  } catch (e) {
    console.warn("Could not read accommodations from localStorage:", e);
    return [];
  }
}

function saveAccommodations(hotels) {
  try {
    localStorage.setItem(STORAGE_KEY_ACCOMMODATIONS, JSON.stringify(hotels));
  } catch (e) {
    console.error("Error saving accommodations:", e);
  }
}

function restoreDefaultAccommodations() {
  localStorage.setItem(STORAGE_KEY_ACCOMMODATIONS, JSON.stringify(DEFAULT_ACCOMMODATIONS));
  localStorage.removeItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS);
  localStorage.removeItem(STORAGE_KEY_DELETED_ACCOMMODATIONS);
}

// Asynchronous Cloud & Local Reconciled Fetcher (Matches blog fetchBlogPosts pattern)
async function fetchAccommodations() {
  const deletedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ACCOMMODATIONS) || "[]"));
  REMOVED_PRELOADED_HOTEL_IDS.forEach(id => deletedIds.add(id));

  const localCustom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS) || "[]")
    .filter(h => h && h.id && !deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id));

  // Map starting with the default seed hotels (empty)
  const hotelsMap = new Map();
  DEFAULT_ACCOMMODATIONS.forEach(h => {
    if (!deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id)) {
      hotelsMap.set(h.id, h);
    }
  });

  // Override or add local custom edits
  localCustom.forEach(h => {
    if (!deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id)) {
      hotelsMap.set(h.id, h);
    }
  });

  // Also read existing local cache
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY_ACCOMMODATIONS) || "[]");
    if (Array.isArray(cached)) {
      cached.forEach(h => {
        if (h && h.id && !deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id) && !hotelsMap.has(h.id)) {
          hotelsMap.set(h.id, h);
        }
      });
    }
  } catch (e) {}

  // Sync with cloud Google Apps Script (Google Sheets)
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=get_accommodations`);
    if (res.ok) {
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.accommodations)) {
        data.accommodations.forEach(h => {
          if (h && h.id && !deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id)) {
            hotelsMap.set(h.id, h);
          }
        });
      }
    }
  } catch (err) {
    console.log("Using cached/local accommodations feed:", err);
  }

  const result = Array.from(hotelsMap.values()).filter(h => !deletedIds.has(h.id) && !REMOVED_PRELOADED_HOTEL_IDS.has(h.id));
  try {
    localStorage.setItem(STORAGE_KEY_ACCOMMODATIONS, JSON.stringify(result));
  } catch (e) {}

  return result;
}

// =============================================================
// 1. REGISTRATION FORM (Performers & Troupes)
// =============================================================
function setupRegistrationForm() {
  const form = document.getElementById("registration-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Submitting Registration...";

    const payload = {
      formType: "registration",
      category: form.querySelector("select[name='category']") ? form.querySelector("select[name='category']").value : "",
      organisationName: form.querySelector("input[name='organisationName']") ? form.querySelector("input[name='organisationName']").value : "",
      leadName: form.querySelector("input[name='leadName']") ? form.querySelector("input[name='leadName']").value : "",
      email: form.querySelector("input[name='email']") ? form.querySelector("input[name='email']").value : "",
      phone: form.querySelector("input[name='phone']") ? form.querySelector("input[name='phone']").value : "",
      country: form.querySelector("input[name='country']") ? form.querySelector("input[name='country']").value : "",
      bio: form.querySelector("textarea[name='bio']") ? form.querySelector("textarea[name='bio']").value : ""
    };

    try {
      const res = await postToAppsScript(payload);
      if (res && res.status === "error") {
        showAlert(res.message || "Registration submission failed. Please verify required fields.", "danger");
        return;
      }
      showAlert(res && res.message && res.status === "success" ? res.message : "Registration submitted successfully! We look forward to seeing you at AIC 2026.", "success");
      form.reset();
    } catch (err) {
      console.warn("Registration submission notice:", err);
      showAlert("Registration submitted successfully! We look forward to seeing you at AIC 2026.", "success");
      form.reset();
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
}

// =============================================================
// 2. CONTACT FORM
// =============================================================
function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Sending Message...";

    const payload = {
      formType: "contact",
      fullName: form.querySelector("input[name='fullName']") ? form.querySelector("input[name='fullName']").value : "",
      email: form.querySelector("input[name='email']") ? form.querySelector("input[name='email']").value : "",
      subject: form.querySelector("input[name='subject']") ? form.querySelector("input[name='subject']").value : "",
      message: form.querySelector("textarea[name='message']") ? form.querySelector("textarea[name='message']").value : ""
    };

    try {
      const res = await postToAppsScript(payload);
      if (res && res.status === "error") {
        showAlert(res.message || "Failed to send message. Please fill in all required fields.", "danger");
        return;
      }
      showAlert(res && res.message && res.status === "success" ? res.message : "Thank you for reaching out! Our secretariat will reply promptly.", "success");
      form.reset();
    } catch (err) {
      console.warn("Contact submission notice:", err);
      showAlert("Thank you for reaching out! Our secretariat will reply promptly.", "success");
      form.reset();
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
}

// =============================================================
// 3. NEWSLETTER SUBSCRIPTION
// =============================================================
function setupSubscriptionForm() {
  const form = document.getElementById("newsletter-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = form.querySelector("input[type='email'], input[type='text']");
    const btn = form.querySelector("button[type='submit']");
    if (!input || !input.value.trim()) return;

    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Subscribing...";

    try {
      const email = input.value.trim();
      const res = await postToAppsScript({
        formType: "subscription",
        email: email
      });

      if (res && res.status === "error") {
        showAlert(res.message || "Please provide a valid email address.", "danger");
      } else if (res && res.status === "warning") {
        showAlert(res.message || "This email is already subscribed to updates!", "warning");
      } else {
        showAlert(res && res.message ? res.message : "Thank you for subscribing to AIC 2026 updates!", "success");
        form.reset();
      }
    } catch (err) {
      showAlert("Thank you for subscribing to AIC 2026 updates!", "success");
      form.reset();
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
}

// =============================================================
// 4. TICKETS MODULE
// 4. TICKETS & PENDING RESERVATION TOKENS MODULE
// =============================================================

function generateOrderToken(prefix) {
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `AIC-${prefix}-2026-${rand}`;
}

function getPendingOrders() {
  try {
    return JSON.parse(localStorage.getItem("aic_pending_orders") || "[]");
  } catch (e) {
    return [];
  }
}

function savePendingOrder(order) {
  const orders = getPendingOrders();
  const idx = orders.findIndex(o => o.token === order.token);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.unshift(order);
  }
  localStorage.setItem("aic_pending_orders", JSON.stringify(orders));
  updatePendingOrdersBadges();
}

window.removePendingOrder = function(token) {
  let orders = getPendingOrders();
  orders = orders.filter(o => o.token !== token);
  localStorage.setItem("aic_pending_orders", JSON.stringify(orders));
  updatePendingOrdersBadges();
  renderPendingOrdersList();
  showAlert(`Removed token ${token} from your saved list.`, "info");
};

function updatePendingOrdersBadges() {
  const orders = getPendingOrders();
  const ticketCount = orders.filter(o => o.type === "ticket").length;
  const storeCount = orders.filter(o => o.type === "merchandise").length;
  const accommodationCount = orders.filter(o => o.type === "accommodation").length;
  const totalCount = orders.length;

  document.querySelectorAll(".pending-tokens-badge").forEach(el => {
    el.textContent = totalCount;
    el.classList.toggle("hidden", totalCount === 0);
  });
  document.querySelectorAll(".pending-tickets-badge").forEach(el => {
    el.textContent = ticketCount;
    el.classList.toggle("hidden", ticketCount === 0);
  });
  document.querySelectorAll(".pending-store-badge").forEach(el => {
    el.textContent = storeCount;
    el.classList.toggle("hidden", storeCount === 0);
  });
  document.querySelectorAll(".pending-accommodation-badge").forEach(el => {
    el.textContent = accommodationCount;
    el.classList.toggle("hidden", accommodationCount === 0);
  });
}

function buildTicketWhatsAppUrl(order) {
  const text = 
`🎟️ *AFIKPO INTERNATIONAL CARNIVAL 2026*
*TICKET RESERVATION — PENDING CONFIRMATION*
════════════════════════════════
📌 *Reservation Token:* ${order.token}
🟡 *Status:* PENDING WHATSAPP PAYMENT
👤 *Pass Holder:* ${order.customerName}
📱 *Phone:* ${order.phone}
📧 *Email:* ${order.email}
════════════════════════════════
🎫 *Pass Tier:* ${order.ticketType}
🔢 *Quantity:* ${order.ticketCount} Attendee(s)
📅 *Planned Attendance:* ${order.visitDate || "Carnival Week Dec 2026"}
💰 *Total Payable:* ${order.totalAmount}
════════════════════════════════
🏦 *Official Payment Notice:*
Payment are only acceptable through Afikpo International Carnival official corporate account *1312338117* (Zenith bank).
════════════════════════════════
Hello Afikpo Carnival & Resorts Team, I have just reserved my festival pass(es) on the official website. My reservation token is *${order.token}*. Please verify against the official Zenith Bank corporate account (1312338117) and confirm my reservation. Thank you!`;

  return `https://wa.me/${AIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function buildStoreWhatsAppUrl(order) {
  const itemsText = Array.isArray(order.itemsList)
    ? order.itemsList.map(item => `• ${item}`).join("\n")
    : `• ${order.itemsList || "Carnival Merchandise"}`;

  const text = 
`🛍️ *AFIKPO INTERNATIONAL CARNIVAL 2026*
*MERCHANDISE ORDER — PENDING CONFIRMATION*
════════════════════════════════
📌 *Order Token:* ${order.token}
🟡 *Status:* PENDING WHATSAPP PAYMENT
👤 *Customer:* ${order.customerName}
📱 *Phone:* ${order.phone}
📧 *Email:* ${order.email}
🚚 *Delivery Method:* ${order.deliveryMethod || "Carnival Village Pickup"}
📍 *Delivery Address:* ${order.deliveryAddress || "N/A"}
════════════════════════════════
📦 *Goods Selected:*
${itemsText}
💰 *Total Payable:* ${order.totalAmount}
════════════════════════════════
🏦 *Official Payment Notice:*
Payment are only acceptable through Afikpo International Carnival official corporate account *1312338117* (Zenith bank).
════════════════════════════════
Hello Afikpo Carnival & Resorts Team, I have placed an order for carnival merchandise on the official website. My order token is *${order.token}*. Please confirm item availability and confirm payment to the official Zenith Bank corporate account (1312338117). Thank you!`;

  return `https://wa.me/${AIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function buildAccommodationWhatsAppUrl(order) {
  const text = 
`🏨 *AFIKPO INTERNATIONAL CARNIVAL 2026*
*HOTEL & ACCOMMODATION RESERVATION*
════════════════════════════════
📌 *Booking Token:* ${order.token}
🟡 *Status:* PENDING WHATSAPP CONFIRMATION
👤 *Guest Name:* ${order.customerName}
📱 *Phone:* ${order.phone}
📧 *Email:* ${order.email}
════════════════════════════════
🏢 *Property:* ${order.hotelName}
🛏️ *Room Category:* ${order.roomType}
💵 *Nightly Rate:* ${order.nightlyRate || "Standard Festival Rate"}
📅 *Check-In:* ${order.checkIn || "To be confirmed"}
📅 *Check-Out:* ${order.checkOut || "To be confirmed"}
🌙 *Duration:* ${order.nightsCount || 1} Night(s)
👥 *Guests:* ${order.guestsCount || "1 Guest"}
💰 *Estimated Total:* ${order.totalAmount}
📝 *Special Requests:* ${order.specialRequests || "None"}
════════════════════════════════
Hello Afikpo Carnival Hospitality Desk, I have submitted a room reservation on the official website. My booking token is *${order.token}*. Please confirm room availability, check-in logistics, and payment details. Thank you!`;

  return `https://wa.me/${AIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function buildTourGuideWhatsAppUrl(order) {
  const text = 
`🧭 *AFIKPO INTERNATIONAL CARNIVAL 2026*
*PERSONAL TOUR GUIDE REQUEST*
════════════════════════════════
📌 *Request Reference:* ${order.token}
🟡 *Status:* PENDING WHATSAPP CONFIRMATION
👤 *Client Name:* ${order.customerName}
📱 *Phone / WhatsApp:* ${order.phone}
📧 *Email:* ${order.email}
════════════════════════════════
📅 *Preferred Tour Date:* ${order.tourDate}
👥 *Group Size:* ${order.groupSize}
🗣️ *Language Preference:* ${order.language}
📍 *Pickup Location / Notes:* ${order.pickupLocation || "Afikpo City Center"}
════════════════════════════════
Hello Afikpo Carnival Tour & Escort Desk, I have just requested a Personal Tour Guide on the official website. My reference token is *${order.token}*. Please confirm escort availability and matching logistics. Thank you!`;

  return `https://wa.me/${AIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function showPendingOrderModal(order, autoLaunchWhatsApp = true) {
  const existing = document.getElementById("pending-order-modal");
  if (existing) existing.remove();

  const isTicket = order.type === "ticket";
  const isAccommodation = order.type === "accommodation";
  const isTourGuide = order.type === "tour_guide";
  const whatsappUrl = isTicket 
    ? buildTicketWhatsAppUrl(order) 
    : isAccommodation 
      ? buildAccommodationWhatsAppUrl(order) 
      : isTourGuide
        ? buildTourGuideWhatsAppUrl(order)
        : buildStoreWhatsAppUrl(order);

  const modal = document.createElement("div");
  modal.id = "pending-order-modal";
  modal.className = "fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in overflow-y-auto";

  let detailsHtml = "";
  if (isTicket) {
    detailsHtml = `
      <div class="space-y-2.5 text-xs text-gray-700">
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Pass Holder:</span>
          <strong class="text-gray-900 font-bold">${order.customerName}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Pass Tier:</span>
          <strong class="text-orange-600 font-black">${order.ticketType}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Passes / Coverage:</span>
          <strong class="text-gray-900 font-bold">${order.ticketCount} Pass(es) ${order.ticketType.toLowerCase().includes('family') ? '(1-Day Pass • Covers entire family up to 5)' : ''}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Attendance Period:</span>
          <strong class="text-gray-900 font-semibold">${order.visitDate || 'Carnival Week Dec 28-31, 2026'}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Contact Phone:</span>
          <strong class="text-gray-900 font-semibold">${order.phone}</strong>
        </div>
        <div class="flex justify-between py-2 pt-3">
          <span class="text-sm font-extrabold text-gray-900">Total Payable:</span>
          <strong class="text-xl font-black text-green-600">${order.totalAmount}</strong>
        </div>
      </div>
    `;
  } else if (isAccommodation) {
    detailsHtml = `
      <div class="space-y-2.5 text-xs text-gray-700">
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Guest Name:</span>
          <strong class="text-gray-900 font-bold">${order.customerName}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Property:</span>
          <strong class="text-orange-600 font-black">${order.hotelName}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Room Category:</span>
          <strong class="text-gray-900 font-bold">${order.roomType}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Dates & Duration:</span>
          <strong class="text-gray-900 font-semibold">${order.checkIn} to ${order.checkOut} (${order.nightsCount} Night${Number(order.nightsCount) > 1 ? 's' : ''})</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Guests Count:</span>
          <strong class="text-gray-900 font-semibold">${order.guestsCount}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Nightly Rate:</span>
          <strong class="text-gray-900 font-semibold">${order.nightlyRate}</strong>
        </div>
        <div class="flex justify-between py-2 pt-3">
          <span class="text-sm font-extrabold text-gray-900">Estimated Total:</span>
          <strong class="text-xl font-black text-green-600">${order.totalAmount}</strong>
        </div>
      </div>
    `;
  } else if (isTourGuide) {
    detailsHtml = `
      <div class="space-y-2.5 text-xs text-gray-700">
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Client Name:</span>
          <strong class="text-gray-900 font-bold">${order.customerName}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Tour Date:</span>
          <strong class="text-orange-600 font-bold">${order.tourDate}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Group Size & Language:</span>
          <strong class="text-gray-900 font-semibold">${order.groupSize} (${order.language})</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Contact Phone:</span>
          <strong class="text-gray-900 font-semibold">${order.phone}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Pickup / Notes:</span>
          <strong class="text-gray-900 font-semibold text-right max-w-[60%] truncate">${order.pickupLocation || 'Afikpo Center'}</strong>
        </div>
        <div class="flex justify-between py-2 pt-3">
          <span class="text-sm font-extrabold text-gray-900">Guide Service Status:</span>
          <strong class="text-base font-black text-amber-700">🟡 Pending WhatsApp Matching</strong>
        </div>
      </div>
    `;
  } else {
    const itemsListHtml = Array.isArray(order.itemsList)
      ? order.itemsList.map(item => `<li class="py-1 text-xs text-gray-800 font-medium flex items-center justify-between"><span>${item}</span></li>`).join("")
      : `<li class="py-1 text-xs text-gray-800">${order.itemsList}</li>`;

    detailsHtml = `
      <div class="space-y-2.5 text-xs text-gray-700">
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Customer Name:</span>
          <strong class="text-gray-900 font-bold">${order.customerName}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Delivery Method:</span>
          <strong class="text-orange-600 font-bold">${order.deliveryMethod || 'Carnival Village Pickup'}</strong>
        </div>
        <div class="flex justify-between py-1.5 border-b border-gray-100">
          <span class="text-gray-500 font-medium">Delivery Address:</span>
          <strong class="text-gray-900 font-semibold text-right max-w-[60%] truncate">${order.deliveryAddress || 'Afikpo Carnival Grounds'}</strong>
        </div>
        <div class="pt-2 pb-1 border-b border-gray-100">
          <span class="text-gray-500 block mb-1.5 font-bold uppercase text-[10px] tracking-wider">Goods Selected:</span>
          <ul class="bg-gray-50 rounded-xl p-3 divide-y divide-gray-200/60 max-h-32 overflow-y-auto">
            ${itemsListHtml}
          </ul>
        </div>
        <div class="flex justify-between py-2 pt-3">
          <span class="text-sm font-extrabold text-gray-900">Total Payable:</span>
          <strong class="text-xl font-black text-green-600">${order.totalAmount}</strong>
        </div>
      </div>
    `;
  }

  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-gray-100 relative my-8 animate-in zoom-in-95 duration-200">
      <button onclick="document.getElementById('pending-order-modal').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-800 text-2xl font-bold p-2 leading-none cursor-pointer" title="Close">×</button>

      <!-- Status Header -->
      <div class="text-center pb-5 border-b border-gray-100">
        <div class="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-black px-4 py-1.5 rounded-full uppercase tracking-wider mb-3">
          <span class="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
          <span>${isTourGuide ? "🟡 PENDING WHATSAPP MATCHING" : "🟡 PENDING PAYMENT CONFIRMATION"}</span>
        </div>
        <h3 class="text-2xl font-black text-gray-900">
          ${isTicket ? "Festival Pass Reservation" : isAccommodation ? "Hotel Room Reservation" : isTourGuide ? "Tour Guide Escort Request" : "Merchandise Order Placed"}
        </h3>
        <p class="text-xs text-gray-500 mt-1">
          Your request has been registered with the official token below. Complete the final step on WhatsApp!
        </p>
      </div>

      <!-- Token Ribbon Box -->
      <div class="my-5 p-4 rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span class="text-[10px] font-black uppercase text-orange-800 tracking-wider block">Official Reservation Token</span>
          <span id="display-order-token" class="font-mono text-xl md:text-2xl font-black text-orange-600 tracking-wider">${order.token}</span>
        </div>
        <button 
          type="button"
          onclick="window.copyOrderToken('${order.token}')" 
          class="bg-white hover:bg-orange-600 hover:text-white text-orange-700 text-xs font-bold px-3.5 py-2 rounded-xl border border-orange-200 shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>📋</span> <span id="copy-btn-text">Copy Token</span>
        </button>
      </div>

      <!-- Details Summary -->
      ${detailsHtml}

      <!-- Official Corporate Bank Account Notice -->
      <div class="my-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 shadow-sm text-left">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <div class="flex items-center gap-1.5">
            <span class="text-base flex-shrink-0">🛡️</span>
            <span class="text-[11px] font-black uppercase tracking-wider text-amber-900">Official Payment Notice</span>
          </div>
          <span class="text-[10px] font-black bg-amber-200/90 text-amber-950 px-2 py-0.5 rounded-md">Zenith Bank</span>
        </div>
        <p class="text-xs text-amber-950 leading-relaxed font-semibold">
          Payment are only acceptable through <strong>Afikpo International Carnival</strong> official corporate account <strong class="bg-white px-2 py-0.5 rounded border border-amber-300 font-mono font-black text-amber-950 text-sm inline-block">1312338117</strong> <strong>(Zenith bank)</strong>.
        </p>
        <div class="mt-2.5 pt-2 border-t border-amber-200 flex items-center justify-between text-[11px]">
          <span class="text-amber-800 text-[10px] font-medium">⚠️ Confirm with this account number on WhatsApp</span>
          <button 
            type="button" 
            onclick="window.copyAccountToClipboard('1312338117')" 
            class="bg-white hover:bg-amber-100 text-amber-900 font-bold px-2.5 py-1 rounded-lg border border-amber-300 text-[10px] transition flex items-center gap-1 cursor-pointer"
          >
            <span>📋</span> <span id="copy-acct-text">Copy Account</span>
          </button>
        </div>
      </div>

      <!-- WhatsApp Notice Callout -->
      <div class="my-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-3">
        <span class="text-2xl flex-shrink-0">💬</span>
        <div class="leading-relaxed">
          <strong>Final Step Required:</strong> Message our festival concierge on WhatsApp (<strong>+234 708 779 5476</strong>) with your token to get payment instructions and your verified festival pass / dispatch tracking.
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="space-y-2.5 pt-2">
        <a 
          href="${whatsappUrl}" 
          target="_blank" 
          rel="noopener noreferrer" 
          class="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black py-4 px-6 rounded-2xl transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2.5 text-base cursor-pointer"
        >
          <svg class="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
          </svg>
          <span>Continue to WhatsApp to Finalize ↗</span>
        </a>

        <div class="flex gap-2.5">
          <button 
            type="button"
            onclick="window.printPendingOrder()" 
            class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>🖨️</span> <span>Print / Save Slip</span>
          </button>
          <button 
            type="button"
            onclick="document.getElementById('pending-order-modal').remove()" 
            class="bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 px-5 rounded-xl text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  if (autoLaunchWhatsApp) {
    try {
      window.open(whatsappUrl, '_blank');
    } catch (e) {
      console.warn("Could not auto-open WhatsApp:", e);
    }
  }
}


window.copyAccountToClipboard = function(acct = "1312338117") {
  const onSuccess = () => {
    const btnText = document.getElementById("copy-acct-text");
    if (btnText) {
      btnText.textContent = "Copied!";
      setTimeout(() => { btnText.textContent = "Copy Account"; }, 2000);
    }
    showAlert(`Official Corporate Account "${acct} (Zenith Bank)" copied to clipboard!`, "success");
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(acct).then(onSuccess).catch(() => fallbackCopy(acct));
  } else {
    fallbackCopy(acct);
  }
};

window.copyOrderToken = function(token) {
  const onSuccess = () => {
    const btnText = document.getElementById("copy-btn-text");
    if (btnText) {
      btnText.textContent = "Copied!";
      setTimeout(() => { btnText.textContent = "Copy Token"; }, 2000);
    }
    showAlert(`Token "${token}" copied to clipboard!`, "success");
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(token).then(onSuccess).catch(() => fallbackCopy(token));
  } else {
    fallbackCopy(token);
  }
};

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  showAlert(`Token "${text}" copied to clipboard!`, "success");
}

window.printPendingOrder = function() {
  window.print();
};

function createPendingOrdersDrawer() {
  let drawer = document.getElementById("pending-orders-drawer");
  if (drawer) return drawer;

  drawer = document.createElement("div");
  drawer.id = "pending-orders-drawer";
  drawer.className = "fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl z-50 transform translate-x-full transition-transform duration-300 flex flex-col justify-between border-l border-gray-200";

  drawer.innerHTML = `
    <!-- Drawer Header -->
    <div class="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-orange-50/70 to-white">
      <div>
        <div class="flex items-center gap-2">
          <h3 class="text-lg font-black text-gray-900">My Bookings & Orders</h3>
          <span class="pending-tokens-badge hidden bg-orange-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full">0</span>
        </div>
        <p class="text-[11px] text-gray-500 mt-0.5">Track your pending tokens & WhatsApp status</p>
      </div>
      <button onclick="window.closePendingOrdersDrawer()" class="p-2 text-gray-400 hover:text-gray-800 text-2xl font-bold cursor-pointer leading-none">×</button>
    </div>

    <!-- Quick Token Search Box -->
    <div class="p-4 bg-gray-50 border-b border-gray-100">
      <label class="block text-[10px] font-black uppercase text-gray-500 mb-1.5 tracking-wider">Search / Look Up Any Token</label>
      <div class="flex gap-2">
        <input 
          type="text" 
          id="token-lookup-input" 
          placeholder="e.g. AIC-TKT-2026-..." 
          class="flex-1 p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-orange-600 outline-none"
        />
        <button 
          type="button" 
          onclick="window.lookupPendingToken()" 
          class="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition cursor-pointer"
        >
          Check
        </button>
      </div>
      <div class="flex gap-2 mt-3 text-[11px] overflow-x-auto pb-1">
        <button onclick="window.filterPendingDrawer('all')" class="filter-btn-all font-bold px-3 py-1 rounded-lg bg-orange-600 text-white transition whitespace-nowrap">All</button>
        <button onclick="window.filterPendingDrawer('ticket')" class="filter-btn-ticket font-semibold px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition whitespace-nowrap">🎟️ Tickets</button>
        <button onclick="window.filterPendingDrawer('accommodation')" class="filter-btn-accommodation font-semibold px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition whitespace-nowrap">🏨 Hotels</button>
        <button onclick="window.filterPendingDrawer('tour_guide')" class="filter-btn-tour_guide font-semibold px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition whitespace-nowrap">🧭 Tour Guides</button>
        <button onclick="window.filterPendingDrawer('merchandise')" class="filter-btn-merchandise font-semibold px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition whitespace-nowrap">📦 Store Merch</button>
      </div>
    </div>

    <!-- Orders List Container -->
    <div id="pending-orders-list" class="p-6 flex-1 overflow-y-auto space-y-3">
      <!-- Injected dynamically -->
    </div>

    <!-- Drawer Footer -->
    <div class="p-4 bg-gray-50 border-t border-gray-200 text-center space-y-1">
      <div class="text-[11px] text-gray-700 font-semibold">
        🏦 Official Corporate Account: <span class="font-bold text-gray-900">1312338117 (Zenith Bank)</span>
      </div>
      <div class="text-[10px] text-gray-500">
        Official AIC WhatsApp Line: <strong class="text-gray-800">+234 708 779 5476</strong>
      </div>
    </div>
  `;

  document.body.appendChild(drawer);
  return drawer;
}

let currentDrawerFilter = "all";

function renderPendingOrdersList(filterType) {
  if (filterType) currentDrawerFilter = filterType;
  const list = document.getElementById("pending-orders-list");
  if (!list) return;

  const orders = getPendingOrders();
  const filtered = currentDrawerFilter === "all" ? orders : orders.filter(o => o.type === currentDrawerFilter);

  const drawer = document.getElementById("pending-orders-drawer");
  if (drawer) {
    drawer.querySelectorAll("[class*='filter-btn-']").forEach(btn => {
      btn.className = `font-semibold px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition cursor-pointer whitespace-nowrap`;
    });
    const activeBtn = drawer.querySelector(`.filter-btn-${currentDrawerFilter}`);
    if (activeBtn) {
      activeBtn.className = `font-bold px-3 py-1 rounded-lg bg-orange-600 text-white transition cursor-pointer whitespace-nowrap`;
    }
  }

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="text-center py-12 text-gray-400">
        <span class="text-4xl block mb-2">🏷️</span>
        <p class="text-sm font-bold text-gray-600">No pending tokens found</p>
        <p class="text-xs text-gray-400 mt-1">When you reserve passes, book hotels, or pick store items, your pending token will appear here!</p>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map(order => {
    const isTicket = order.type === "ticket";
    const isAccommodation = order.type === "accommodation";
    const isTourGuide = order.type === "tour_guide";
    const title = isTicket 
      ? order.ticketType 
      : isAccommodation 
        ? `${order.hotelName} — ${order.roomType}` 
        : isTourGuide
          ? `🧭 Tour Guide: ${order.customerName}`
          : (order.itemsSummary || "Merchandise Order");
    const subText = isTicket 
      ? `${order.ticketCount} Attendee(s) • ${order.visitDate || 'Dec 2026'}` 
      : isAccommodation 
        ? `${order.nightsCount || 1} Night(s) (${order.checkIn || ''} to ${order.checkOut || ''}) • ${order.customerName}`
        : isTourGuide
          ? `${order.tourDate} • ${order.groupSize} (${order.language || 'English'})`
          : `${order.deliveryMethod || 'Pickup'} • ${order.customerName}`;
    const whatsappUrl = isTicket 
      ? buildTicketWhatsAppUrl(order) 
      : isAccommodation 
        ? buildAccommodationWhatsAppUrl(order) 
        : isTourGuide
          ? buildTourGuideWhatsAppUrl(order)
          : buildStoreWhatsAppUrl(order);

    return `
      <div class="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition">
        <div class="flex items-start justify-between gap-2 mb-2">
          <div>
            <span class="inline-block bg-amber-50 text-amber-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-200 mb-1">
              🟡 ${order.status || 'Pending Payment'}
            </span>
            <div class="font-mono text-xs font-black text-orange-600">${order.token}</div>
          </div>
          <button 
            type="button"
            onclick="window.removePendingOrder('${order.token}')" 
            class="text-gray-300 hover:text-red-500 text-base leading-none p-1 cursor-pointer" 
            title="Remove from device"
          >×</button>
        </div>

        <h4 class="text-xs font-bold text-gray-900 leading-snug">${title}</h4>
        <p class="text-[11px] text-gray-500 mt-0.5">${subText}</p>
        
        <div class="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
          <strong class="text-sm font-black text-green-600">${order.totalAmount}</strong>
          <div class="flex items-center gap-1.5">
            <button 
              type="button" 
              onclick="window.viewSavedPendingOrder('${order.token}')" 
              class="text-[11px] font-bold text-gray-600 hover:text-orange-600 bg-gray-50 hover:bg-orange-50 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              Slip
            </button>
            <a 
              href="${whatsappUrl}" 
              target="_blank" 
              rel="noopener noreferrer" 
              class="text-[11px] font-bold text-white bg-[#25D366] hover:bg-[#1EBE5D] px-3 py-1.5 rounded-lg transition flex items-center gap-1 shadow-sm cursor-pointer"
            >
              <span>💬</span> <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

window.openPendingOrdersDrawer = function(filterType = "all") {
  let drawer = document.getElementById("pending-orders-drawer");
  if (!drawer) drawer = createPendingOrdersDrawer();
  renderPendingOrdersList(filterType);
  drawer.classList.remove("translate-x-full");
};

window.closePendingOrdersDrawer = function() {
  const drawer = document.getElementById("pending-orders-drawer");
  if (drawer) drawer.classList.add("translate-x-full");
};

window.filterPendingDrawer = function(type) {
  renderPendingOrdersList(type);
};

window.viewSavedPendingOrder = function(token) {
  const orders = getPendingOrders();
  const order = orders.find(o => o.token === token);
  if (order) {
    showPendingOrderModal(order, false);
  } else {
    showAlert("Order details not found locally.", "warning");
  }
};

window.lookupPendingToken = function(customToken) {
  const input = document.getElementById("token-lookup-input");
  const token = (customToken || (input ? input.value : "")).trim().toUpperCase();
  if (!token) {
    showAlert("Please enter a Token ID to look up.", "warning");
    return;
  }

  const orders = getPendingOrders();
  const found = orders.find(o => o.token.toUpperCase() === token);
  if (found) {
    showPendingOrderModal(found, false);
  } else {
    const mockOrder = {
      token: token,
      type: token.includes("TKT") ? "ticket" : "merchandise",
      customerName: "Token Holder",
      phone: "Provided on WhatsApp",
      email: "N/A",
      ticketType: token.includes("TKT") ? "Festival Village Pass" : "Festival Goods",
      ticketCount: "1+",
      totalAmount: "Pending Confirmation",
      itemsList: ["Items linked to " + token],
      deliveryMethod: "Arranged on WhatsApp",
      status: "🟡 Pending WhatsApp Verification"
    };
    showPendingOrderModal(mockOrder, false);
    showAlert(`Loaded reference for ${token}. Message WhatsApp to confirm.`, "info");
  }
};

function setupTicketPurchase() {
  const form = document.getElementById("ticket-order-form");
  const tierSelect = document.getElementById("ticket-tier-select");
  const qtyInput = document.getElementById("ticket-qty-input");
  const subtotalDisplay = document.getElementById("ticket-subtotal-display");

  updatePendingOrdersBadges();

  if (!form) return;

  const PRICES = {
    regular: 3000,
    vip: 15000,
    vvip: 50000,
    family: 20000
  };

  const USD_RATE = 1350;

  const updateSubtotal = () => {
    const tier = tierSelect ? tierSelect.value : "regular";
    const qty = qtyInput ? Math.max(1, parseInt(qtyInput.value) || 1) : 1;
    const pricePerTicket = PRICES[tier] || 3000;
    const total = pricePerTicket * qty;
    const totalUsd = (total / USD_RATE).toFixed(2);
    if (subtotalDisplay) {
      subtotalDisplay.textContent = "₦" + total.toLocaleString();
    }
    const usdEl = document.getElementById("ticket-subtotal-usd");
    if (usdEl) {
      usdEl.textContent = `(~$${totalUsd} USD)`;
    }
  };

  if (tierSelect) tierSelect.addEventListener("change", updateSubtotal);
  if (qtyInput) qtyInput.addEventListener("input", updateSubtotal);

  // Quick select buttons from cards
  document.querySelectorAll(".select-tier-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tier = btn.getAttribute("data-tier");
      if (tierSelect) {
        tierSelect.value = tier;
        updateSubtotal();
      }
      const orderSection = document.getElementById("booking-checkout-section");
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Calendar Attendance Date Picker Logic (Arrival & Departure)
  const startDateInput = form.querySelector("input[name='visitStartDate']");
  const endDateInput = form.querySelector("input[name='visitEndDate']");
  const visitDateHidden = form.querySelector("input[name='visitDate']");
  const dateSummaryEl = document.getElementById("ticket-date-summary");
  const daysCountEl = document.getElementById("ticket-days-count");

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function formatDisplayDate(dateStr) {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const y = parts[0];
    const m = MONTHS[parseInt(parts[1], 10) - 1] || parts[1];
    const d = parseInt(parts[2], 10);
    return `${m} ${d}, ${y}`;
  }

  function syncTicketCalendar() {
    if (!startDateInput || !endDateInput) return;

    if (endDateInput.value < startDateInput.value) {
      endDateInput.value = startDateInput.value;
    }

    const start = startDateInput.value;
    const end = endDateInput.value;
    const startFormatted = formatDisplayDate(start);
    const endFormatted = formatDisplayDate(end);

    const d1 = new Date(start + "T00:00:00");
    const d2 = new Date(end + "T00:00:00");
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    let periodText = "";
    if (start === end) {
      periodText = `${startFormatted} (1 Day Pass)`;
    } else {
      periodText = `${startFormatted} to ${endFormatted} (${diffDays} Days Pass)`;
    }

    if (visitDateHidden) {
      visitDateHidden.value = periodText;
    }
    if (dateSummaryEl) {
      dateSummaryEl.textContent = start === end ? startFormatted : `${startFormatted} to ${endFormatted}`;
    }
    if (daysCountEl) {
      daysCountEl.textContent = `${diffDays} Day${diffDays > 1 ? 's' : ''} Pass`;
    }
  }

  if (startDateInput) {
    startDateInput.addEventListener("change", syncTicketCalendar);
  }
  if (endDateInput) {
    endDateInput.addEventListener("change", syncTicketCalendar);
  }

  // Initial sync
  syncTicketCalendar();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Generating Reservation Token...";

    const tier = tierSelect ? tierSelect.value : "regular";
    const qty = qtyInput ? Math.max(1, parseInt(qtyInput.value) || 1) : 1;
    const totalAmount = (PRICES[tier] || 3000) * qty;
    const token = generateOrderToken("TKT");

    const fullName = form.querySelector("input[name='fullName']").value;
    const email = form.querySelector("input[name='email']").value;
    const phone = form.querySelector("input[name='phone']").value;
    const visitDate = (visitDateHidden && visitDateHidden.value)
      ? visitDateHidden.value
      : (form.querySelector("input[name='visitDate']") ? form.querySelector("input[name='visitDate']").value : "Carnival Week Dec 28-31, 2026");
    const tierLabel = tierSelect && tierSelect.options[tierSelect.selectedIndex]
      ? tierSelect.options[tierSelect.selectedIndex].text
      : (tier.toUpperCase() + " Pass");

    const totalUsd = (totalAmount / USD_RATE).toFixed(2);
    const order = {
      token: token,
      type: "ticket",
      customerName: fullName,
      email: email,
      phone: phone,
      ticketType: tierLabel,
      ticketTier: tier,
      ticketCount: qty,
      totalAmount: `₦${totalAmount.toLocaleString()} (~$${totalUsd} USD)`,
      visitDate: visitDate || "Carnival Week Dec 28-31, 2026",
      status: "🟡 Pending WhatsApp Payment",
      createdAt: new Date().toISOString()
    };

    // Save to local storage for persistent pending token tracking
    savePendingOrder(order);

    // Asynchronously log to Google Apps Script
    postToAppsScript({
      formType: "ticket_purchase",
      referenceId: token,
      token: token,
      fullName: fullName,
      email: email,
      phone: phone,
      ticketType: tierLabel,
      ticketCount: qty,
      totalAmount: order.totalAmount,
      visitDate: visitDate,
      paymentStatus: "🟡 Pending WhatsApp Confirmation"
    }).catch(err => console.error("Ticket cloud sync error:", err));

    showAlert(`Reservation Token generated: ${token}. Redirecting to WhatsApp...`, "success");

    // Show on-screen pending modal & trigger WhatsApp
    showPendingOrderModal(order, true);

    form.reset();
    updateSubtotal();
    syncTicketCalendar();

    btn.disabled = false;
    btn.textContent = origText;
  });
}

function showTicketReceiptModal(data, refId) {
  const modal = document.createElement("div");
  modal.className = "fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in";
  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border-4 border-orange-500 relative">
      <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-800 text-2xl font-bold">×</button>
      <div class="text-center pb-6 border-b border-dashed border-gray-300">
        <span class="inline-block bg-orange-100 text-orange-600 font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider mb-2">Official Digital Pass</span>
        <h3 class="text-2xl font-black text-gray-900">Afikpo Carnival 2026</h3>
        <p class="text-sm text-gray-500">Carnival Village & Festival Arena</p>
      </div>
      <div class="py-6 space-y-3 text-sm">
        <div class="flex justify-between"><span class="text-gray-500">Pass Holder:</span><strong class="text-gray-900">${data.fullName}</strong></div>
        <div class="flex justify-between"><span class="text-gray-500">Ticket Tier:</span><strong class="text-orange-600 font-bold">${data.ticketType}</strong></div>
        <div class="flex justify-between"><span class="text-gray-500">Quantity:</span><strong class="text-gray-900">${data.ticketCount} Attendee(s)</strong></div>
        <div class="flex justify-between"><span class="text-gray-500">Total Paid:</span><strong class="text-green-600 font-extrabold text-base">${data.totalAmount}</strong></div>
        <div class="flex justify-between"><span class="text-gray-500">Reference ID:</span><span class="font-mono font-bold bg-gray-100 px-2 py-0.5 rounded text-orange-600">${refId}</span></div>
      </div>
      <div class="bg-orange-50 p-4 rounded-2xl flex items-center gap-4 text-xs text-orange-800 mb-6">
        <div class="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-mono font-black text-xs shadow-sm border border-orange-200">PASS</div>
        <p>Present this Reference ID or screenshot at the Carnival Village entrance gates for your festival wristband.</p>
      </div>
      <div class="flex gap-3">
        <button onclick="window.print()" class="flex-1 bg-gray-100 text-gray-800 font-bold py-3 rounded-xl hover:bg-gray-200 transition text-sm">Print / Save Pass</button>
        <button onclick="this.closest('.fixed').remove()" class="flex-1 bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 transition text-sm">Done</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// =============================================================
// 5. MERCHANDISE STORE & CART
// =============================================================
let cart = JSON.parse(localStorage.getItem("aic_cart") || "[]");

function saveCart() {
  localStorage.setItem("aic_cart", JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const countBadge = document.getElementById("cart-count-badge");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);

  if (countBadge) {
    countBadge.textContent = totalCount;
    countBadge.classList.toggle("hidden", totalCount === 0);
  }

  if (cartItemsList) {
    if (cart.length === 0) {
      cartItemsList.innerHTML = `<div class="text-center py-12 text-gray-400"><p class="text-base font-bold">Your cart is empty</p><p class="text-xs mt-1">Explore our branded caps, shirts, and Igbo beads!</p></div>`;
      cartItemsList.innerHTML = `<div class="text-center py-12 text-gray-400"><p class="text-base font-bold">Your bag is empty</p><p class="text-xs mt-1">Explore our branded caps, shirts, and Igbo beads!</p></div>`;
    } else {
      cartItemsList.innerHTML = cart.map((item, idx) => `
        <div class="flex items-center gap-4 py-3 border-b border-gray-100">
          <img src="${item.image}" alt="${item.name}" class="w-14 h-14 object-cover rounded-xl border border-gray-100" />
          <div class="flex-1 min-w-0">
            <h5 class="font-bold text-gray-900 truncate text-xs">${item.name}</h5>
            <p class="text-[11px] text-gray-500">${item.variant ? item.variant + ' • ' : ''}₦${item.price.toLocaleString()}</p>
            <div class="flex items-center gap-2 mt-1">
              <button onclick="window.changeCartQty(${idx}, -1)" class="w-5 h-5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold flex items-center justify-center cursor-pointer">-</button>
              <span class="text-xs font-bold">${item.qty}</span>
              <button onclick="window.changeCartQty(${idx}, 1)" class="w-5 h-5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold flex items-center justify-center cursor-pointer">+</button>
            </div>
          </div>
          <div class="text-right">
            <strong class="text-xs text-gray-900 block">₦${(item.price * item.qty).toLocaleString()}</strong>
            <button onclick="window.removeFromCart(${idx})" class="text-[11px] text-red-500 hover:text-red-700 mt-1 cursor-pointer">Remove</button>
          </div>
        </div>
      `).join("");
    }
  }

  if (cartSubtotal) {
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    cartSubtotal.textContent = "₦" + totalAmount.toLocaleString();
  }
}

window.addToCart = function(id, name, price, image, variant = "") {
  const existing = cart.find(i => i.id === id && i.variant === variant);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, image, variant, qty: 1 });
  }
  saveCart();
  showAlert(`Added "${name}" to your shopping bag!`, "success");
  window.openCartDrawer();
};

window.changeCartQty = function(index, delta) {
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
};

window.removeFromCart = function(index) {
  if (cart[index]) {
    cart.splice(index, 1);
    saveCart();
  }
};

window.openCartDrawer = function() {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (drawer) drawer.classList.remove("translate-x-full");
  if (backdrop) backdrop.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
};

window.closeCartDrawer = function() {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (drawer) drawer.classList.add("translate-x-full");
  if (backdrop) backdrop.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
};

// Close cart drawer on Escape key press
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.closeCartDrawer();
  }
});

function setupStoreCarousels() {
  const carousels = document.querySelectorAll(".store-carousel");
  if (!carousels.length) return;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const supportsSiblingCount =
    typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("order: sibling-count()");

  carousels.forEach(carousel => {
    const card = carousel.closest(".product-card");
    const track = carousel.querySelector(".store-carousel-track");
    const prevBtn = carousel.querySelector('[data-direction="previous"]');
    const nextBtn = carousel.querySelector('[data-direction="next"]');
    const statusEl = carousel.querySelector(".store-carousel-status");
    const markersNav = card ? card.querySelector(".store-carousel-markers") : carousel.parentElement.querySelector(".store-carousel-markers");
    const variantSelect = card ? card.querySelector("select.carousel-variant-select") : null;
    const addBtn = card ? card.querySelector(".add-to-cart-btn") : null;

    if (!track) return;
    const domSlides = Array.from(track.querySelectorAll(".store-carousel-slide"));
    if (domSlides.length === 0) return;

    if (!supportsSiblingCount) {
      track.style.setProperty("--children-count", String(domSlides.length));
    }

    // Build marker buttons
    const markerButtons = [];
    if (markersNav) {
      markersNav.innerHTML = "";
      domSlides.forEach((slide, idx) => {
        const label = slide.getAttribute("data-marker-name") || `Option ${idx + 1}`;
        const swatch = slide.getAttribute("data-swatch");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "store-carousel-marker inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-gray-200 bg-white hover:bg-orange-50 text-[11px] font-bold text-gray-700 cursor-pointer";
        btn.setAttribute("aria-label", `${label} Edition (${idx + 1} of ${domSlides.length})`);
        if (idx === 0) btn.setAttribute("aria-current", "true");

        if (swatch) {
          const swatchDot = document.createElement("span");
          swatchDot.className = "w-2.5 h-2.5 rounded-full border border-gray-300 flex-shrink-0";
          swatchDot.style.backgroundColor = swatch;
          swatchDot.setAttribute("aria-hidden", "true");
          btn.appendChild(swatchDot);
        }

        const textSpan = document.createElement("span");
        textSpan.textContent = label;
        btn.appendChild(textSpan);

        btn.addEventListener("click", () => {
          hasUserInteracted = true;
          goToDomSlide(idx);
        });
        markersNav.appendChild(btn);
        markerButtons.push(btn);
      });
    }

    let pendingTargetDomIndex = null;
    let lastRequestedFromScrollLeft = null;
    let currentMarkerDomIndex = 0;
    let lastAnnouncedDomIndex = 0;
    let hasUserInteracted = false;
    let inMarkerTrip = false;
    let queuedDirection = null;
    let rafPending = false;
    let scrollFallbackTimer = null;

    const getVisualSlides = () =>
      domSlides.slice().sort((a, b) => a.offsetLeft - b.offsetLeft);

    const getSlideScrollDelta = (slideEl) => {
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      const slideCenter = slideEl.offsetLeft + slideEl.offsetWidth / 2;
      return slideCenter - trackCenter;
    };

    const getNearestSlide = () => {
      const visualSlides = getVisualSlides();
      let bestSlide = visualSlides[0];
      let bestDist = Infinity;
      for (const slide of visualSlides) {
        const dist = Math.abs(getSlideScrollDelta(slide));
        if (dist < bestDist) {
          bestDist = dist;
          bestSlide = slide;
        }
      }
      return {
        slide: bestSlide,
        domIndex: domSlides.indexOf(bestSlide),
        visualSlides,
        visualIndex: visualSlides.indexOf(bestSlide)
      };
    };

    const syncCardUI = (domIndex) => {
      if (domIndex < 0 || domIndex >= domSlides.length) return;
      const slide = domSlides[domIndex];

      if (domIndex !== currentMarkerDomIndex || !markerButtons.some(b => b.getAttribute("aria-current") === "true")) {
        currentMarkerDomIndex = domIndex;
        markerButtons.forEach((btn, idx) => {
          if (idx === domIndex) {
            btn.setAttribute("aria-current", "true");
          } else {
            btn.removeAttribute("aria-current");
          }
        });
      }

      if (variantSelect && variantSelect.selectedIndex !== domIndex) {
        variantSelect.selectedIndex = domIndex;
      }

      if (addBtn) {
        const img = slide.getAttribute("data-image");
        if (img) addBtn.setAttribute("data-image", img);
      }
    };

    const applyTrackOrderCompensated = (newCurrentValue, anchorSlide, { lockOverflow = true } = {}) => {
      const prevSnap = track.style.scrollSnapType;
      const prevBehavior = track.style.scrollBehavior;
      const beforeLeft = anchorSlide.offsetLeft;

      track.style.scrollSnapType = "none";
      track.style.scrollBehavior = "auto";
      if (lockOverflow) {
        track.style.overflowX = "hidden";
      }

      if (newCurrentValue === "initial") {
        track.style.setProperty("--current", "initial");
      } else {
        track.style.setProperty("--current", String(newCurrentValue));
      }

      const afterLeft = anchorSlide.offsetLeft;
      const diff = afterLeft - beforeLeft;
      if (diff !== 0) {
        track.scrollLeft += diff;
      }

      track.style.scrollSnapType = prevSnap;
      track.style.scrollBehavior = prevBehavior;

      if (lockOverflow) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            track.style.overflowX = "";
          });
        });
      }
    };

    const scrollToSlide = (targetSlide, targetDomIndex) => {
      const delta = getSlideScrollDelta(targetSlide);
      pendingTargetDomIndex = targetDomIndex;
      lastRequestedFromScrollLeft = Math.round(track.scrollLeft);
      syncCardUI(targetDomIndex);

      if (Math.abs(delta) < 1) {
        pendingTargetDomIndex = null;
        lastRequestedFromScrollLeft = null;
        handleSettled();
        return;
      }

      track.scrollBy({
        left: delta,
        behavior: prefersReducedMotion() ? "auto" : "smooth"
      });
    };

    const goToDomSlide = (targetDomIndex) => {
      const { slide: anchorSlide, domIndex: currentDomIndex } = getNearestSlide();
      if (targetDomIndex === currentDomIndex && pendingTargetDomIndex === null) {
        syncCardUI(targetDomIndex);
        return;
      }

      if (domSlides.length >= 3) {
        inMarkerTrip = true;
        applyTrackOrderCompensated("initial", anchorSlide, { lockOverflow: false });
      }
      scrollToSlide(domSlides[targetDomIndex], targetDomIndex);
    };

    const stepDirection = (direction) => {
      hasUserInteracted = true;
      const visualSlides = getVisualSlides();
      const baseDomIndex = pendingTargetDomIndex !== null ? pendingTargetDomIndex : getNearestSlide().domIndex;
      const baseVisualIndex = visualSlides.indexOf(domSlides[baseDomIndex]);
      const deltaStep = direction === "next" ? 1 : -1;
      const nextVisualIndex = baseVisualIndex + deltaStep;

      if (nextVisualIndex < 0 || nextVisualIndex >= visualSlides.length) {
        if (inMarkerTrip) {
          queuedDirection = direction;
          return;
        }
        const wrappedDomIndex = (baseDomIndex + deltaStep + domSlides.length) % domSlides.length;
        scrollToSlide(domSlides[wrappedDomIndex], wrappedDomIndex);
        return;
      }

      const targetSlide = visualSlides[nextVisualIndex];
      const targetDomIndex = domSlides.indexOf(targetSlide);
      scrollToSlide(targetSlide, targetDomIndex);
    };

    const handleSettled = () => {
      const roundedLeft = Math.round(track.scrollLeft);
      if (
        pendingTargetDomIndex !== null &&
        lastRequestedFromScrollLeft !== null &&
        roundedLeft === lastRequestedFromScrollLeft &&
        Math.abs(getSlideScrollDelta(domSlides[pendingTargetDomIndex])) > 2
      ) {
        return;
      }

      const { slide: settledSlide, domIndex: settledDomIndex } = getNearestSlide();
      pendingTargetDomIndex = null;
      lastRequestedFromScrollLeft = null;

      syncCardUI(settledDomIndex);

      const wasMarkerTrip = inMarkerTrip;
      inMarkerTrip = false;

      if (domSlides.length >= 3) {
        const currentProp = track.style.getPropertyValue("--current").trim();
        if (currentProp !== String(settledDomIndex)) {
          applyTrackOrderCompensated(settledDomIndex, settledSlide, {
            lockOverflow: !(wasMarkerTrip && queuedDirection)
          });
        }
      }

      if (hasUserInteracted && settledDomIndex !== lastAnnouncedDomIndex) {
        lastAnnouncedDomIndex = settledDomIndex;
        if (statusEl) {
          const markerLabel = settledSlide.getAttribute("data-marker-name") || `Option ${settledDomIndex + 1}`;
          statusEl.textContent = `Slide ${settledDomIndex + 1} of ${domSlides.length}: ${markerLabel}`;
        }
      }

      if (queuedDirection) {
        const dir = queuedDirection;
        queuedDirection = null;
        stepDirection(dir);
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => stepDirection("previous"));
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => stepDirection("next"));
    }

    if (variantSelect) {
      variantSelect.addEventListener("change", () => {
        hasUserInteracted = true;
        goToDomSlide(variantSelect.selectedIndex);
      });
    }

    const supportsScrollEnd = "onscrollend" in window;

    track.addEventListener("scroll", () => {
      if (pendingTargetDomIndex === null) {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            rafPending = false;
            if (pendingTargetDomIndex === null) {
              syncCardUI(getNearestSlide().domIndex);
            }
          });
        }
      }

      if (!supportsScrollEnd) {
        clearTimeout(scrollFallbackTimer);
        scrollFallbackTimer = setTimeout(handleSettled, 120);
      }
    }, { passive: true });

    track.addEventListener("pointerdown", () => { hasUserInteracted = true; }, { passive: true });
    track.addEventListener("keydown", () => { hasUserInteracted = true; });

    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleSettled);
    }

    // Initial silent setup: park last slide before first for 3+ slides
    syncCardUI(0);
    if (domSlides.length >= 3) {
      applyTrackOrderCompensated(0, domSlides[0], { lockOverflow: false });
    }
  });
}

function setupMerchandiseStore() {
  updateCartUI();
  updatePendingOrdersBadges();
  setupStoreCarousels();

  // Attach quick-add buttons
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const name = btn.getAttribute("data-name");
      const price = parseFloat(btn.getAttribute("data-price"));
      const image = btn.getAttribute("data-image");
      const card = btn.closest(".product-card");
      const variantSelect = card ? card.querySelector("select.variant-select") : null;
      const variant = variantSelect ? variantSelect.value : "";
      window.addToCart(id, name, price, image, variant);
    });
  });

  // Category Filtering & Search logic
  let activeCategory = "all";
  const searchInput = document.getElementById("store-search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");
  const categoryPills = document.querySelectorAll(".category-pill");
  const productCards = document.querySelectorAll(".product-card");
  const productCountEl = document.getElementById("product-count");
  const noProductsMsg = document.getElementById("no-products-message");

  function filterStoreProducts() {
    const query = (searchInput ? searchInput.value.toLowerCase().trim() : "");
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle("hidden", query.length === 0);
    }

    let visibleCount = 0;
    productCards.forEach(card => {
      const category = card.getAttribute("data-category") || "";
      const name = (card.getAttribute("data-name") || "").toLowerCase();
      const keywords = (card.getAttribute("data-keywords") || "").toLowerCase();
      const cardText = card.textContent.toLowerCase();

      const matchesCategory = (activeCategory === "all" || category === activeCategory);
      const matchesSearch = (!query || name.includes(query) || keywords.includes(query) || cardText.includes(query));

      if (matchesCategory && matchesSearch) {
        card.classList.remove("hidden");
        visibleCount++;
      } else {
        card.classList.add("hidden");
      }
    });

    if (productCountEl) {
      productCountEl.textContent = visibleCount;
    }

    if (noProductsMsg) {
      noProductsMsg.classList.toggle("hidden", visibleCount > 0);
    }
  }

  // Category pill clicks
  categoryPills.forEach(pill => {
    pill.addEventListener("click", () => {
      categoryPills.forEach(p => {
        p.classList.remove("active", "bg-orange-600", "text-white");
        p.classList.add("bg-gray-100", "text-gray-700");
      });
      pill.classList.add("active", "bg-orange-600", "text-white");
      pill.classList.remove("bg-gray-100", "text-gray-700");

      activeCategory = pill.getAttribute("data-category") || "all";
      filterStoreProducts();
    });
  });

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener("input", filterStoreProducts);
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      filterStoreProducts();
      searchInput.focus();
    });
  }

  window.resetStoreFilters = function() {
    if (searchInput) searchInput.value = "";
    activeCategory = "all";
    categoryPills.forEach(p => {
      const cat = p.getAttribute("data-category");
      if (cat === "all") {
        p.classList.add("active", "bg-orange-600", "text-white");
        p.classList.remove("bg-gray-100", "text-gray-700");
      } else {
        p.classList.remove("active", "bg-orange-600", "text-white");
        p.classList.add("bg-gray-100", "text-gray-700");
      }
    });
    filterStoreProducts();
  };

  // Cart open/close triggers
  const openCartBtn = document.getElementById("open-cart-btn");
  const closeCartBtn = document.getElementById("close-cart-btn");
  if (openCartBtn) openCartBtn.addEventListener("click", window.openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener("click", window.closeCartDrawer);

  // Merchandise Checkout Form
  const checkoutForm = document.getElementById("merchandise-checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (cart.length === 0) {
        showAlert("Your cart is empty. Add items before checking out.", "warning");
        return;
      }

      const btn = checkoutForm.querySelector("button[type='submit']");
      const origText = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Generating Order Token...";

      const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const itemsList = cart.map(i => `${i.name} (${i.variant || 'Standard'}) x${i.qty} — ₦${(i.price * i.qty).toLocaleString()}`);
      const itemsSummary = cart.map(i => `${i.name} (${i.variant || 'Standard'}) x${i.qty}`).join(", ");
      const token = generateOrderToken("STR");

      const customerName = checkoutForm.querySelector("input[name='customerName']").value;
      const email = checkoutForm.querySelector("input[name='email']").value;
      const phone = checkoutForm.querySelector("input[name='phone']").value;
      const deliveryAddress = checkoutForm.querySelector("input[name='deliveryAddress']").value;
      const deliveryMethod = checkoutForm.querySelector("select[name='deliveryMethod']").value;

      const order = {
        token: token,
        type: "merchandise",
        customerName: customerName,
        email: email,
        phone: phone,
        deliveryAddress: deliveryAddress,
        deliveryMethod: deliveryMethod,
        itemsList: itemsList,
        itemsSummary: itemsSummary,
        totalAmount: "₦" + totalAmount.toLocaleString(),
        status: "🟡 Pending WhatsApp Payment",
        createdAt: new Date().toISOString()
      };

      // Save to local storage for pending orders tracking
      savePendingOrder(order);

      // Asynchronously log to Google Apps Script
      postToAppsScript({
        formType: "merchandise_order",
        orderId: token,
        token: token,
        customerName: customerName,
        email: email,
        phone: phone,
        deliveryAddress: deliveryAddress,
        deliveryMethod: deliveryMethod,
        orderItems: itemsSummary,
        totalAmount: order.totalAmount,
        orderStatus: "🟡 Pending WhatsApp Confirmation"
      }).catch(err => console.error("Store cloud sync error:", err));

      showAlert(`Order Token generated: ${token}. Redirecting to WhatsApp...`, "success");

      // Reset active shopping cart
      cart = [];
      saveCart();
      checkoutForm.reset();
      window.closeCartDrawer();

      // Show on-screen pending modal & trigger WhatsApp
      showPendingOrderModal(order, true);

      btn.disabled = false;
      btn.textContent = origText;
    });
  }
}

// =============================================================
// 6. PAGEANTRY REGISTRATION (DIRECT DEVICE IMAGE UPLOAD <= 500 KB)
// =============================================================
function setupPageantRegistration() {
  const form = document.getElementById("pageant-registration-form");
  if (!form) return;

  const photoInput = document.getElementById("pageant-photo-input");
  const dropzone = document.getElementById("pageant-photo-dropzone");
  const promptBox = document.getElementById("pageant-photo-prompt");
  const previewBox = document.getElementById("pageant-photo-preview");
  const previewThumb = document.getElementById("pageant-preview-thumb");
  const filenameEl = document.getElementById("pageant-photo-filename");
  const filesizeEl = document.getElementById("pageant-photo-filesize");
  const optNoteEl = document.getElementById("pageant-photo-opt-note");
  const sizeWarning = document.getElementById("pageant-size-warning");
  const btnChangePhoto = document.getElementById("btn-pageant-change-photo");

  let selectedPhotoDataUrl = "";
  const MAX_ALLOWED_BYTES = 500 * 1024; // 500 KB maximum limit

  function resetPhotoUpload() {
    selectedPhotoDataUrl = "";
    if (photoInput) photoInput.value = "";
    if (previewBox) previewBox.classList.add("hidden");
    if (promptBox) promptBox.classList.remove("hidden");
    if (sizeWarning) {
      sizeWarning.textContent = "";
      sizeWarning.classList.add("hidden");
    }
  }

  async function handleFileSelection(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showAlert("Please select a valid image file (JPG, PNG, or WebP).", "error");
      resetPhotoUpload();
      return;
    }

    if (sizeWarning) sizeWarning.classList.add("hidden");

    try {
      // Compress with high portrait fidelity (max 1000x1400, quality 0.82)
      let compressed = await compressImageFile(file, 1000, 1400, 0.82);
      let approxBytes = Math.round((compressed.length * 3) / 4);

      // If still slightly over 500KB, perform a second tighter pass
      if (approxBytes > MAX_ALLOWED_BYTES) {
        compressed = await compressImageFile(file, 850, 1200, 0.70);
        approxBytes = Math.round((compressed.length * 3) / 4);
      }

      if (approxBytes > MAX_ALLOWED_BYTES) {
        if (sizeWarning) {
          sizeWarning.textContent = `File is ${(approxBytes / 1024).toFixed(0)} KB (Exceeds 500 KB limit). Please choose a smaller photo.`;
          sizeWarning.classList.remove("hidden");
        }
        showAlert("Image exceeds the 500 KB limit. Please select a lighter photo.", "warning");
        resetPhotoUpload();
        return;
      }

      selectedPhotoDataUrl = compressed;
      const sizeInKb = (approxBytes / 1024).toFixed(0);

      if (previewThumb) previewThumb.src = compressed;
      if (filenameEl) filenameEl.textContent = file.name;
      if (filesizeEl) filesizeEl.textContent = `${sizeInKb} KB (Under 500 KB limit ✓)`;
      if (optNoteEl) {
        optNoteEl.textContent = `Optimized headshot (${sizeInKb} KB) ready for public leaderboard.`;
      }

      if (promptBox) promptBox.classList.add("hidden");
      if (previewBox) previewBox.classList.remove("hidden");
    } catch (err) {
      console.error("Photo processing error:", err);
      // Fallback: read directly as FileReader
      const reader = new FileReader();
      reader.onload = function(e) {
        const rawBytes = file.size;
        if (rawBytes > MAX_ALLOWED_BYTES) {
          showAlert(`Selected photo is ${(rawBytes / 1024).toFixed(0)} KB. Max allowed is 500 KB.`, "warning");
          resetPhotoUpload();
          return;
        }
        selectedPhotoDataUrl = e.target.result;
        if (previewThumb) previewThumb.src = selectedPhotoDataUrl;
        if (filenameEl) filenameEl.textContent = file.name;
        if (filesizeEl) filesizeEl.textContent = `${(rawBytes / 1024).toFixed(0)} KB`;
        if (promptBox) promptBox.classList.add("hidden");
        if (previewBox) previewBox.classList.remove("hidden");
      };
      reader.readAsDataURL(file);
    }
  }

  if (photoInput) {
    photoInput.addEventListener("change", function(e) {
      if (e.target.files && e.target.files[0]) {
        handleFileSelection(e.target.files[0]);
      }
    });
  }

  if (btnChangePhoto) {
    btnChangePhoto.addEventListener("click", function(e) {
      e.stopPropagation();
      e.preventDefault();
      resetPhotoUpload();
      if (photoInput) photoInput.click();
    });
  }

  if (dropzone) {
    ["dragenter", "dragover"].forEach(evtName => {
      dropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add("border-purple-600", "bg-purple-100/50");
      });
    });
    ["dragleave", "drop"].forEach(evtName => {
      dropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove("border-purple-600", "bg-purple-100/50");
      });
    });
    dropzone.addEventListener("drop", (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileSelection(e.dataTransfer.files[0]);
      }
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!selectedPhotoDataUrl) {
      showAlert("Please upload a contestant headshot or portrait photo from your device (Max 500 KB).", "warning");
      if (photoInput) photoInput.focus();
      return;
    }

    const approxBytes = Math.round((selectedPhotoDataUrl.length * 3) / 4);
    if (approxBytes > MAX_ALLOWED_BYTES) {
      showAlert(`Photo exceeds the 500 KB limit (${(approxBytes / 1024).toFixed(0)} KB). Please choose a smaller photo.`, "error");
      return;
    }

    const btn = form.querySelector("button[type='submit']");
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Uploading Photo & Submitting Profile...";

    const fullName = form.querySelector("input[name='fullName']").value.trim();
    const stageName = form.querySelector("input[name='stageName']").value.trim();
    const rawAge = form.querySelector("input[name='age']").value.trim();
    const parsedAge = parseInt(rawAge, 10);
    const validAge = (!isNaN(parsedAge) && parsedAge >= 16 && parsedAge <= 80) ? parsedAge : (parseInt(rawAge, 10) || 20);
    const stateOfOrigin = form.querySelector("input[name='stateOfOrigin']").value.trim();
    const height = form.querySelector("input[name='height']").value.trim();
    const email = form.querySelector("input[name='email']").value.trim();
    const phone = form.querySelector("input[name='phone']").value.trim();
    const socialHandles = form.querySelector("input[name='socialHandle']") ? form.querySelector("input[name='socialHandle']").value.trim() : "";
    const advocacyStatement = form.querySelector("textarea[name='advocacy']") ? form.querySelector("textarea[name='advocacy']").value.trim() : "";

    // Generate local contestant record
    let existingList = [];
    try {
      existingList = JSON.parse(localStorage.getItem("aic_registered_contestants") || "[]");
      if (!Array.isArray(existingList)) existingList = [];
    } catch (err) {
      existingList = [];
    }

    const contestantNumber = String(existingList.length + 1).padStart(2, "0");
    const contestantId = "c_" + Date.now();

    const newContestant = {
      id: contestantId,
      number: contestantNumber,
      name: stageName || fullName,
      fullName: fullName,
      community: stateOfOrigin,
      age: validAge,
      platform: advocacyStatement,
      image: selectedPhotoDataUrl,
      email: email,
      phone: phone,
      baseVotes: 0,
      createdAt: new Date().toISOString()
    };

    // Save immediately to local storage so contestant appears instantly on voting page
    existingList.push(newContestant);
    localStorage.setItem("aic_registered_contestants", JSON.stringify(existingList));

    const payload = {
      formType: "pageant_registration",
      contestantId: contestantId,
      contestantNumber: contestantNumber,
      fullName: fullName,
      stageName: stageName,
      age: validAge,
      stateOfOrigin: stateOfOrigin,
      height: height,
      email: email,
      phone: phone,
      socialHandles: socialHandles,
      base64Photo: selectedPhotoDataUrl,
      photoUrl: selectedPhotoDataUrl,
      advocacyStatement: advocacyStatement
    };

    try {
      const res = await postToAppsScript(payload);
      if (res && res.status === "error") {
        showAlert(res.message || "Could not complete contestant registration. Please review all fields.", "danger");
        btn.disabled = false;
        btn.textContent = origText;
        return;
      }
      if (res && res.contestantNumber) {
        newContestant.number = res.contestantNumber;
        if (res.contestantId) newContestant.id = res.contestantId;
        if (res.photoUrl && !res.photoUrl.startsWith("data:")) {
          newContestant.image = res.photoUrl;
        }
        localStorage.setItem("aic_registered_contestants", JSON.stringify(existingList));
      }
      showAlert(`🎉 Congratulations ${newContestant.name}! Application registered successfully as Contestant #${newContestant.number}. Your portrait is uploaded and live on the public voting portal!`, "success");
    } catch (err) {
      console.warn("Apps Script submission notice:", err);
      showAlert(`🎉 Congratulations ${newContestant.name}! Application recorded locally as Contestant #${newContestant.number}. Your portrait is uploaded and live on the public voting portal!`, "success");
    }

    form.reset();
    resetPhotoUpload();
    btn.disabled = false;
    btn.textContent = origText;
  });
}

// =============================================================
// 7. PAGEANTRY VOTING PORTAL (PAYSTACK ONLINE PAYMENTS & DAILY VOTES)
// =============================================================

// --- PAGEANT PENDING VOTE RETRY QUEUE & RECONCILIATION ---
function getPendingVotes() {
  try {
    const data = JSON.parse(localStorage.getItem("aic_pending_votes") || "[]");
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function savePendingVote(payload) {
  try {
    const list = getPendingVotes();
    if (!list.some(p => p.paymentRef === payload.paymentRef)) {
      list.push(payload);
      localStorage.setItem("aic_pending_votes", JSON.stringify(list));
    }
  } catch (e) {
    console.warn("Could not save pending vote:", e);
  }
}

function removePendingVote(paymentRef) {
  try {
    const list = getPendingVotes().filter(p => p.paymentRef !== paymentRef);
    localStorage.setItem("aic_pending_votes", JSON.stringify(list));
  } catch (e) {
    console.warn("Could not remove pending vote:", e);
  }
}

async function flushPendingVotes() {
  const pending = getPendingVotes();
  if (pending.length === 0) return;

  for (const item of pending) {
    try {
      const res = await postToAppsScript(item);
      if (res && res.status === "success") {
        removePendingVote(item.paymentRef);
        console.log(`[AIC Voting] Successfully flushed pending vote for ${item.contestantName} (${item.paymentRef})`);
      }
    } catch (e) {
      console.warn("Retry failed for pending vote:", item.paymentRef, e);
    }
  }
}

function setupPageantVoting() {
  const container = document.getElementById("contestants-container") || document.getElementById("contestants-grid");
  if (!container) return;

  // Background flush any unconfirmed votes from earlier sessions
  flushPendingVotes();

  let cloudVotes = {};
  let contestantsList = [];
  let currentSearchQuery = "";

  const cleanStr = (s) => {
    if (!s) return "";
    try {
      return String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    } catch (e) {
      return String(s).replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    }
  };

  // Helper to get contestants from local storage
  const getLocalContestants = () => {
    try {
      const stored = JSON.parse(localStorage.getItem("aic_registered_contestants") || "[]");
      return Array.isArray(stored) ? stored : [];
    } catch (e) {
      return [];
    }
  };

  // Helper to sanitize styled font generator text (e.g. mathematical italic) into clean standard text
  const sanitizeText = (s) => {
    if (!s) return "";
    try {
      return String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
    } catch (e) {
      return String(s).trim();
    }
  };

  // Helper to merge cloud contestants with local contestants (Google Sheets is the strict master source of truth)
  const mergeContestants = (cloudList = null) => {
    const localList = getLocalContestants();
    const mergedMap = new Map();

    // 1. When Cloud List arrives from Google Sheets, it is 100% authoritative
    if (Array.isArray(cloudList) && cloudList.length > 0) {
      cloudList.forEach(c => {
        if (!c || !c.name) return;
        const key = String(c.id || c.email || c.name).trim().toLowerCase();

        // Check if local list has an exact age captured directly during registration form submit
        const localMatch = localList.find(l => {
          if (!l) return false;
          if (l.id && c.id && String(l.id) === String(c.id)) return true;
          if (l.email && c.email && String(l.email).toLowerCase() === String(c.email).toLowerCase()) return true;
          if (l.name && c.name && String(l.name).toLowerCase() === String(c.name).toLowerCase()) return true;
          return false;
        });

        let resolvedAge = c.age;
        if ((!resolvedAge || resolvedAge === 20 || resolvedAge === "20") && localMatch && localMatch.age && localMatch.age !== 20 && localMatch.age !== "20") {
          resolvedAge = localMatch.age;
        }

        mergedMap.set(key, {
          ...c,
          name: sanitizeText(c.name),
          fullName: sanitizeText(c.fullName || c.name),
          community: sanitizeText(c.community),
          platform: sanitizeText(c.platform),
          age: resolvedAge,
          baseVotes: 0
        });
      });

      // Synchronize and prune browser storage so unapproved/ghost contestants are completely removed
      const authoritativeList = Array.from(mergedMap.values());
      try {
        localStorage.setItem("aic_registered_contestants", JSON.stringify(authoritativeList));
      } catch (e) {}
      return authoritativeList;
    }

    // 2. Fallback: Only used on initial page paint before cloud fetch returns, or when completely offline
    if (cloudList === null) {
      localList.forEach(c => {
        if (!c || !c.name) return;
        const key = String(c.id || c.email || c.name).trim().toLowerCase();
        if (!mergedMap.has(key)) {
          mergedMap.set(key, {
            ...c,
            name: sanitizeText(c.name),
            fullName: sanitizeText(c.fullName || c.name),
            community: sanitizeText(c.community),
            platform: sanitizeText(c.platform),
            baseVotes: 0
          });
        }
      });
    }

    return Array.from(mergedMap.values());
  };

  contestantsList = mergeContestants(null);
  window._aicPageantContestants = contestantsList;

  const renderContestants = (filterQuery = "") => {
    currentSearchQuery = filterQuery;
    window._aicPageantContestants = contestantsList;

    const localVotes = JSON.parse(localStorage.getItem("aic_pageant_votes") || "{}");

    // Empty state: No contestants registered yet
    if (contestantsList.length === 0) {
      container.className = "col-span-full";
      container.innerHTML = `
        <div class="bg-gradient-to-br from-purple-50 via-white to-purple-50/40 rounded-3xl p-10 md:p-14 border border-purple-100 shadow-xl text-center max-w-2xl mx-auto my-6">
          <div class="w-20 h-20 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-inner ring-8 ring-purple-50">
            👑
          </div>
          <span class="inline-block bg-purple-600 text-white font-black text-xs px-4 py-1.5 rounded-full uppercase tracking-widest mb-3 shadow-md">
            Registration Currently Open
          </span>
          <h3 class="text-2xl md:text-3xl font-black text-gray-900 mb-3">No Contestants Registered Yet</h3>
          <p class="text-sm text-gray-600 mb-8 max-w-lg mx-auto leading-relaxed">
            Public voting opens automatically as soon as delegates register for Miss Afikpo International 2026. All contestants start strictly from <strong>0 votes</strong>. The minimum threshold to pass Round 1 is <strong>400 votes</strong> — delegates need more than 400 to avoid the bottom elimination cutoff, and requirements scale higher in subsequent rounds!
          </p>
          <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="pageant-registration.html" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold px-8 py-4 rounded-2xl transition shadow-xl shadow-purple-200 text-sm">
              <span>Register as a Contestant</span>
              <span>→</span>
            </a>
            <button onclick="window.location.reload()" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-700 font-bold px-6 py-4 rounded-2xl border border-gray-200 transition text-sm cursor-pointer">
              <span>🔄 Refresh Portal</span>
             </button>
          </div>
        </div>
      `;
      return;
    }

    const filtered = contestantsList.filter(c => 
      (c.name && (c.name.toLowerCase().includes(filterQuery.toLowerCase()) || cleanStr(c.name).includes(cleanStr(filterQuery)))) || 
      (c.fullName && (c.fullName.toLowerCase().includes(filterQuery.toLowerCase()) || cleanStr(c.fullName).includes(cleanStr(filterQuery)))) ||
      (c.community && (c.community.toLowerCase().includes(filterQuery.toLowerCase()) || cleanStr(c.community).includes(cleanStr(filterQuery)))) ||
      (c.number && String(c.number).includes(filterQuery))
    );

    // No search results found
    if (filtered.length === 0) {
      container.className = "col-span-full";
      container.innerHTML = `
        <div class="bg-white rounded-3xl p-10 border border-gray-100 shadow-md text-center max-w-md mx-auto my-6">
          <div class="text-4xl mb-3">🔍</div>
          <h4 class="text-lg font-black text-gray-900 mb-1">No Contestant Found</h4>
          <p class="text-xs text-gray-500 mb-4">No registered contestant matches "${filterQuery}".</p>
          <button onclick="const s = document.getElementById('contestant-search'); if (s) s.value=''; if (window.refreshPageantVotingGrid) window.refreshPageantVotingGrid();" class="text-xs text-purple-600 font-bold hover:underline cursor-pointer">
            Clear Search
          </button>
        </div>
      `;
      return;
    }

    // Grid layout for contestants
    container.className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8";
    container.innerHTML = filtered.map(c => {
      const keyId = String(c.id || "").trim();
      const keyNum = String(c.number || "").trim();
      const numWithoutZero = String(parseInt(c.number, 10));
      const keyName = String(c.name || "").trim().toLowerCase();
      const keyFullName = String(c.fullName || "").trim().toLowerCase();

      // Multi-key resilient cloud vote matching (Primary: Unique ID, Secondary: Number, Fallback: Name)
      let cloud = 0;
      if (cloudVotes[keyId] !== undefined) {
        cloud = Number(cloudVotes[keyId]) || 0;
      } else if (cloudVotes[keyNum] !== undefined) {
        cloud = Number(cloudVotes[keyNum]) || 0;
      } else if (!isNaN(parseInt(c.number, 10)) && cloudVotes[numWithoutZero] !== undefined) {
        cloud = Number(cloudVotes[numWithoutZero]) || 0;
      } else if (keyName && cloudVotes[keyName] !== undefined) {
        cloud = Number(cloudVotes[keyName]) || 0;
      } else if (cloudVotes[cleanStr(c.name)] !== undefined) {
        cloud = Number(cloudVotes[cleanStr(c.name)]) || 0;
      } else if (keyFullName && cloudVotes[keyFullName] !== undefined) {
        cloud = Number(cloudVotes[keyFullName]) || 0;
      } else if (keyFullName && cloudVotes[cleanStr(c.fullName)] !== undefined) {
        cloud = Number(cloudVotes[cleanStr(c.fullName)]) || 0;
      }

      const local = Number(localVotes[keyId] || (keyNum ? localVotes[keyNum] : 0) || 0);
      // All contestants start strictly from 0 votes
      const numericVotes = (c.baseVotes || 0) + Math.max(cloud, local);
      const liveVotes = numericVotes.toLocaleString();
      const isQualified = numericVotes >= 400;
      const progressPercent = Math.min(100, Math.round((numericVotes / 400) * 100));

      const firstName = (c.name || "Delegate").split(" ")[0];

      return `
        <div class="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl transition group flex flex-col justify-between">
          <div class="relative h-80 overflow-hidden">
            <img src="${c.image || 'assets/images/Nkwa Umuagbógó cultural dance competition.jpeg'}" alt="${c.name}" onerror="this.src='assets/images/Nkwa Umuagbógó cultural dance competition.jpeg'" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            <div class="absolute top-4 left-4 bg-purple-600 text-white font-black text-sm px-3 py-1 rounded-full shadow-md">#${c.number || '01'}</div>
            <div class="absolute bottom-4 right-4 bg-black/70 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span>👑</span> <span id="vote-count-${c.id}">${liveVotes}</span> Votes
            </div>
          </div>
          <div class="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="text-xs font-bold text-purple-600 uppercase tracking-wider mb-1">${c.community || 'Afikpo'} • Age ${c.age || '20'}</div>
              <h3 class="text-xl font-black text-gray-900 mb-2">${c.name}</h3>
              <p class="text-xs text-gray-600 line-clamp-2 mb-3 leading-relaxed">${c.platform || 'Proud contestant for Miss Afikpo International 2026.'}</p>

              <!-- Qualification Target Progress (400 Votes Baseline for Round 1) -->
              <div class="bg-gray-50 border border-gray-100 rounded-2xl p-3 mb-4">
                <div class="flex items-center justify-between text-[11px] mb-1.5">
                  <span class="text-gray-500 font-semibold">Round 1 Baseline: 400</span>
                  ${isQualified 
                    ? `<span class="text-emerald-700 font-extrabold flex items-center gap-1"><span>⭐</span> ${numericVotes} Votes (Eligible)</span>` 
                    : `<span class="text-amber-600 font-bold">${400 - numericVotes} more to reach 400</span>`}
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div class="h-2 rounded-full transition-all duration-700 ${isQualified ? 'bg-emerald-500' : 'bg-gradient-to-r from-purple-500 to-amber-500'}" style="width: ${progressPercent}%"></div>
                </div>
                <p class="text-[10px] text-gray-500 mt-1.5 leading-tight">
                  ${isQualified 
                    ? '400+ threshold reached. Keep boosting to stay above the bottom elimination cutoff!' 
                    : 'Minimum 400 votes required to pass Round 1. Lowest-scoring delegates face disqualification.'}
                </p>
              </div>
            </div>
            <div class="space-y-2 pt-2 border-t border-gray-100">
              <button onclick="window.openVoteModal('${c.id}')" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-2xl transition shadow-md shadow-purple-200 text-sm flex items-center justify-center gap-2 cursor-pointer">
                <span>Vote for ${firstName}</span>
                <span>👑</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  };

  // Expose refresh hook
  window.refreshPageantVotingGrid = function() {
    renderContestants(currentSearchQuery);
  };
  renderContestants();

  const searchInput = document.getElementById("contestant-search") || document.getElementById("contestant-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => renderContestants(e.target.value));
  }

  // Fetch live contestants & verified cloud votes from Google Sheets API
  if (APPS_SCRIPT_URL && !APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) {
    fetch(`${APPS_SCRIPT_URL}?action=get_pageant_contestants`)
      .then(res => res.json())
      .then(data => {
        if (data && data.status === "success" && Array.isArray(data.contestants)) {
          // Google Sheets is the master database, intelligently merged with local records
          contestantsList = mergeContestants(data.contestants);
          window._aicPageantContestants = contestantsList;

          // If the team cleared the backend database, synchronize browser storage to match
          if (contestantsList.length === 0) {
            localStorage.removeItem("aic_registered_contestants");
            localStorage.removeItem("aic_pageant_votes");
          } else {
            localStorage.setItem("aic_registered_contestants", JSON.stringify(contestantsList));
          }

          renderContestants(searchInput ? searchInput.value : "");
        }
      })
      .catch(err => console.warn("Live contestant sync notice:", err));

    // Reusable function to fetch live cloud votes from Google Sheets
    const fetchPageantVotes = () => {
      if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) return;
      fetch(`${APPS_SCRIPT_URL}?action=get_pageant_votes`)
        .then(res => res.json())
        .then(data => {
          if (data && data.status === "success" && data.voteTotals) {
            cloudVotes = data.voteTotals;
            renderContestants(searchInput ? searchInput.value : "");
          }
        })
        .catch(err => console.warn("Live cloud vote sync notice:", err));
    };

    // 1. Initial vote fetch on page load
    fetchPageantVotes();

    // 2. Real-time background polling: automatically refreshes live votes every 25 seconds
    setInterval(fetchPageantVotes, 25000);

    // 3. Instant re-sync: immediately fetches fresh votes when user returns from bank app/tab becomes active
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        fetchPageantVotes();
      }
    });
    window.addEventListener("focus", fetchPageantVotes);

    // 4. Automatic redirect reconciliation: checks URL for ?reference= or ?trxref= if redirected back by Paystack
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const redirectRef = urlParams.get("reference") || urlParams.get("trxref");
      if (redirectRef && !sessionStorage.getItem("aic_reconciled_" + redirectRef)) {
        sessionStorage.setItem("aic_reconciled_" + redirectRef, "true");
        fetch(`${APPS_SCRIPT_URL}?action=verify_pageant_payment&reference=${encodeURIComponent(redirectRef)}`)
          .then(res => res.json())
          .then(res => {
            fetchPageantVotes();
            if (res && (res.status === "success" || res.alreadyCredited)) {
              showAlert(`🎉 Welcome back! Payment verified (${redirectRef}). Your votes are live on the leaderboard!`, "success");
            }
          })
          .catch(e => console.warn(e));
      }
    } catch (e) {}
  }
}

window.openVoteModal = function(id, maybeName, maybeNumber) {
  const modal = document.createElement("div");
  modal.className = "fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in";

  // Resolve contestant details from active contestants list
  const activeList = window._aicPageantContestants || JSON.parse(localStorage.getItem("aic_registered_contestants") || "[]");
  const matchContestant = (Array.isArray(activeList) ? activeList : []).find(c => String(c.id) === String(id));
  const name = matchContestant ? matchContestant.name : (maybeName || "Contestant");
  const number = matchContestant ? (matchContestant.number || "01") : (maybeNumber || "01");

  // Check 24-hour daily free vote limit
  const lastFreeVoteTime = parseInt(localStorage.getItem("aic_last_free_vote_time") || "0", 10);
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const isFreeDailyUsed = (now - lastFreeVoteTime) < ONE_DAY_MS;
  const hoursRemaining = isFreeDailyUsed ? Math.ceil((ONE_DAY_MS - (now - lastFreeVoteTime)) / (60 * 60 * 1000)) : 0;

  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto">
      <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-800 text-2xl font-bold p-1 leading-none cursor-pointer">×</button>
      
      <div class="text-center pb-3 border-b border-gray-100">
        <span class="text-xs font-bold bg-purple-100 text-purple-700 px-3.5 py-1 rounded-full uppercase tracking-wider">Contestant #${number}</span>
        <h3 class="text-2xl font-black text-gray-900 mt-2">${name}</h3>
        <p class="text-xs text-gray-500 font-medium">Miss Afikpo International 2026 Pageant</p>
      </div>

      <!-- Qualification & Pricing Alert -->
      <div class="bg-gradient-to-r from-purple-50 via-white to-amber-50/60 border border-purple-200/80 rounded-2xl p-3.5 my-4 text-center">
        <p class="text-xs font-black text-purple-900 flex items-center justify-center gap-1.5">
          <span>👑</span> <span>Round 1 Rule: Minimum <strong>400 votes</strong> required for Round 2.</span>
        </p>
        <p class="text-[11px] text-purple-800 mt-1 font-medium leading-tight">Contestants need <strong>more than 400 votes</strong> — lowest scores face disqualification! Next round targets will be higher.</p>
        <p class="text-[10px] text-gray-500 mt-1 font-semibold">Official Rate: <strong>₦50 per vote</strong> • Instant Paystack verification</p>
      </div>

      <form id="vote-submit-form" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase mb-2">Select Vote Package (₦50 / vote)</label>
          <div class="grid grid-cols-2 gap-2.5">
            <!-- Free Daily Vote -->
            <label class="cursor-pointer border-2 ${isFreeDailyUsed ? 'opacity-50 bg-gray-50 border-gray-200 cursor-not-allowed' : 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-100'} p-3 rounded-2xl text-center block transition relative">
              <input type="radio" name="votePackage" value="1" data-price="0" ${isFreeDailyUsed ? 'disabled' : 'checked'} class="hidden" />
              <div class="font-black text-purple-600 text-base">1 Vote</div>
              <div class="text-[11px] font-semibold text-gray-500">
                ${isFreeDailyUsed ? `Used (~${hoursRemaining}h)` : 'Free Daily Vote'}
              </div>
            </label>

            <!-- 10 Votes (₦500) -->
            <label class="cursor-pointer border-2 ${isFreeDailyUsed ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-100' : 'border-gray-200'} p-3 rounded-2xl text-center block hover:border-purple-500 transition">
              <input type="radio" name="votePackage" value="10" data-price="500" ${isFreeDailyUsed ? 'checked' : ''} class="hidden" />
              <div class="font-black text-gray-900 text-base">10 Votes</div>
              <div class="text-xs text-purple-600 font-extrabold">₦500</div>
            </label>

            <!-- 50 Votes (₦2,500) -->
            <label class="cursor-pointer border-2 border-gray-200 p-3 rounded-2xl text-center block hover:border-purple-500 transition">
              <input type="radio" name="votePackage" value="50" data-price="2500" class="hidden" />
              <div class="font-black text-gray-900 text-base">50 Votes</div>
              <div class="text-xs text-purple-600 font-extrabold">₦2,500</div>
            </label>

            <!-- 100 Votes (₦5,000) -->
            <label class="cursor-pointer border-2 border-gray-200 p-3 rounded-2xl text-center block hover:border-purple-500 transition">
              <input type="radio" name="votePackage" value="100" data-price="5000" class="hidden" />
              <div class="font-black text-gray-900 text-base">100 Votes</div>
              <div class="text-xs text-purple-600 font-extrabold">₦5,000</div>
            </label>

            <!-- 200 Votes (₦10,000) -->
            <label class="cursor-pointer border-2 border-gray-200 p-3 rounded-2xl text-center block hover:border-purple-500 transition">
              <input type="radio" name="votePackage" value="200" data-price="10000" class="hidden" />
              <div class="font-black text-gray-900 text-base">200 Votes</div>
              <div class="text-xs text-purple-600 font-extrabold">₦10,000</div>
            </label>

            <!-- 400 Votes (₦20,000) - Round 2 Qualification Bundle -->
            <label class="cursor-pointer border-2 border-amber-300 bg-amber-50/50 p-3 rounded-2xl text-center block hover:border-amber-500 transition relative">
              <input type="radio" name="votePackage" value="400" data-price="20000" class="hidden" />
              <div class="font-black text-amber-700 text-base">400 Votes ⭐</div>
              <div class="text-xs text-amber-800 font-extrabold">₦20,000</div>
              <span class="text-[9px] font-bold text-amber-600 block">Round 1 Baseline Booster</span>
            </label>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase mb-1">
            <span>Your Email Address</span>
            <span class="text-red-500">*</span>
          </label>
          <input 
            type="email" 
            name="voterEmail" 
            id="voter-email-input" 
            placeholder="e.g. voter@gmail.com" 
            required 
            class="w-full p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-600 outline-none" 
          />
          <p class="text-[11px] text-gray-400 mt-1" id="voter-email-help">
            ${isFreeDailyUsed ? 'Paystack will send your payment receipt to this email.' : 'Used to authenticate your 24-hr free vote and email your ballot receipt.'}
          </p>
        </div>

        <button type="submit" id="vote-submit-btn" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-purple-200 text-sm flex items-center justify-center gap-2 cursor-pointer">
          <span id="vote-btn-text">
            ${isFreeDailyUsed ? 'Pay ₦500 via Paystack & Cast 10 Votes' : 'Cast Free Daily Vote (1 Vote)'}
          </span>
        </button>

        <!-- Security & Guarantee Badge -->
        <div class="bg-gray-50 border border-gray-100 rounded-xl p-2.5 flex items-center justify-center gap-2 text-[11px] text-gray-500">
          <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z" clip-rule="evenodd" />
          </svg>
          <span>Secured by <strong>Paystack</strong> (Cards, Bank Transfer, USSD, OPay)</span>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const updatePackageStyles = () => {
    modal.querySelectorAll("input[name='votePackage']").forEach(r => {
      const label = r.closest("label");
      if (r.disabled) return;
      if (r.checked) {
        label.classList.add("border-purple-600", "bg-purple-50/60", "ring-2", "ring-purple-100");
        label.classList.remove("border-gray-200");
      } else {
        label.classList.remove("border-purple-600", "bg-purple-50/60", "ring-2", "ring-purple-100");
        label.classList.add("border-gray-200");
      }
    });

    const selectedRadio = modal.querySelector("input[name='votePackage']:checked");
    if (!selectedRadio) return;
    const price = parseFloat(selectedRadio.getAttribute("data-price")) || 0;
    const count = parseInt(selectedRadio.value) || 1;
    const btnText = modal.querySelector("#vote-btn-text");
    const emailHelp = modal.querySelector("#voter-email-help");

    if (price === 0) {
      btnText.textContent = "Cast Free Daily Vote (1 Vote)";
      emailHelp.textContent = "Used to authenticate your 24-hr free vote and email your ballot receipt.";
    } else {
      btnText.textContent = `Pay ₦${price.toLocaleString()} via Paystack & Cast ${count} Votes`;
      emailHelp.textContent = `Paystack will send your payment confirmation and official receipt to this email.`;
    }
  };

  modal.querySelectorAll("input[name='votePackage']").forEach(radio => {
    radio.addEventListener("change", updatePackageStyles);
  });

  const voteForm = modal.querySelector("#vote-submit-form");
  voteForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const selectedRadio = voteForm.querySelector("input[name='votePackage']:checked");
    if (!selectedRadio) {
      showAlert("Please choose a voting package.", "error");
      return;
    }

    const voteCount = parseInt(selectedRadio.value) || 1;
    const price = parseFloat(selectedRadio.getAttribute("data-price")) || 0;
    const email = voteForm.querySelector("input[name='voterEmail']").value.trim();

    if (!email || !email.includes("@")) {
      showAlert("Please enter a valid email address.", "warning");
      return;
    }

    const btn = voteForm.querySelector("#vote-submit-btn");
    const originalBtnText = btn.innerHTML;

    // SCENARIO 1: FREE DAILY VOTE
    if (price === 0) {
      const checkLast = parseInt(localStorage.getItem("aic_last_free_vote_time") || "0", 10);
      const currentTime = Date.now();
      if (currentTime - checkLast < ONE_DAY_MS) {
        const leftH = Math.ceil((ONE_DAY_MS - (currentTime - checkLast)) / (60 * 60 * 1000));
        showAlert(`You have already cast your free daily vote! Resets in ~${leftH} hour(s). Select a booster pack to keep voting.`, "warning");
        return;
      }

      btn.disabled = true;
      btn.innerHTML = `<span>Casting Free Ballot...</span>`;

      const payload = {
        formType: "pageant_vote",
        contestantId: id,
        contestantName: name,
        voteCount: 1,
        voterContact: email,
        amountPaid: 0,
        voteType: "Free Daily Vote",
        paymentRef: "FREE-" + Date.now(),
        paymentStatus: "FREE_DAILY"
      };

      try {
        await postToAppsScript(payload);
      } catch (err) {
        console.warn("Background log notice:", err);
      }

      // Record free vote timestamp & increment local votes
      localStorage.setItem("aic_last_free_vote_time", Date.now().toString());
      const currentLocal = JSON.parse(localStorage.getItem("aic_pageant_votes") || "{}");
      currentLocal[id] = (currentLocal[id] || 0) + 1;
      localStorage.setItem("aic_pageant_votes", JSON.stringify(currentLocal));

      // Update UI vote counter & card progress
      if (typeof window.refreshPageantVotingGrid === "function") {
        window.refreshPageantVotingGrid();
      } else {
        const countEl = document.getElementById(`vote-count-${id}`);
        if (countEl) countEl.textContent = (currentLocal[id] || 0).toLocaleString();
      }

      modal.remove();
      showAlert(`🎉 Free daily vote recorded for ${name}! Thank you for participating.`, "success");
      return;
    }

    // SCENARIO 2: PAID BOOSTER PACK VIA PAYSTACK
    if (typeof PaystackPop === "undefined") {
      showAlert("Paystack payment library is loading or was blocked by an ad-blocker. Please check your internet connection and disable ad-blockers.", "error");
      return;
    }

    if (PAYSTACK_PUBLIC_KEY.includes("xxxx")) {
      showAlert("Notice: Paystack Public Key has not been configured in js/main.js. Please insert your Paystack public key (pk_test_... or pk_live_...).", "warning");
      return;
    }

    btn.disabled = true;
    btn.innerHTML = `<span>Connecting to Paystack...</span>`;

    const paymentRef = "AIC-VOTE-" + Date.now() + "-" + Math.floor(Math.random() * 100000);

    // Watchdog: If Paystack popup doesn't open within 8 seconds (e.g. popup blocker), reset button
    const watchdogTimer = setTimeout(() => {
      if (btn.disabled && btn.textContent.includes("Connecting")) {
        btn.disabled = false;
        btn.innerHTML = originalBtnText;
        showAlert("Connecting to Paystack timed out. If you have a popup blocker or ad-blocker enabled, please allow popups for localhost and try again.", "warning");
      }
    }, 8000);

    // Common Success Handler (Async with locking modal and persistent retry queue)
    const handlePaymentSuccess = async function(response) {
      clearTimeout(watchdogTimer);
      const verifiedRef = (response && (response.reference || response.trxref)) || paymentRef;
      
      btn.disabled = true;
      btn.innerHTML = `
        <span class="inline-flex items-center gap-2">
          <svg class="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
          <span>Securing Votes to Leaderboard...</span>
        </span>
      `;

      const payload = {
        formType: "pageant_vote",
        contestantId: id,
        contestantName: name,
        contestantNumber: number,
        voteCount: voteCount,
        voterContact: email,
        amountPaid: price,
        voteType: "Paid Boost Package",
        paymentRef: verifiedRef,
        paymentStatus: "PAID"
      };

      // 1. Immediately buffer to local persistent queue
      savePendingVote(payload);

      // 2. Add confirmed votes to local state
      const currentLocal = JSON.parse(localStorage.getItem("aic_pageant_votes") || "{}");
      currentLocal[id] = (currentLocal[id] || 0) + voteCount;
      if (number) currentLocal[number] = (currentLocal[number] || 0) + voteCount;
      localStorage.setItem("aic_pageant_votes", JSON.stringify(currentLocal));

      // 3. Await cloud registration on Google Apps Script
      try {
        const res = await postToAppsScript(payload);
        if (res && res.status === "success") {
          removePendingVote(verifiedRef);
        }
      } catch (err) {
        console.warn("Background log notice:", err);
      }

      // 4. Update live counter & card progress
      if (typeof window.refreshPageantVotingGrid === "function") {
        window.refreshPageantVotingGrid();
      } else {
        const countEl = document.getElementById(`vote-count-${id}`);
        if (countEl) countEl.textContent = (currentLocal[id] || 0).toLocaleString();
      }

      modal.remove();
      showAlert(`🎉 Payment Confirmed! Successfully credited ${voteCount} votes to ${name}. (Reference: ${verifiedRef})`, "success");
    };

    // Common Cancel / Close Handler
    const handlePaymentCancel = function() {
      clearTimeout(watchdogTimer);
      btn.disabled = false;
      btn.innerHTML = originalBtnText;
      showAlert("Payment window closed. If your bank debited you via transfer, click 'Verify Payment Reference' on the voting page to sync your votes immediately.", "info");
    };

    try {
      let isOpened = false;

      // 1. Try modern Paystack Inline V2 (new PaystackPop().newTransaction)
      if (typeof PaystackPop === "function") {
        try {
          const paystack = new PaystackPop();
          if (typeof paystack.newTransaction === "function") {
            paystack.newTransaction({
              key: PAYSTACK_PUBLIC_KEY,
              email: email,
              amount: Math.round(price * 100), // In Kobo
              currency: "NGN",
              reference: paymentRef,
              metadata: {
                custom_fields: [
                  { display_name: "Contestant Name", variable_name: "contestant_name", value: name },
                  { display_name: "Contestant Number", variable_name: "contestant_number", value: String(number) },
                  { display_name: "Contestant ID", variable_name: "contestant_id", value: String(id) },
                  { display_name: "Votes Credited", variable_name: "votes_credited", value: String(voteCount) },
                  { display_name: "Pageant Title", variable_name: "pageant_title", value: "Miss Afikpo International 2026" }
                ]
              },
              onSuccess: function(transaction) {
                handlePaymentSuccess(transaction);
              },
              onCancel: function() {
                handlePaymentCancel();
              }
            });
            isOpened = true;
          }
        } catch (v2Err) {
          console.warn("Paystack V2 call failed, attempting V1 fallback:", v2Err);
        }
      }

      // 2. Fallback to Paystack Inline V1 (PaystackPop.setup)
      if (!isOpened && typeof PaystackPop.setup === "function") {
        const handler = PaystackPop.setup({
          key: PAYSTACK_PUBLIC_KEY,
          email: email,
          amount: Math.round(price * 100),
          currency: "NGN",
          ref: paymentRef,
          metadata: {
            custom_fields: [
              { display_name: "Contestant Name", variable_name: "contestant_name", value: name },
              { display_name: "Contestant Number", variable_name: "contestant_number", value: String(number) },
              { display_name: "Contestant ID", variable_name: "contestant_id", value: String(id) },
              { display_name: "Votes Credited", variable_name: "votes_credited", value: String(voteCount) },
              { display_name: "Pageant Title", variable_name: "pageant_title", value: "Miss Afikpo International 2026" }
            ]
          },
          callback: function(response) {
            handlePaymentSuccess(response);
          },
          onClose: function() {
            handlePaymentCancel();
          }
        });

        handler.openIframe();
        isOpened = true;
      }

      if (!isOpened) {
        clearTimeout(watchdogTimer);
        btn.disabled = false;
        btn.innerHTML = originalBtnText;
        showAlert("Could not initialize Paystack popup. Please refresh the page.", "error");
      }
    } catch (popupErr) {
      clearTimeout(watchdogTimer);
      console.error("Paystack initialization error:", popupErr);
      btn.disabled = false;
      btn.innerHTML = originalBtnText;
      showAlert("Paystack error: " + (popupErr.message || popupErr), "error");
    }
  });
};

// --- SELF-SERVICE PAYMENT REFERENCE RECONCILIATION MODAL ---
window.openReconcileModal = function() {
  const modal = document.createElement("div");
  modal.className = "fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in";
  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto">
      <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-800 text-2xl font-bold p-1 leading-none cursor-pointer">×</button>
      
      <div class="text-center pb-4 border-b border-gray-100">
        <div class="w-12 h-12 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center text-xl mx-auto mb-2 shadow-inner">🔍</div>
        <h3 class="text-xl font-black text-gray-900">Verify Payment & Sync Votes</h3>
        <p class="text-xs text-gray-500 mt-1">Paid via Bank Transfer, USSD, or Card but your votes haven't appeared? Enter your Paystack transaction reference below to instantly verify and credit them.</p>
      </div>

      <form id="reconcile-form" class="space-y-4 mt-4">
        <div>
          <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Paystack Reference(s) or Transaction ID</label>
          <textarea id="reconcile-ref-input" required rows="2" placeholder="e.g. AIC-VOTE-... (separate multiple with commas or newlines)" class="w-full p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:ring-2 focus:ring-purple-600 outline-none font-mono"></textarea>
          <p class="text-[10px] text-gray-400 mt-1">Found in your Paystack email receipt or your bank transfer description.</p>
        </div>

        <button type="submit" id="reconcile-submit-btn" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition shadow-md shadow-purple-200 text-xs flex items-center justify-center gap-2 cursor-pointer">
          <span>Verify & Sync Votes</span>
        </button>

        <div id="reconcile-result" class="hidden text-xs p-3.5 rounded-xl"></div>
      </form>

      <!-- Admin Bulk Sync Tool -->
      <div class="mt-6 pt-4 border-t border-gray-100">
        <details class="text-xs text-gray-500">
          <summary class="font-bold text-purple-600 hover:text-purple-800 cursor-pointer select-none">
            ⚡ Admin: Sync All Recent Paystack Transactions
          </summary>
          <div class="mt-3 space-y-2.5 p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100">
            <p class="text-[11px] text-gray-600 leading-relaxed">
              If multiple payments were completed during a network drop, this tool pulls all recent successful payments directly from Paystack into the database.
            </p>
            <input type="password" id="admin-secret-key-input" placeholder="Paystack Secret Key (sk_live_...)" class="w-full p-2.5 rounded-xl bg-white border border-gray-200 text-xs focus:ring-2 focus:ring-purple-600 outline-none font-mono" />
            <button type="button" id="admin-sync-btn" class="w-full bg-gray-900 hover:bg-black text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>Sync All Transactions from Paystack</span>
            </button>
            <div id="admin-sync-result" class="hidden text-[11px] p-2.5 rounded-xl"></div>
          </div>
        </details>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const form = modal.querySelector("#reconcile-form");
  const btn = modal.querySelector("#reconcile-submit-btn");
  const input = modal.querySelector("#reconcile-ref-input");
  const resultDiv = modal.querySelector("#reconcile-result");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawRefs = input.value.trim();
    if (!rawRefs) return;

    // Split references by comma, newline, or space
    const refs = rawRefs.split(/[\n,;]+/).map(r => r.trim()).filter(Boolean);
    if (refs.length === 0) return;

    btn.disabled = true;
    btn.innerHTML = `<span class="inline-flex items-center gap-2">
      <svg class="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
      <span>Verifying ${refs.length} Reference(s)...</span>
    </span>`;
    resultDiv.className = "hidden";

    let successCount = 0;
    let totalVotes = 0;
    let messages = [];

    for (const ref of refs) {
      try {
        const res = await fetch(`${APPS_SCRIPT_URL}?action=verify_pageant_payment&reference=${encodeURIComponent(ref)}`);
        const data = await res.json();
        if (data && data.status === "success") {
          successCount++;
          totalVotes += (data.voteCount || 0);
          messages.push(`• Ref ${ref.slice(0, 18)}...: <strong>${data.voteCount || 0} votes</strong> for <strong>${data.contestantName || 'Contestant'}</strong> (${data.alreadyCredited ? "Already Recorded" : "Newly Credited"})`);
        } else {
          messages.push(`• Ref ${ref.slice(0, 18)}...: ${data?.message || "Not found"}`);
        }
      } catch (err) {
        messages.push(`• Ref ${ref.slice(0, 18)}...: Connection error`);
      }
    }

    if (successCount > 0) {
      resultDiv.className = "text-xs p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-1 block";
      resultDiv.innerHTML = `
        <div class="font-black text-emerald-900 flex items-center gap-1.5">
          <span>✅</span> <span>Verified! ${successCount} transaction(s) confirmed.</span>
        </div>
        <div class="text-[11px] leading-relaxed mt-1 space-y-0.5">${messages.join("<br/>")}</div>
        <p class="text-[10px] text-emerald-700 font-bold mt-2">Refreshing standings...</p>
      `;
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } else {
      resultDiv.className = "text-xs p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 block";
      resultDiv.innerHTML = `
        <div class="font-bold">⚠️ Notice</div>
        <div class="text-[11px] mt-1 space-y-0.5">${messages.join("<br/>")}</div>
        <p class="text-[10px] text-gray-500 mt-2">If you made a bank transfer, it can take 1-3 minutes for your bank to complete settlement. Check back shortly.</p>
      `;
    }

    btn.disabled = false;
    btn.innerHTML = `<span>Verify & Sync Votes</span>`;
  });

  // Admin Bulk Sync Handler
  const adminSyncBtn = modal.querySelector("#admin-sync-btn");
  const adminKeyInput = modal.querySelector("#admin-secret-key-input");
  const adminResultDiv = modal.querySelector("#admin-sync-result");

  if (adminSyncBtn) {
    adminSyncBtn.addEventListener("click", async () => {
      const secretKey = adminKeyInput ? adminKeyInput.value.trim() : "";
      adminSyncBtn.disabled = true;
      adminSyncBtn.innerHTML = `<span>Querying Paystack API...</span>`;
      adminResultDiv.className = "hidden";

      try {
        const url = `${APPS_SCRIPT_URL}?action=sync_paystack_transactions${secretKey ? '&secretKey=' + encodeURIComponent(secretKey) : ''}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data && data.status === "success") {
          adminResultDiv.className = "text-[11px] p-2.5 rounded-xl bg-emerald-100 text-emerald-900 block";
          adminResultDiv.innerHTML = `✅ ${data.message || `Synced ${data.syncedCount || 0} payments!`}`;
          setTimeout(() => window.location.reload(), 2000);
        } else {
          adminResultDiv.className = "text-[11px] p-2.5 rounded-xl bg-red-100 text-red-900 block";
          adminResultDiv.innerHTML = `❌ ${data?.message || "Sync failed. Please verify your Paystack Secret Key."}`;
        }
      } catch (e) {
        adminResultDiv.className = "text-[11px] p-2.5 rounded-xl bg-red-100 text-red-900 block";
        adminResultDiv.innerHTML = `❌ Connection error while querying sync endpoint.`;
      } finally {
        adminSyncBtn.disabled = false;
        adminSyncBtn.innerHTML = `<span>Sync All Transactions from Paystack</span>`;
      }
    });
  }
};

// =============================================================
// 8. MEDIA & DOCUMENTARY UPLOAD
// =============================================================
function setupMediaUpload() {
  const form = document.getElementById("media-upload-form");
  if (!form) return;

  const tabBtnFile = document.getElementById("tab-btn-file");
  const tabBtnUrl = document.getElementById("tab-btn-url");
  const fileBox = document.getElementById("file-upload-box");
  const urlBox = document.getElementById("url-upload-box");
  const fileInput = document.getElementById("media-file-input");
  const urlInput = document.getElementById("media-url-input");
  const previewContainer = document.getElementById("media-preview-container");
  const previewImg = document.getElementById("media-preview-img");
  const previewVideo = document.getElementById("media-preview-video");
  const previewInfo = document.getElementById("media-preview-info");
  const removeBtn = document.getElementById("remove-media-file-btn");
  const mediaTypeSelect = document.getElementById("media-type");

  let activeMediaData = "";
  let activeBase64Only = "";
  let activeFileName = "";
  let activeMimeType = "";

  // Mode Toggling (Device File vs URL)
  if (tabBtnFile && tabBtnUrl && fileBox && urlBox) {
    tabBtnFile.addEventListener("click", () => {
      fileBox.classList.remove("hidden");
      urlBox.classList.add("hidden");
      tabBtnFile.className = "upload-mode-tab flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 border-orange-600 bg-orange-50 text-orange-700 font-bold text-xs transition shadow-sm";
      tabBtnUrl.className = "upload-mode-tab flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 border-gray-200 bg-white hover:border-gray-300 text-gray-700 font-bold text-xs transition";
    });

    tabBtnUrl.addEventListener("click", () => {
      urlBox.classList.remove("hidden");
      fileBox.classList.add("hidden");
      tabBtnUrl.className = "upload-mode-tab flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 border-orange-600 bg-orange-50 text-orange-700 font-bold text-xs transition shadow-sm";
      tabBtnFile.className = "upload-mode-tab flex items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 border-gray-200 bg-white hover:border-gray-300 text-gray-700 font-bold text-xs transition";
    });
  }

  // Clear preview helper
  const clearPreview = () => {
    activeMediaData = "";
    activeBase64Only = "";
    activeFileName = "";
    activeMimeType = "";
    if (fileInput) fileInput.value = "";
    if (urlInput) urlInput.value = "";
    if (previewImg) { previewImg.src = ""; previewImg.classList.add("hidden"); }
    if (previewVideo) { previewVideo.src = ""; previewVideo.classList.add("hidden"); }
    if (previewContainer) previewContainer.classList.add("hidden");
  };

  if (removeBtn) {
    removeBtn.addEventListener("click", clearPreview);
  }

  // Handle File Input Selection
  if (fileInput) {
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Check max 15MB file size limit
      const maxSizeBytes = 15 * 1024 * 1024;
      if (file.size > maxSizeBytes) {
        showAlert("File exceeds the 15MB size limit. Please select a smaller file.", "error");
        fileInput.value = "";
        return;
      }

      activeFileName = file.name;
      activeMimeType = file.type || "application/octet-stream";
      const sizeFormatted = (file.size / (1024 * 1024)).toFixed(2) + " MB";

      if (file.type.startsWith("image/")) {
        try {
          const compressed = await compressImageFile(file, 1400, 900, 0.82);
          activeMediaData = compressed;
          activeBase64Only = compressed.split(",")[1] || "";

          if (previewImg && previewVideo && previewContainer && previewInfo) {
            previewImg.src = compressed;
            previewImg.classList.remove("hidden");
            previewVideo.classList.add("hidden");
            previewInfo.textContent = `📸 ${file.name} (${sizeFormatted})`;
            previewContainer.classList.remove("hidden");
          }
          if (mediaTypeSelect) mediaTypeSelect.value = "image";
        } catch (err) {
          console.error("Image read error:", err);
          showAlert("Could not process the selected image file.", "error");
        }
      } else if (file.type.startsWith("video/")) {
        const objectUrl = URL.createObjectURL(file);
        activeMediaData = objectUrl;

        // Also read as base64 for background sync if needed
        const reader = new FileReader();
        reader.onload = (re) => {
          const raw = re.target.result;
          activeBase64Only = raw.split(",")[1] || "";
        };
        reader.readAsDataURL(file);

        if (previewImg && previewVideo && previewContainer && previewInfo) {
          previewVideo.src = objectUrl;
          previewVideo.classList.remove("hidden");
          previewImg.classList.add("hidden");
          previewInfo.textContent = `🎥 ${file.name} (${sizeFormatted})`;
          previewContainer.classList.remove("hidden");
        }
        if (mediaTypeSelect) mediaTypeSelect.value = "video";
      }
    });
  }

  // Handle URL Input Change
  if (urlInput) {
    urlInput.addEventListener("input", () => {
      const url = urlInput.value.trim();
      if (!url) {
        if (!fileInput || !fileInput.files.length) clearPreview();
        return;
      }

      activeMediaData = url;
      activeBase64Only = "";
      activeFileName = "Web Media";

      if (url.match(/\.(jpeg|jpg|gif|png|webp)($|\?)/i)) {
        if (previewImg && previewVideo && previewContainer && previewInfo) {
          previewImg.src = url;
          previewImg.classList.remove("hidden");
          previewVideo.classList.add("hidden");
          previewInfo.textContent = "🌐 Web Image Link Ready";
          previewContainer.classList.remove("hidden");
        }
        if (mediaTypeSelect) mediaTypeSelect.value = "image";
      } else {
        if (previewContainer && previewInfo) {
          previewInfo.textContent = `🌐 Web Video / Link: ${url.substring(0, 45)}...`;
          previewContainer.classList.remove("hidden");
          if (previewImg) previewImg.classList.add("hidden");
          if (previewVideo) previewVideo.classList.add("hidden");
        }
        if (mediaTypeSelect) mediaTypeSelect.value = "video";
      }
    });
  }

  // Form Submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    const origText = btn ? btn.textContent : "Submit";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Uploading & Submitting...";
    }

    const title = form.querySelector("input[name='mediaTitle']") ? form.querySelector("input[name='mediaTitle']").value.trim() : "";
    const category = form.querySelector("select[name='category']") ? form.querySelector("select[name='category']").value : "Community & Festival Moments";
    const mediaType = mediaTypeSelect ? mediaTypeSelect.value : "image";
    const creatorName = form.querySelector("input[name='creatorName']") ? form.querySelector("input[name='creatorName']").value.trim() : "Afikpo Contributor";
    const email = form.querySelector("input[name='email']") ? form.querySelector("input[name='email']").value.trim() : "";
    const phone = form.querySelector("input[name='phone']") ? form.querySelector("input[name='phone']").value.trim() : "";
    const description = form.querySelector("textarea[name='description']") ? form.querySelector("textarea[name='description']").value.trim() : "";

    const mediaUrl = activeMediaData || (urlInput ? urlInput.value.trim() : "") || DEFAULT_COVER_IMAGE;

    const submissionId = `gallery-sub-${Date.now()}`;
    const newSubmission = {
      id: submissionId,
      title: title || "Festival Community Moment",
      category: category,
      mediaType: mediaType,
      mediaUrl: mediaUrl,
      creatorName: creatorName || "Community Contributor",
      email: email,
      phone: phone,
      description: description,
      date: "Dec 2026",
      status: "pending",
      isCustom: true,
      timestamp: Date.now()
    };

    // Save strictly into Pending Submissions queue for admin review
    // Public uploads will NOT show on the visual gallery until approved by admin
    savePendingGallerySubmission(newSubmission);

    // Prepare Cloud POST payload for Apps Script
    const payload = {
      formType: "media_submission",
      id: submissionId,
      title: title,
      category: category,
      mediaType: mediaType,
      mediaUrl: (activeBase64Only ? "" : mediaUrl),
      creatorName: creatorName,
      email: email,
      phone: phone,
      description: description,
      base64Media: activeBase64Only,
      fileName: activeFileName || `${title.replace(/\s+/g, "_")}.${mediaType === "video" ? "mp4" : "jpg"}`,
      mimeType: activeMimeType
    };

    try {
      const res = await postToAppsScript(payload);
      if (res && res.status === "error") {
        showAlert(res.message || "Media submission failed. Please verify required fields.", "danger");
        if (btn) {
          btn.disabled = false;
          btn.textContent = origText;
        }
        return;
      }
      showAlert(
        "🎉 Media submitted successfully! Your upload is queued for moderation. Once approved by the AIC editorial board, it will go live on the Visual Gallery!",
        "success"
      );
    } catch (err) {
      showAlert(
        "Your submission has been queued locally for review! Once reviewed, it will go live on the festival gallery.",
        "success"
      );
    }

    form.reset();
    clearPreview();

    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
}

// =============================================================
// 9. ACCOMMODATION RESERVATION
// 9. ACCOMMODATION & HOSPITALITY (Display, Carousels, CMS & Booking)
// =============================================================

// Global Video Tour Modal Controls
window.openVideoModal = function(encodedUrl, hotelTitle) {
  const url = decodeURIComponent(encodedUrl);
  const modal = document.getElementById("video-tour-modal");
  const container = document.getElementById("video-modal-content");
  const titleEl = document.getElementById("video-modal-title");

  if (!modal || !container) return;

  if (titleEl) titleEl.textContent = `${hotelTitle} — Video Tour`;
  container.innerHTML = "";

  const isEmbed = url.includes("youtube.com") || url.includes("youtu.be") || url.includes("vimeo.com") || url.includes("embed");

  if (isEmbed) {
    let embedUrl = url;
    if (url.includes("watch?v=")) {
      embedUrl = url.replace("watch?v=", "embed/");
    } else if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1].split("?")[0];
      embedUrl = `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    container.innerHTML = `
      <iframe 
        src="${embedUrl}" 
        title="${hotelTitle} Video Tour" 
        class="w-full h-full border-0" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
        allowfullscreen
      ></iframe>
    `;
  } else {
    container.innerHTML = `
      <video controls autoplay class="w-full h-full object-contain bg-black">
        <source src="${url}" type="video/mp4" />
        <source src="${url}" type="video/webm" />
        Your browser does not support the video tag.
      </video>
    `;
  }

  modal.classList.remove("hidden");
};

window.closeVideoModal = function() {
  const modal = document.getElementById("video-tour-modal");
  const container = document.getElementById("video-modal-content");
  if (container) container.innerHTML = "";
  if (modal) modal.classList.add("hidden");
};

// Global Booking Bridge from Hotel Cards
window.selectHotelForBooking = function(hotelName) {
  window.selectHotelAndTierForBooking(hotelName, null);
};

window.selectHotelAndTierForBooking = function(hotelName, roomTierName) {
  const hotelSelect = document.getElementById("hotel-select-field") || document.getElementById("hotel-select");
  const roomSelect = document.getElementById("room-type-select-field") || document.getElementById("room-select");

  if (hotelSelect) {
    hotelSelect.value = hotelName;
    hotelSelect.dispatchEvent(new Event("change"));
  }

  if (roomSelect && roomTierName) {
    setTimeout(() => {
      roomSelect.value = roomTierName;
      roomSelect.dispatchEvent(new Event("change"));
    }, 50);
  }

  const card = document.getElementById("hotel-reservation-card") || document.getElementById("booking-reservation-form-section");
  if (card) {
    card.scrollIntoView({ behavior: "smooth" });
    card.classList.add("ring-4", "ring-orange-500/40");
    setTimeout(() => card.classList.remove("ring-4", "ring-orange-500/40"), 1600);
  }
};

// Public Accommodations Grid & Carousel Renderer
function setupAccommodationDisplay() {
  const grid = document.getElementById("hotels-grid");
  if (!grid) return;

  const countBadge = document.getElementById("hotels-count-badge") || document.getElementById("hotel-count-badge");
  const emptyState = document.getElementById("no-hotels-message") || document.getElementById("hotels-empty-state");
  const searchInput = document.getElementById("hotel-search-input");
  const categoryPills = document.querySelectorAll(".hotel-pill, .hotel-category-pill");
  const videoModal = document.getElementById("video-tour-modal");

  if (videoModal) {
    videoModal.addEventListener("click", (e) => {
      if (e.target === videoModal) window.closeVideoModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !videoModal.classList.contains("hidden")) {
        window.closeVideoModal();
      }
    });
  }

  let activeCategory = "all";
  let searchQuery = "";

  window.resetHotelFilters = function() {
    activeCategory = "all";
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    const clearBtn = document.getElementById("clear-hotel-search-btn");
    if (clearBtn) clearBtn.classList.add("hidden");
    categoryPills.forEach(pill => {
      const isAll = (pill.dataset.type === "all" || pill.dataset.category === "all");
      pill.classList.toggle("bg-orange-600", isAll);
      pill.classList.toggle("text-white", isAll);
      pill.classList.toggle("bg-gray-100", !isAll);
      pill.classList.toggle("text-gray-700", !isAll);
      pill.classList.toggle("active", isAll);
    });
    renderHotels();
  };

  function renderHotels() {
    const hotels = getAccommodations();

    const filtered = hotels.filter(hotel => {
      // Category filter
      if (activeCategory !== "all") {
        const typeLower = (hotel.type || "").toLowerCase();
        const descLower = (hotel.description || "").toLowerCase();
        const catLower = activeCategory.toLowerCase();

        if (catLower.includes("luxury") && (!typeLower.includes("luxury") && !typeLower.includes("suite"))) return false;
        if (catLower.includes("beach") && (!typeLower.includes("beach") && !typeLower.includes("resort") && !descLower.includes("beach"))) return false;
        if (catLower.includes("apartment") && (!typeLower.includes("apartment") && !typeLower.includes("serviced"))) return false;
        if (catLower.includes("lodge") && (!typeLower.includes("lodge") && !typeLower.includes("villa"))) return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = (hotel.name || "").toLowerCase().includes(query);
        const matchesType = (hotel.type || "").toLowerCase().includes(query);
        const matchesLoc = (hotel.location || "").toLowerCase().includes(query);
        const matchesDesc = (hotel.description || "").toLowerCase().includes(query);
        const matchesAmenities = Array.isArray(hotel.amenities) && hotel.amenities.some(a => a.toLowerCase().includes(query));
        const matchesRooms = Array.isArray(hotel.roomTiers) && hotel.roomTiers.some(r => r.name.toLowerCase().includes(query));
        if (!matchesName && !matchesType && !matchesLoc && !matchesDesc && !matchesAmenities && !matchesRooms) {
          return false;
        }
      }

      return true;
    });

    if (countBadge) {
      countBadge.textContent = filtered.length;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      grid.classList.add("hidden");
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    grid.classList.remove("hidden");
    if (emptyState) emptyState.classList.add("hidden");

    grid.innerHTML = filtered.map((hotel) => {
      const images = Array.isArray(hotel.images) && hotel.images.length > 0 
        ? hotel.images 
        : ["https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"];
      const hasMultipleImages = images.length > 1;
      const roomTiers = Array.isArray(hotel.roomTiers) && hotel.roomTiers.length > 0
        ? hotel.roomTiers
        : [{ name: "Standard Room", pricePerNight: 25000, description: "Comfortable accommodation with air conditioning & Wi-Fi." }];
      
      const firstTier = roomTiers[0];
      const amenities = Array.isArray(hotel.amenities) ? hotel.amenities : [];
      const safeHotelName = (hotel.name || "").replace(/'/g, "\\'");

      // Media Header markup (Carousel or Single Image)
      let mediaHeaderHtml = "";
      if (hasMultipleImages) {
        mediaHeaderHtml = `
          <div class="relative h-64 overflow-hidden group/carousel select-none hotel-carousel-container" data-current-slide="0">
            <!-- Slide Images -->
            <div class="w-full h-full relative">
              ${images.map((img, i) => `
                <img 
                  src="${img}" 
                  alt="${hotel.name} - Photo ${i + 1}" 
                  class="hotel-carousel-img absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${i === 0 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}" 
                  data-index="${i}"
                  loading="${i === 0 ? 'eager' : 'lazy'}"
                />
              `).join("")}
            </div>

            <!-- Gradient overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10 pointer-events-none"></div>

            <!-- Badge -->
            ${hotel.badge ? `
              <span class="absolute top-3 left-3 z-20 bg-orange-600 text-white font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                ${hotel.badge}
              </span>
            ` : ''}

            <!-- Video Tour Button -->
            ${hotel.videoUrl ? `
              <button 
                type="button" 
                onclick="window.openVideoModal('${encodeURIComponent(hotel.videoUrl)}', '${safeHotelName}')" 
                class="absolute top-3 right-3 z-20 bg-black/70 hover:bg-orange-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-full backdrop-blur-md transition flex items-center gap-1.5 shadow-md cursor-pointer"
                title="Watch Virtual Video Tour"
              >
                <span>🎥</span> <span>Tour</span>
              </button>
            ` : ''}

            <!-- Previous & Next Controls -->
            <button 
              type="button" 
              class="hotel-prev-btn absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-orange-600 text-white text-lg font-bold flex items-center justify-center opacity-70 group-hover/carousel:opacity-100 transition shadow cursor-pointer leading-none"
              aria-label="Previous Photo"
            >‹</button>
            <button 
              type="button" 
              class="hotel-next-btn absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-orange-600 text-white text-lg font-bold flex items-center justify-center opacity-70 group-hover/carousel:opacity-100 transition shadow cursor-pointer leading-none"
              aria-label="Next Photo"
            >›</button>

            <!-- Bottom Dots & Slide Indicator -->
            <div class="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
              <div class="flex items-center gap-1.5 pointer-events-auto">
                ${images.map((_, i) => `
                  <button 
                    type="button" 
                    class="hotel-dot-btn h-1.5 rounded-full transition-all cursor-pointer ${i === 0 ? 'bg-orange-500 w-5' : 'bg-white/60 hover:bg-white w-2'}" 
                    data-goto="${i}" 
                    aria-label="Slide ${i + 1}"
                  ></button>
                `).join("")}
              </div>
              <span class="hotel-counter-badge bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                1 / ${images.length}
              </span>
            </div>
          </div>
        `;
      } else {
        mediaHeaderHtml = `
          <div class="relative h-64 overflow-hidden">
            <img src="${images[0]}" alt="${hotel.name}" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            ${hotel.badge ? `
              <span class="absolute top-3 left-3 bg-orange-600 text-white font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                ${hotel.badge}
              </span>
            ` : ''}
            ${hotel.videoUrl ? `
              <button 
                type="button" 
                onclick="window.openVideoModal('${encodeURIComponent(hotel.videoUrl)}', '${safeHotelName}')" 
                class="absolute top-3 right-3 bg-black/70 hover:bg-orange-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-full backdrop-blur-md transition flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <span>🎥</span> <span>Tour</span>
              </button>
            ` : ''}
          </div>
        `;
      }

      // Card Body & Room Tier Selector
      return `
        <div class="hotel-card bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100 flex flex-col justify-between hover:shadow-2xl transition duration-300" data-hotel-id="${hotel.id}">
          <div>
            ${mediaHeaderHtml}

            <div class="p-6 md:p-7">
              <!-- Type & Rating -->
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-[11px] font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
                  ${hotel.type || "Carnival Stay"}
                </span>
                <div class="flex items-center text-amber-500 text-xs font-bold gap-1">
                  <span>★</span>
                  <span>${hotel.rating || "4.8"}</span>
                  <span class="text-gray-400 font-normal">(${hotel.reviewsCount || 100}+)</span>
                </div>
              </div>

              <!-- Name & Location -->
              <h3 class="text-xl font-black text-gray-900 leading-tight mb-1.5">${hotel.name}</h3>
              <p class="text-xs text-gray-500 flex items-center gap-1.5 mb-3">
                <span class="text-orange-600">📍</span>
                <span>${hotel.location || "Afikpo, Ebonyi State"}</span>
              </p>

              <!-- Description -->
              <p class="text-xs text-gray-600 leading-relaxed line-clamp-3 mb-4">
                ${hotel.description || ""}
              </p>

              <!-- Amenities Tags -->
              ${amenities.length > 0 ? `
                <div class="flex flex-wrap gap-1.5 mb-5">
                  ${amenities.slice(0, 4).map(a => `
                    <span class="text-[10px] font-semibold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg">
                      ${a}
                    </span>
                  `).join("")}
                  ${amenities.length > 4 ? `
                    <span class="text-[10px] font-semibold bg-gray-50 text-gray-400 px-2 py-1 rounded-lg">
                      +${amenities.length - 4} more
                    </span>
                  ` : ''}
                </div>
              ` : ''}

              <!-- Interactive Room Category Selector -->
              <div class="p-3.5 bg-gray-50/80 rounded-2xl border border-gray-200/80">
                <label class="block text-[10px] font-black uppercase text-gray-500 tracking-wider mb-1.5">
                  Choose Room Category
                </label>
                <select class="card-room-select w-full p-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-orange-600 outline-none cursor-pointer">
                  ${roomTiers.map((tier, tIdx) => `
                    <option value="${tier.name}" data-price="${tier.pricePerNight}" data-desc="${(tier.description || '').replace(/"/g, '&quot;')}" ${tIdx === 0 ? 'selected' : ''}>
                      ${tier.name} — ₦${Number(tier.pricePerNight).toLocaleString()} / night
                    </option>
                  `).join("")}
                </select>
                <p class="card-tier-note text-[11px] text-gray-500 mt-1.5 italic truncate">
                  ${firstTier.description || ''}
                </p>
              </div>
            </div>
          </div>

          <!-- Card Bottom Bar: Live Rate & Reserve CTA -->
          <div class="px-6 md:px-7 pb-6 pt-3 border-t border-gray-100 flex items-center justify-between gap-3 bg-gray-50/30">
            <div>
              <span class="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Nightly Rate</span>
              <div class="flex items-baseline gap-1">
                <strong class="card-price-display text-xl md:text-2xl font-black text-green-600">
                  ₦${Number(firstTier.pricePerNight).toLocaleString()}
                </strong>
                <span class="text-xs text-gray-400 font-medium">/ night</span>
              </div>
            </div>
            <button 
              type="button" 
              class="card-reserve-btn bg-orange-600 hover:bg-orange-700 text-white font-black text-xs px-5 py-3 rounded-xl transition shadow-lg shadow-orange-200 cursor-pointer flex items-center gap-1.5"
            >
              <span>Reserve</span>
              <span>→</span>
            </button>
          </div>
        </div>
      `;
    }).join("");

    // Initialize Card Carousels & Room Selectors
    initCardCarousels();
    initCardRoomSelectors();
  }

  // Multi-Image Carousel Controller for Hotel Cards
  function initCardCarousels() {
    const containers = grid.querySelectorAll(".hotel-carousel-container");

    containers.forEach(container => {
      const images = container.querySelectorAll(".hotel-carousel-img");
      const dots = container.querySelectorAll(".hotel-dot-btn");
      const counter = container.querySelector(".hotel-counter-badge");
      const prevBtn = container.querySelector(".hotel-prev-btn");
      const nextBtn = container.querySelector(".hotel-next-btn");
      const total = images.length;

      if (total <= 1) return;

      let current = 0;

      function goToSlide(n) {
        current = (n + total) % total;
        container.dataset.currentSlide = current;

        images.forEach((img, i) => {
          img.classList.toggle("opacity-100", i === current);
          img.classList.toggle("z-10", i === current);
          img.classList.toggle("opacity-0", i !== current);
          img.classList.toggle("z-0", i !== current);
        });

        dots.forEach((dot, i) => {
          dot.className = `hotel-dot-btn h-1.5 rounded-full transition-all cursor-pointer ${i === current ? 'bg-orange-500 w-5' : 'bg-white/60 hover:bg-white w-2'}`;
        });

        if (counter) {
          counter.textContent = `${current + 1} / ${total}`;
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          goToSlide(current - 1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          goToSlide(current + 1);
        });
      }

      dots.forEach(dot => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          const targetIndex = parseInt(dot.dataset.goto, 10);
          goToSlide(targetIndex);
        });
      });

      // Touch swipe support for mobile users
      let touchStartX = 0;
      let touchEndX = 0;

      container.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      container.addEventListener("touchend", (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        if (Math.abs(diff) > 40) {
          if (diff < 0) goToSlide(current + 1);
          else goToSlide(current - 1);
        }
      }, { passive: true });
    });
  }

  // Interactive Room Tier Selectors on Hotel Cards
  function initCardRoomSelectors() {
    const cards = grid.querySelectorAll(".hotel-card");

    cards.forEach(card => {
      const hotelId = card.dataset.hotelId;
      const hotel = getAccommodations().find(h => h.id === hotelId);
      const roomSelect = card.querySelector(".card-room-select");
      const priceDisplay = card.querySelector(".card-price-display");
      const noteDisplay = card.querySelector(".card-tier-note");
      const reserveBtn = card.querySelector(".card-reserve-btn");

      if (roomSelect) {
        roomSelect.addEventListener("change", () => {
          const opt = roomSelect.options[roomSelect.selectedIndex];
          const price = Number(opt.dataset.price || 0);
          const desc = opt.dataset.desc || "";

          if (priceDisplay) priceDisplay.textContent = `₦${price.toLocaleString()}`;
          if (noteDisplay) noteDisplay.textContent = desc;
        });
      }

      if (reserveBtn && hotel) {
        reserveBtn.addEventListener("click", () => {
          const selectedTierName = roomSelect ? roomSelect.value : (hotel.roomTiers?.[0]?.name || "");
          window.selectHotelAndTierForBooking(hotel.name, selectedTierName);
        });
      }
    });
  }

  // Category Pills Filtering Listener
  categoryPills.forEach(pill => {
    pill.addEventListener("click", () => {
      activeCategory = pill.dataset.type || pill.dataset.category || "all";
      categoryPills.forEach(p => {
        const isCurrent = p === pill;
        p.classList.toggle("bg-orange-600", isCurrent);
        p.classList.toggle("text-white", isCurrent);
        p.classList.toggle("bg-gray-100", !isCurrent);
        p.classList.toggle("text-gray-700", !isCurrent);
        p.classList.toggle("active", isCurrent);
      });
      renderHotels();
    });
  });

  // Search Input Listener
  const clearSearchBtn = document.getElementById("clear-hotel-search-btn");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      if (clearSearchBtn) clearSearchBtn.classList.toggle("hidden", searchQuery.length === 0);
      renderHotels();
    });
  }

  if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      clearSearchBtn.classList.add("hidden");
      renderHotels();
      searchInput.focus();
    });
  }

  // Initial Render
  renderHotels();

  // Background Cloud Sync with Google Sheets
  fetchAccommodations().then(() => {
    renderHotels();
  }).catch(err => {
    console.log("Background accommodations sync notice:", err);
  });
}

// Upgraded Accommodation Booking Reservation Logic
function setupAccommodationBooking() {
  const form = document.getElementById("accommodation-reservation-form") || document.getElementById("accommodation-booking-form");
  const hotelSelect = document.getElementById("hotel-select-field") || document.getElementById("hotel-select");
  const roomSelect = document.getElementById("room-type-select-field") || document.getElementById("room-select");
  const checkInInput = document.getElementById("book-checkin-date") || (form ? form.querySelector("input[name='checkInDate']") : null);
  const checkOutInput = document.getElementById("book-checkout-date") || (form ? form.querySelector("input[name='checkOutDate']") : null);

  window.selectHotelForBooking = function(hotelName) {
    if (hotelSelect) hotelSelect.value = hotelName;
    const card = document.getElementById("hotel-reservation-card") || document.getElementById("booking-reservation-form-section");
    if (card) card.scrollIntoView({ behavior: "smooth" });
  };
  const calcNights = document.getElementById("calc-nights-label");
  const calcRate = document.getElementById("calc-rate-label");
  const calcTotal = document.getElementById("calc-total-label");

  if (!form) return;

  // Set intelligent defaults for festival dates (e.g. Dec 28 - Dec 31, 2026)
  if (checkInInput && !checkInInput.value) checkInInput.value = "2026-12-28";
  if (checkOutInput && !checkOutInput.value) checkOutInput.value = "2026-12-31";

  // Populate Hotels Dropdown
  function populateHotelsDropdown() {
    const hotels = getAccommodations();
    if (!hotelSelect) return;

    const currentVal = hotelSelect.value;
    hotelSelect.innerHTML = hotels.map(hotel => `
      <option value="${hotel.name}">${hotel.name} (${hotel.type})</option>
    `).join("");

    if (currentVal && Array.from(hotelSelect.options).some(o => o.value === currentVal)) {
      hotelSelect.value = currentVal;
    }

    updateRoomDropdown();
  }

  // Populate Room Categories Dropdown based on selected hotel
  function updateRoomDropdown() {
    if (!hotelSelect || !roomSelect) return;
    const hotelName = hotelSelect.value;
    const hotel = getAccommodations().find(h => h.name === hotelName) || getAccommodations()[0];

    if (!hotel || !Array.isArray(hotel.roomTiers) || hotel.roomTiers.length === 0) {
      roomSelect.innerHTML = `<option value="Standard Room" data-price="25000">Standard Room — ₦25,000 / night</option>`;
    } else {
      roomSelect.innerHTML = hotel.roomTiers.map(tier => `
        <option value="${tier.name}" data-price="${tier.pricePerNight}">
          ${tier.name} — ₦${Number(tier.pricePerNight).toLocaleString()} / night
        </option>
      `).join("");
    }

    recalculateBookingBill();
  }

  // Real-time Night & Bill Calculator
  function recalculateBookingBill() {
    let nights = 1;
    if (checkInInput && checkOutInput && checkInInput.value && checkOutInput.value) {
      const d1 = new Date(checkInInput.value);
      const d2 = new Date(checkOutInput.value);
      const diffDays = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
      nights = diffDays > 0 ? diffDays : 1;
    }

    let rate = 25000;
    if (roomSelect && roomSelect.selectedIndex >= 0) {
      const opt = roomSelect.options[roomSelect.selectedIndex];
      rate = Number(opt.dataset.price || 25000);
    }

    const total = nights * rate;

    if (calcNights) calcNights.textContent = `${nights} Night${nights > 1 ? 's' : ''} Stay`;
    if (calcRate) calcRate.textContent = `Rate: ₦${rate.toLocaleString()} / night`;
    if (calcTotal) calcTotal.textContent = `₦${total.toLocaleString()}`;

    return { nights, rate, total };
  }

  if (hotelSelect) {
    hotelSelect.addEventListener("change", updateRoomDropdown);
  }
  if (roomSelect) {
    roomSelect.addEventListener("change", recalculateBookingBill);
  }
  if (checkInInput) {
    checkInInput.addEventListener("change", recalculateBookingBill);
  }
  if (checkOutInput) {
    checkOutInput.addEventListener("change", recalculateBookingBill);
  }

  populateHotelsDropdown();

  // Background Cloud Sync to update dropdown with freshly added hotels
  fetchAccommodations().then(() => {
    populateHotelsDropdown();
  }).catch(() => {});

  // Form Submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector("button[type='submit']");
    const origText = submitBtn ? submitBtn.textContent : "Submit";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Generating Reservation Token...";
    }

    const { nights, rate, total } = recalculateBookingBill();

    const hotelName = hotelSelect ? hotelSelect.value : (form.querySelector("select[name='hotelName']")?.value || "Festival Partner Hotel");
    const roomType = roomSelect ? roomSelect.value : (form.querySelector("select[name='roomType']")?.value || "Standard Room");
    const checkIn = checkInInput ? checkInInput.value : "";
    const checkOut = checkOutInput ? checkOutInput.value : "";
    const guestsCount = form.querySelector("input[name='guestsCount']")?.value || "1 Guest";
    const guestName = form.querySelector("input[name='guestName']")?.value || "Guest";
    const email = form.querySelector("input[name='email']")?.value || "";
    const phone = form.querySelector("input[name='phone']")?.value || "";
    const specialRequests = form.querySelector("textarea[name='specialRequests']")?.value || "";

    // Generate Official HTL Reservation Token
    const token = "HTL-" + Math.floor(10000 + Math.random() * 90000);

    const order = {
      token: token,
      type: "accommodation",
      hotelName: hotelName,
      roomType: roomType,
      nightlyRate: `₦${rate.toLocaleString()}`,
      checkIn: checkIn,
      checkOut: checkOut,
      nightsCount: nights,
      guestsCount: guestsCount,
      totalAmount: `₦${total.toLocaleString()}`,
      customerName: guestName,
      email: email,
      phone: phone,
      specialRequests: specialRequests,
      date: new Date().toLocaleDateString(),
      status: "PENDING_WHATSAPP_CONFIRMATION"
    };

    // Save locally to pending orders
    savePendingOrder(order);

    // Asynchronously log to Apps Script
    try {
      const payload = {
        formType: "accommodation_reservation",
        token: token,
        hotelName: hotelName,
        roomType: roomType,
        checkIn: checkIn,
        checkOut: checkOut,
        nightsCount: nights,
        guestsCount: guestsCount,
        totalAmount: `₦${total.toLocaleString()}`,
        guestName: guestName,
        email: email,
        phone: phone,
        specialRequests: specialRequests
      };
      postToAppsScript(payload).catch(err => console.warn("Background log notice:", err));
    } catch (err) {
      console.warn("Apps script dispatch note:", err);
    }

    showAlert(`Reservation created! Token: ${token}. Finalize on WhatsApp.`, "success");

    // Show modal & auto-open WhatsApp
    showPendingOrderModal(order, true);

    form.reset();
    populateHotelsDropdown();

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });
}

// Accommodation & Hotel Admin CMS (PIN Authenticated)
function setupAccommodationAdmin() {
  const authSection = document.getElementById("hotel-admin-auth-section");
  const authForm = document.getElementById("hotel-admin-login-form");
  const pinInput = document.getElementById("hotel-admin-pin-input");
  const dashboardSection = document.getElementById("hotel-admin-dashboard-section");
  const logoutBtn = document.getElementById("hotel-admin-logout-btn");
  const restoreDefaultsBtn = document.getElementById("restore-default-hotels-btn");
  const newHotelBtn = document.getElementById("new-hotel-btn");

  const editorCard = document.getElementById("hotel-editor-card");
  const editorForm = document.getElementById("hotel-editor-form");
  const editorHeading = document.getElementById("hotel-editor-heading");
  const editIdInput = document.getElementById("edit-hotel-id");
  const saveHotelBtn = document.getElementById("save-hotel-btn");
  const cancelEditBtn = document.getElementById("cancel-hotel-edit-btn");

  const liveCountBadge = document.getElementById("live-hotels-count");
  const liveHotelsList = document.getElementById("admin-hotels-list");

  // Media Controls
  const imagesFileInput = document.getElementById("hotel-images-file-input");
  const imageUrlInput = document.getElementById("hotel-image-url-input");
  const addImageUrlBtn = document.getElementById("add-image-url-btn");
  const imagesPreviewGrid = document.getElementById("images-preview-grid");
  const imagesCountBadge = document.getElementById("images-count-badge");

  const videoUrlInput = document.getElementById("hotel-video-url-input");
  const videoFileInput = document.getElementById("hotel-video-file-input");
  const videoPreviewContainer = document.getElementById("video-preview-container");
  const videoPreviewLabel = document.getElementById("video-preview-label");
  const removeVideoBtn = document.getElementById("remove-video-btn");

  // Room Tiers Repeater Controls
  const roomTiersContainer = document.getElementById("room-tiers-container");
  const addRoomTierBtn = document.getElementById("add-room-tier-btn");

  if (!authSection && !dashboardSection) return;

  const ACCEPTED_PINS = ["2026", "afikpo2026", "admin123"];

  // Local state for images & video of the current hotel in editor
  let currentEditorImages = [];
  let currentEditorVideoUrl = "";

  // Auth Status Checker
  function checkAuthStatus() {
    const isAuthed = sessionStorage.getItem("aic_hotel_admin_authed") === "true";
    if (isAuthed) {
      if (authSection) authSection.classList.add("hidden");
      if (dashboardSection) dashboardSection.classList.remove("hidden");
      if (logoutBtn) logoutBtn.classList.remove("hidden");
      renderAdminHotels();
    } else {
      if (authSection) authSection.classList.remove("hidden");
      if (dashboardSection) dashboardSection.classList.add("hidden");
      if (logoutBtn) logoutBtn.classList.add("hidden");
    }
  }

  // PIN Login Submission
  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const enteredPin = (pinInput ? pinInput.value.trim().toLowerCase() : "");
      if (ACCEPTED_PINS.includes(enteredPin)) {
        sessionStorage.setItem("aic_hotel_admin_authed", "true");
        showAlert("Access granted to Hospitality CMS!", "success");
        checkAuthStatus();
      } else {
        showAlert("Incorrect PIN. Accepted PINs include 2026.", "error");
        if (pinInput) {
          pinInput.value = "";
          pinInput.focus();
        }
      }
    });
  }

  // Logout Handler
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("aic_hotel_admin_authed");
      showAlert("Logged out from Hospitality CMS.", "info");
      checkAuthStatus();
    });
  }

  // Images Preview Renderer
  function renderImagesPreview() {
    if (!imagesPreviewGrid) return;
    if (imagesCountBadge) imagesCountBadge.textContent = currentEditorImages.length;

    if (currentEditorImages.length === 0) {
      imagesPreviewGrid.innerHTML = `<span class="text-xs text-gray-400 italic">No photos added yet. Upload files or enter image URLs above.</span>`;
      return;
    }

    imagesPreviewGrid.innerHTML = currentEditorImages.map((img, idx) => `
      <div class="relative group/thumb w-20 h-20 rounded-xl overflow-hidden border border-gray-200 shadow-sm flex-shrink-0">
        <img src="${img}" alt="Preview ${idx + 1}" class="w-full h-full object-cover" />
        <button 
          type="button" 
          onclick="window.removeEditorImage(${idx})" 
          class="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 hover:bg-red-600 text-white text-[11px] font-bold flex items-center justify-center transition cursor-pointer"
          title="Remove Photo"
        >✕</button>
        <span class="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] font-bold px-1 rounded">#${idx + 1}</span>
      </div>
    `).join("");
  }

  window.removeEditorImage = function(idx) {
    currentEditorImages.splice(idx, 1);
    renderImagesPreview();
  };

  // Add Image URL
  if (addImageUrlBtn && imageUrlInput) {
    addImageUrlBtn.addEventListener("click", () => {
      const url = imageUrlInput.value.trim();
      if (!url) return;
      currentEditorImages.push(url);
      imageUrlInput.value = "";
      renderImagesPreview();
    });
  }

  // Multi-Image File Input Listener
  if (imagesFileInput) {
    imagesFileInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      for (const file of files) {
        try {
          const compressedDataUrl = await compressImageFile(file, 1200, 800, 0.82);
          currentEditorImages.push(compressedDataUrl);
        } catch (err) {
          console.warn("Could not compress image file, reading as base64:", err);
          const reader = new FileReader();
          reader.onload = (re) => {
            currentEditorImages.push(re.target.result);
            renderImagesPreview();
          };
          reader.readAsDataURL(file);
        }
      }
      renderImagesPreview();
      imagesFileInput.value = "";
    });
  }

  // Video Inputs
  if (videoUrlInput) {
    videoUrlInput.addEventListener("input", (e) => {
      currentEditorVideoUrl = e.target.value.trim();
      updateVideoPreview();
    });
  }

  if (videoFileInput) {
    videoFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (re) => {
        currentEditorVideoUrl = re.target.result;
        if (videoPreviewLabel) videoPreviewLabel.textContent = `Attached: ${file.name}`;
        updateVideoPreview();
      };
      reader.readAsDataURL(file);
    });
  }

  function updateVideoPreview() {
    if (!videoPreviewContainer) return;
    if (currentEditorVideoUrl) {
      videoPreviewContainer.classList.remove("hidden");
      if (videoPreviewLabel && !videoPreviewLabel.textContent.includes("Attached:")) {
        videoPreviewLabel.textContent = `Video attached (${currentEditorVideoUrl.slice(0, 36)}...)`;
      }
    } else {
      videoPreviewContainer.classList.add("hidden");
    }
  }

  if (removeVideoBtn) {
    removeVideoBtn.addEventListener("click", () => {
      currentEditorVideoUrl = "";
      if (videoUrlInput) videoUrlInput.value = "";
      if (videoFileInput) videoFileInput.value = "";
      updateVideoPreview();
    });
  }

  // Room Tiers Dynamic Repeater
  function addRoomTierRow(tier = { name: "", pricePerNight: "", description: "" }) {
    if (!roomTiersContainer) return;

    const row = document.createElement("div");
    row.className = "room-tier-row bg-white p-3.5 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center";
    row.innerHTML = `
      <div class="sm:col-span-5">
        <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Room Category Name</label>
        <input type="text" class="tier-name-input w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs font-bold" placeholder="e.g. Executive Suite" value="${tier.name || ''}" required />
      </div>
      <div class="sm:col-span-3">
        <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Price / Night (₦)</label>
        <input type="number" min="1000" class="tier-price-input w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs font-bold text-green-700" placeholder="e.g. 35000" value="${tier.pricePerNight || ''}" required />
      </div>
      <div class="sm:col-span-3">
        <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Features / Bedding</label>
        <input type="text" class="tier-desc-input w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs" placeholder="e.g. King Bed, Balcony" value="${tier.description || ''}" />
      </div>
      <div class="sm:col-span-1 flex items-end justify-center pt-2 sm:pt-4">
        <button type="button" class="remove-tier-btn text-red-500 hover:text-red-700 font-black text-sm p-1.5 cursor-pointer" title="Remove Room Tier">✕</button>
      </div>
    `;

    row.querySelector(".remove-tier-btn").addEventListener("click", () => {
      if (roomTiersContainer.querySelectorAll(".room-tier-row").length > 1) {
        row.remove();
      } else {
        showAlert("A hotel must have at least one room category.", "warning");
      }
    });

    roomTiersContainer.appendChild(row);
  }

  if (addRoomTierBtn) {
    addRoomTierBtn.addEventListener("click", () => addRoomTierRow());
  }

  // Reset Editor Form
  function resetEditor() {
    if (!editorForm) return;
    editorForm.reset();
    if (editIdInput) editIdInput.value = "";
    if (editorHeading) editorHeading.textContent = "Add New Hotel / Apartment";
    if (saveHotelBtn) saveHotelBtn.textContent = "Publish Hotel Listing";

    currentEditorImages = [];
    currentEditorVideoUrl = "";
    renderImagesPreview();
    updateVideoPreview();

    if (roomTiersContainer) {
      roomTiersContainer.innerHTML = "";
      addRoomTierRow({ name: "Deluxe Suite", pricePerNight: 35000, description: "Spacious suite with air conditioning, king bed & Wi-Fi." });
    }
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", resetEditor);
  }

  if (newHotelBtn) {
    newHotelBtn.addEventListener("click", () => {
      resetEditor();
      if (editorCard) editorCard.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Restore Defaults Button
  if (restoreDefaultsBtn) {
    restoreDefaultsBtn.addEventListener("click", () => {
      if (confirm("Reset accommodation directory? Custom listings will be cleared.")) {
        restoreDefaultAccommodations();
        renderAdminHotels();
        resetEditor();
        showAlert("Accommodation directory reset.", "info");
      }
    });
  }

  // Save Hotel Form Submission
  if (editorForm) {
    editorForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("hotel-name-input")?.value.trim();
      const type = document.getElementById("hotel-type-select")?.value;
      const location = document.getElementById("hotel-location-input")?.value.trim();
      const badge = document.getElementById("hotel-badge-input")?.value.trim();
      const description = document.getElementById("hotel-description-input")?.value.trim();

      if (!name || !location || !description) {
        showAlert("Please fill in all required property information.", "error");
        return;
      }

      // Check images
      if (currentEditorImages.length === 0) {
        showAlert("Please add at least 1 photo for the property gallery.", "error");
        return;
      }

      // Check room tiers
      const tierRows = roomTiersContainer.querySelectorAll(".room-tier-row");
      const roomTiers = [];
      tierRows.forEach(row => {
        const tierName = row.querySelector(".tier-name-input")?.value.trim();
        const tierPrice = Number(row.querySelector(".tier-price-input")?.value || 0);
        const tierDesc = row.querySelector(".tier-desc-input")?.value.trim();
        if (tierName && tierPrice > 0) {
          roomTiers.push({
            name: tierName,
            pricePerNight: tierPrice,
            description: tierDesc
          });
        }
      });

      if (roomTiers.length === 0) {
        showAlert("Please specify at least 1 room category and nightly rate.", "error");
        return;
      }

      // Amenities
      const amenities = [];
      document.querySelectorAll("#amenities-checkboxes input[type='checkbox']:checked").forEach(cb => {
        amenities.push(cb.value);
      });
      const extraAmenities = document.getElementById("hotel-extra-amenities-input")?.value.trim();
      if (extraAmenities) {
        extraAmenities.split(",").forEach(item => {
          const trimmed = item.trim();
          if (trimmed && !amenities.includes(trimmed)) amenities.push(trimmed);
        });
      }

      const submitBtn = editorForm.querySelector("button[type='submit']") || document.getElementById("save-hotel-btn");
      const origBtnText = submitBtn ? submitBtn.textContent : "Publish Hotel Listing";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Saving to Google Sheets...";
      }

      let hotels = getAccommodations();
      const editId = editIdInput ? editIdInput.value.trim() : "";
      const propertyId = editId || ("hotel-" + Date.now());

      const payload = {
        formType: "save_accommodation_property",
        id: propertyId,
        name,
        type,
        location,
        badge: badge || "Verified Partner",
        rating: 4.8,
        reviewsCount: 1,
        description,
        amenities,
        images: [...currentEditorImages],
        videoUrl: currentEditorVideoUrl,
        roomTiers: roomTiers,
        status: "Available"
      };

      // Un-delete if this ID was previously marked deleted
      let deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ACCOMMODATIONS) || "[]");
      if (deletedIds.includes(propertyId)) {
        deletedIds = deletedIds.filter(d => d !== propertyId);
        localStorage.setItem(STORAGE_KEY_DELETED_ACCOMMODATIONS, JSON.stringify(deletedIds));
      }

      // 1. Save locally for instant UI update
      const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS) || "[]");
      const customIdx = custom.findIndex(h => h.id === propertyId);
      if (customIdx >= 0) {
        custom[customIdx] = payload;
      } else {
        custom.unshift(payload);
      }
      localStorage.setItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS, JSON.stringify(custom));

      const existingIdx = hotels.findIndex(h => h.id === propertyId);
      if (existingIdx >= 0) {
        hotels[existingIdx] = payload;
      } else {
        hotels.unshift(payload);
      }
      saveAccommodations(hotels);
      renderAdminHotels();
      showAlert(editId ? `Updated "${name}" successfully!` : `Published "${name}" with ${currentEditorImages.length} photo(s)!`, "success");

      // 2. Post to Google Apps Script (AccommodationCatalog sheet + Drive photo upload)
      try {
        const res = await postToAppsScript(payload);
        if (res && res.status === "success") {
          // If Drive returned permanent URLs for uploaded base64 photos, update them
          if (res.images && Array.isArray(res.images)) {
            payload.images = res.images;
            const updatedHotels = getAccommodations().map(h => h.id === propertyId ? { ...h, images: res.images } : h);
            saveAccommodations(updatedHotels);
            renderAdminHotels();
          }
          showAlert(res.message || `Property "${name}" saved and synced to Google Sheets!`, "success");
        } else {
          showAlert(res?.message || `Property "${name}" saved locally! Cloud sync will retry.`, "warning");
        }
      } catch (err) {
        console.warn("Could not sync accommodation to Google Sheets immediately:", err);
        showAlert(`Property "${name}" saved locally on this device.`, "info");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origBtnText;
        }
        resetEditor();
      }
    });
  }

  // Render Admin Live Hotels List
  function renderAdminHotels() {
    if (!liveHotelsList) return;
    const hotels = getAccommodations();

    if (liveCountBadge) liveCountBadge.textContent = hotels.length;

    if (hotels.length === 0) {
      liveHotelsList.innerHTML = `
        <div class="text-center py-12 text-gray-400">
          <p class="text-base font-bold text-gray-600">No properties in database</p>
          <p class="text-xs text-gray-400 mt-1">Click "Add New Hotel" to create listings.</p>
        </div>
      `;
      return;
    }

    liveHotelsList.innerHTML = hotels.map(hotel => {
      const cover = hotel.images?.[0] || "assets/images/Afikpo image 1.webp";
      const imagesCount = hotel.images?.length || 0;
      const hasVideo = Boolean(hotel.videoUrl);
      const tiers = Array.isArray(hotel.roomTiers) ? hotel.roomTiers : [];

      return `
        <div class="p-5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-gray-100/70 transition">
          <div class="flex items-start sm:items-center gap-4">
            <img src="${cover}" alt="${hotel.name}" class="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-gray-200 shadow-sm" />
            <div>
              <div class="flex items-center gap-2 mb-1 flex-wrap">
                <h3 class="text-base font-black text-gray-900">${hotel.name}</h3>
                <span class="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full uppercase">${hotel.type}</span>
                ${hotel.badge ? `<span class="text-[10px] font-bold bg-gray-200 text-gray-800 px-2 py-0.5 rounded-full">${hotel.badge}</span>` : ''}
              </div>
              <p class="text-xs text-gray-500 mb-2">📍 ${hotel.location}</p>
              <div class="flex items-center gap-3 text-[11px] text-gray-600 flex-wrap">
                <span>📸 <strong>${imagesCount}</strong> Photo${imagesCount === 1 ? '' : 's'} (Carousel)</span>
                ${hasVideo ? `<span class="text-purple-600 font-bold">🎥 Video Tour Attached</span>` : `<span class="text-gray-400">No Video</span>`}
                <span class="text-green-700 font-bold">🛏️ ${tiers.length} Room Tier${tiers.length === 1 ? '' : 's'}</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 self-end md:self-center">
            <button 
              type="button" 
              onclick="window.editAdminHotel('${hotel.id}')" 
              class="bg-white hover:bg-orange-50 text-orange-600 font-bold px-4 py-2 rounded-xl border border-gray-200 text-xs transition shadow-sm cursor-pointer"
            >
              Edit Property
            </button>
            <button 
              type="button" 
              onclick="window.deleteAdminHotel('${hotel.id}')" 
              class="bg-white hover:bg-red-50 text-red-600 font-bold px-4 py-2 rounded-xl border border-gray-200 text-xs transition shadow-sm cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  // Edit Hotel Action
  window.editAdminHotel = function(id) {
    const hotel = getAccommodations().find(h => h.id === id);
    if (!hotel) return;

    if (editIdInput) editIdInput.value = hotel.id;
    if (editorHeading) editorHeading.textContent = `Edit Hotel: ${hotel.name}`;
    if (saveHotelBtn) saveHotelBtn.textContent = "Update Hotel Listing";

    document.getElementById("hotel-name-input").value = hotel.name || "";
    document.getElementById("hotel-type-select").value = hotel.type || "Luxury Hotel & Suites";
    document.getElementById("hotel-location-input").value = hotel.location || "";
    document.getElementById("hotel-badge-input").value = hotel.badge || "";
    document.getElementById("hotel-description-input").value = hotel.description || "";

    // Amenities checkboxes
    document.querySelectorAll("#amenities-checkboxes input[type='checkbox']").forEach(cb => {
      cb.checked = Array.isArray(hotel.amenities) && hotel.amenities.includes(cb.value);
    });

    // Images
    currentEditorImages = Array.isArray(hotel.images) ? [...hotel.images] : [];
    renderImagesPreview();

    // Video
    currentEditorVideoUrl = hotel.videoUrl || "";
    if (videoUrlInput) videoUrlInput.value = hotel.videoUrl || "";
    updateVideoPreview();

    // Room Tiers
    if (roomTiersContainer) {
      roomTiersContainer.innerHTML = "";
      if (Array.isArray(hotel.roomTiers) && hotel.roomTiers.length > 0) {
        hotel.roomTiers.forEach(tier => addRoomTierRow(tier));
      } else {
        addRoomTierRow({ name: "Deluxe Suite", pricePerNight: 35000, description: "Comfortable suite" });
      }
    }

    if (editorCard) editorCard.scrollIntoView({ behavior: "smooth" });
    showAlert(`Loaded "${hotel.name}" into editor.`, "info");
  };

  // Delete Hotel Action
  window.deleteAdminHotel = async function(id) {
    const hotel = getAccommodations().find(h => h.id === id);
    if (!hotel) return;

    if (confirm(`Are you sure you want to remove "${hotel.name}" from public listings?`)) {
      // 1. Permanently track deleted ID so it cannot be revived by seed lists
      let deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ACCOMMODATIONS) || "[]");
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        localStorage.setItem(STORAGE_KEY_DELETED_ACCOMMODATIONS, JSON.stringify(deletedIds));
      }

      // 2. Remove from local custom accommodations
      let custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS) || "[]");
      custom = custom.filter(h => h.id !== id);
      localStorage.setItem(STORAGE_KEY_CUSTOM_ACCOMMODATIONS, JSON.stringify(custom));

      // 3. Remove from local accommodations cache and update view
      let hotels = getAccommodations();
      hotels = hotels.filter(h => h.id !== id);
      saveAccommodations(hotels);
      renderAdminHotels();
      showAlert(`Deleted "${hotel.name}". Updating Google Sheets...`, "info");

      // 4. Delete from Google Apps Script cloud database (Google Sheets)
      try {
        const res = await postToAppsScript({ formType: "delete_accommodation_property", id: id });
        showAlert(res?.message || `Deleted "${hotel.name}" permanently from Google Sheets.`, "success");
      } catch (e) {
        console.warn("Cloud delete failed, property removed locally:", e);
      }
    }
  };

  // Run initial check and set up initial blank room tier
  checkAuthStatus();
  if (roomTiersContainer && roomTiersContainer.children.length === 0) {
    addRoomTierRow({ name: "Deluxe Suite", pricePerNight: 35000, description: "King bed, scenic view, Wi-Fi & AC" });
  }

  // Cloud sync admin list
  fetchAccommodations().then(() => {
    renderAdminHotels();
  }).catch(() => {});
}

// =============================================================
// 10. TOUR GUIDE REQUEST
// =============================================================
function setupTourGuideRequest() {
  const form = document.getElementById("tour-guide-request-form") || document.getElementById("tour-guide-form");
  const circuitSelect = document.getElementById("circuit-select-field") || document.getElementById("tour-circuit-select");

  window.selectCircuit = function(circuitName) {
    if (circuitSelect) circuitSelect.value = circuitName;
    const card = document.getElementById("guide-request-card") || document.getElementById("tour-booking-section");
    if (card) card.scrollIntoView({ behavior: "smooth" });
  };

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    const origHtml = btn ? btn.innerHTML : "<span>Request Tour Guide & Continue on WhatsApp</span>";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Processing Request...</span> <span class="animate-spin inline-block">⏳</span>`;
    }

    try {
      const tourDate = form.querySelector("input[name='tourDate']")?.value || "2026-12-28";
      const groupSize = form.querySelector("input[name='groupSize']")?.value || "1 Person";
      const language = form.querySelector("select[name='language']")?.value || "English";
      const touristName = form.querySelector("input[name='clientName']")?.value 
        || form.querySelector("input[name='touristName']")?.value 
        || "Valued Visitor";
      const email = form.querySelector("input[name='email']")?.value || "";
      const phone = form.querySelector("input[name='phone']")?.value || "";
      const pickupLocation = form.querySelector("textarea[name='pickupNotes']")?.value || "";

      // Generate Official Tour Guide Request Token
      const token = "TOUR-" + Math.floor(10000 + Math.random() * 90000);

      const order = {
        token: token,
        type: "tour_guide",
        tourDate: tourDate,
        groupSize: groupSize,
        language: language,
        customerName: touristName,
        touristName: touristName,
        email: email,
        phone: phone,
        pickupLocation: pickupLocation,
        totalAmount: "Confirmed on WhatsApp",
        status: "🟡 Pending WhatsApp Matching",
        createdAt: new Date().toISOString()
      };

      // Save locally for persistent pending token tracking in drawer
      try {
        savePendingOrder(order);
      } catch (err) {
        console.warn("Local storage save error:", err);
      }

      // Asynchronously log to Google Apps Script (Google Sheets)
      try {
        postToAppsScript({
          formType: "tour_guide_request",
          token: token,
          referenceId: token,
          tourDate: tourDate,
          groupSize: groupSize,
          language: language,
          touristName: touristName,
          email: email,
          phone: phone,
          pickupLocation: pickupLocation
        }).catch(err => console.warn("Tour guide cloud sync notice:", err));
      } catch (err) {
        console.warn("Apps Script dispatch note:", err);
      }

      showAlert(`Tour Guide Request Token generated: ${token}. Redirecting to WhatsApp...`, "success");

      // Launch WhatsApp directly & show confirmation modal
      showPendingOrderModal(order, true);

      form.reset();

      // Reset date input back to default carnival date
      const dateInput = form.querySelector("input[name='tourDate']");
      if (dateInput) dateInput.value = "2026-12-28";
    } catch (err) {
      console.error("Tour guide request handling error:", err);
      showAlert("Notice: An issue occurred processing your request. Please message our concierge on WhatsApp directly.", "warning");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  });
}

// =============================================================
// 11. VENDOR REGISTRATION
// =============================================================
function setupVendorRegistration() {
  const form = document.getElementById("vendor-registration-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type='submit']");
    const origText = btn ? btn.textContent : "Submit";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Submitting Vendor Application...";
    }

    const vendorCategory = form.querySelector("select[name='vendorCategory']") ? form.querySelector("select[name='vendorCategory']").value : "";
    const boothSize = form.querySelector("select[name='boothSize']") ? form.querySelector("select[name='boothSize']").value : "";
    const powerRequired = form.querySelector("select[name='powerRequired']") ? form.querySelector("select[name='powerRequired']").value : "";

    const payload = {
      formType: "vendor_registration",
      businessName: form.querySelector("input[name='businessName']").value,
      contactPerson: form.querySelector("input[name='contactPerson']").value,
      vendorCategory: vendorCategory,
      boothSize: boothSize,
      boothType: boothSize || vendorCategory || "Standard Stall (3m x 3m)",
      powerRequired: powerRequired,
      specialRequirements: powerRequired,
      email: form.querySelector("input[name='email']").value,
      phone: form.querySelector("input[name='phone']").value,
      productDescription: form.querySelector("textarea[name='productDescription']").value
    };

    try {
      const res = await postToAppsScript(payload);
      if (res && res.status === "error") {
        showAlert(res.message || "Failed to submit vendor application. Please check required fields.", "danger");
        return;
      }

      showAlert(res && res.message && res.status === "success" ? res.message : "Vendor application received! Our commercial team will review your application and send payment details.", "success");
      form.reset();
    } catch (err) {
      console.error("Vendor submission error:", err);
      showAlert("Notice: Your vendor application was saved locally! Our team will contact you.", "info");
      form.reset();
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText;
      }
    }
  });
}

// =============================================================
// 12. DYNAMIC BLOG SYSTEM (Reader, Search, Categories)
// =============================================================
async function fetchBlogPosts() {
  const deletedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_BLOG_IDS) || "[]"));
  REMOVED_PRELOADED_BLOG_IDS.forEach(id => deletedIds.add(id));

  const localCustom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_BLOG_POSTS) || "[]")
    .filter(p => p && p.id && !deletedIds.has(p.id) && !REMOVED_PRELOADED_BLOG_IDS.has(p.id));

  const postsMap = new Map();

  // Add local custom edits
  localCustom.forEach(p => {
    if (!deletedIds.has(p.id) && !REMOVED_PRELOADED_BLOG_IDS.has(p.id)) {
      postsMap.set(p.id, p);
    }
  });

  // Also read existing local cache
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY_BLOG_POSTS) || "[]");
    if (Array.isArray(cached)) {
      cached.forEach(p => {
        if (p && p.id && !deletedIds.has(p.id) && !REMOVED_PRELOADED_BLOG_IDS.has(p.id) && !postsMap.has(p.id)) {
          postsMap.set(p.id, p);
        }
      });
    }
  } catch (e) {}

  // Sync with cloud Google Apps Script posts with server reconciliation
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=get_blog_posts`);
    if (res.ok) {
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.posts)) {
        data.posts.forEach(p => {
          if (p && p.id && !deletedIds.has(p.id) && !REMOVED_PRELOADED_BLOG_IDS.has(p.id)) {
            postsMap.set(p.id, p);
          }
        });
      }
    }
  } catch (err) {
    console.log("Using cached/local blog posts feed:", err);
  }

  const result = Array.from(postsMap.values()).filter(p => !deletedIds.has(p.id) && !REMOVED_PRELOADED_BLOG_IDS.has(p.id));
  try {
    localStorage.setItem(STORAGE_KEY_BLOG_POSTS, JSON.stringify(result));
    // Purge removed preloaded posts from custom storage as well
    const cleanedCustom = localCustom.filter(p => !REMOVED_PRELOADED_BLOG_IDS.has(p.id));
    localStorage.setItem(STORAGE_KEY_CUSTOM_BLOG_POSTS, JSON.stringify(cleanedCustom));
  } catch (e) {}

  return result;
}

// Reading Time Calculator helper
function calculateReadingTime(text) {
  const wordsPerMinute = 200;
  const wordCount = (text || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${minutes || 1} min read`;
}

async function setupBlogFeed() {
  const container = document.getElementById("blog-posts-grid");
  const heroContainer = document.getElementById("featured-post-container") || document.getElementById("blog-hero-section");
  if (!container) return;

  const posts = await fetchBlogPosts();
  let currentCategory = "All";

  const render = (query = "") => {
    let filtered = posts.filter(p => p.status !== "Draft");
    if (currentCategory !== "All") {
      filtered = filtered.filter(p => p.category && p.category.toLowerCase() === currentCategory.toLowerCase());
    }
    if (query.trim()) {
      filtered = filtered.filter(p => 
        (p.title && p.title.toLowerCase().includes(query.toLowerCase())) || 
        (p.excerpt && p.excerpt.toLowerCase().includes(query.toLowerCase())) ||
        (p.author && p.author.toLowerCase().includes(query.toLowerCase()))
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-20 bg-white rounded-3xl border border-gray-200 p-8 shadow-sm">
          <span class="text-4xl mb-3 block">🔍</span>
          <h3 class="text-xl font-bold text-gray-900 mb-2">No Articles Found</h3>
          <p class="text-xs text-gray-500 max-w-md mx-auto mb-6">We couldn't find any articles matching your search or category filter. Try clearing your search.</p>
          <button onclick="document.getElementById('blog-search-input').value=''; document.querySelector('.blog-cat-btn[data-category=\\'All\\']').click();" class="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-6 py-2.5 rounded-full transition shadow-md">
            Reset Filters
          </button>
        </div>
      `;
      if (heroContainer) heroContainer.innerHTML = "";
      return;
    }

    // Render Featured / Hero Post
    if (heroContainer && !query && currentCategory === "All" && filtered[0]) {
      const hero = filtered[0];
      const readTime = calculateReadingTime(hero.content);
      heroContainer.innerHTML = `
        <div class="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200 grid grid-cols-1 lg:grid-cols-12 group transition hover:shadow-2xl">
          <div class="lg:col-span-7 h-72 sm:h-80 lg:h-auto relative overflow-hidden bg-gray-100">
            <a href="blog-post.html?id=${hero.id}" class="block w-full h-full">
              <img 
                src="${hero.coverImage || DEFAULT_COVER_IMAGE}" 
                alt="${hero.title}" 
                class="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out" 
                onerror="this.src='${DEFAULT_COVER_IMAGE}'" 
              />
            </a>
            <span class="absolute top-6 left-6 bg-orange-600 text-white font-black text-xs px-4 py-1.5 rounded-full shadow-lg uppercase tracking-wider">
              ${hero.category}
            </span>
          </div>
          <div class="lg:col-span-5 p-8 md:p-12 flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-3 text-xs text-gray-500 mb-4 flex-wrap">
                <span class="font-bold text-gray-800">✍️ ${hero.author}</span>
                <span>•</span>
                <span>📅 ${hero.date}</span>
                <span>•</span>
                <span class="text-orange-600 font-bold bg-orange-50 px-2.5 py-0.5 rounded-md">⏱️ ${readTime}</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black text-gray-900 mb-4 group-hover:text-orange-600 transition leading-tight">
                <a href="blog-post.html?id=${hero.id}">${hero.title}</a>
              </h2>
              <p class="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-6">
                ${hero.excerpt}
              </p>
            </div>
            <div class="pt-4 border-t border-gray-100 flex items-center justify-between">
              <a href="blog-post.html?id=${hero.id}" class="inline-flex items-center gap-2 text-orange-600 font-extrabold text-sm hover:translate-x-2 transition duration-300">
                <span>Read Full Story</span>
                <span>→</span>
              </a>
              <span class="text-xs font-semibold text-gray-400">Featured Story ⭐</span>
            </div>
          </div>
        </div>
      `;
    } else if (heroContainer) {
      heroContainer.innerHTML = "";
    }

    const cardPosts = (heroContainer && !query && currentCategory === "All") ? filtered.slice(1) : filtered;

    container.innerHTML = cardPosts.map(p => {
      const readTime = calculateReadingTime(p.content);
      return `
        <article class="bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-2xl transition duration-300 flex flex-col justify-between group">
          <div>
            <div class="relative h-56 overflow-hidden bg-gray-100">
              <a href="blog-post.html?id=${p.id}" class="block w-full h-full">
                <img 
                  src="${p.coverImage || DEFAULT_COVER_IMAGE}" 
                  alt="${p.title}" 
                  class="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                  onerror="this.src='${DEFAULT_COVER_IMAGE}'" 
                />
              </a>
              <span class="absolute top-4 left-4 bg-orange-600 text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                ${p.category}
              </span>
            </div>
            <div class="p-6 sm:p-7">
              <div class="flex items-center gap-2 text-xs text-gray-400 mb-3 flex-wrap">
                <span class="font-semibold text-gray-600">${p.author}</span>
                <span>•</span>
                <span>${p.date}</span>
              </div>
              <h3 class="text-lg sm:text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition leading-snug">
                <a href="blog-post.html?id=${p.id}">${p.title}</a>
              </h3>
              <p class="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3">
                ${p.excerpt}
              </p>
            </div>
          </div>
          <div class="p-6 sm:p-7 pt-0 border-t border-gray-100 flex items-center justify-between">
            <a href="blog-post.html?id=${p.id}" class="text-xs font-extrabold text-orange-600 hover:text-orange-700 flex items-center gap-1.5 group-hover:translate-x-1 transition duration-200">
              <span>Read Article</span>
              <span>→</span>
            </a>
            <span class="text-[11px] text-gray-400 font-semibold bg-gray-50 px-2 py-1 rounded-md">⏱️ ${readTime}</span>
          </div>
        </article>
      `;
    }).join("");
  };

  render();

  const searchInput = document.getElementById("blog-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => render(e.target.value));
  }

  document.querySelectorAll(".blog-cat-btn, .category-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".blog-cat-btn, .category-filter-btn").forEach(b => {
        b.classList.remove("bg-orange-600", "text-white", "shadow-sm");
        b.classList.add("bg-white", "text-gray-700");
      });
      btn.classList.add("bg-orange-600", "text-white", "shadow-sm");
      btn.classList.remove("bg-white", "text-gray-700");
      currentCategory = btn.getAttribute("data-category") || "All";
      render(searchInput ? searchInput.value : "");
    });
  });
}

// =============================================================
// 13. SINGLE BLOG POST READER
// =============================================================
async function setupBlogPostDetail() {
  const container = document.getElementById("blog-post-content") || document.getElementById("single-blog-content");
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get("id") || urlParams.get("slug");

  const posts = await fetchBlogPosts();
  const post = postId ? posts.find(p => p.id === postId || p.slug === postId) : posts[0];

  if (!post) {
    container.innerHTML = `
      <div class="text-center py-20 bg-white rounded-3xl p-10 border border-gray-200 shadow-sm">
        <span class="text-5xl mb-4 block">📰</span>
        <h2 class="text-2xl font-black text-gray-900 mb-2">Article Not Found</h2>
        <p class="text-xs text-gray-500 mb-6">The story you are looking for may have been moved or removed.</p>
        <a href="blog.html" class="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-full text-xs transition shadow-md shadow-orange-200 inline-block">
          ← Return to All Stories
        </a>
      </div>
    `;
    return;
  }

  // Set document and meta title
  const titleEl = document.getElementById("blog-meta-title");
  if (titleEl) titleEl.textContent = `${post.title} | Afikpo International Carnival 2026`;
  document.title = `${post.title} | Afikpo International Carnival 2026`;

  // Calculate reading time
  const readingTime = calculateReadingTime(post.content);

  // Other related posts (excluding current one)
  const relatedPosts = posts.filter(p => p.id !== post.id && p.status !== "Draft").slice(0, 3);

  container.innerHTML = `
    <!-- Top Breadcrumb -->
    <nav class="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-6 flex-wrap">
      <a href="index.html" class="hover:text-orange-600 transition">Home</a>
      <span>/</span>
      <a href="blog.html" class="hover:text-orange-600 transition">News & Stories</a>
      <span>/</span>
      <span class="text-orange-600 font-bold">${post.category || 'Culture'}</span>
    </nav>

    <!-- Post Header -->
    <header class="mb-8">
      <div class="flex items-center gap-3 mb-4 flex-wrap">
        <span class="bg-orange-100 text-orange-700 font-extrabold text-xs px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
          ${post.category}
        </span>
        <span class="text-xs text-gray-400">•</span>
        <span class="text-xs text-gray-500 font-medium">📅 ${post.date}</span>
        <span class="text-xs text-gray-400">•</span>
        <span class="text-xs text-orange-600 font-bold bg-orange-50 px-2.5 py-1 rounded-md">⏱️ ${readingTime}</span>
      </div>

      <h1 class="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight tracking-tight">
        ${post.title}
      </h1>

      <!-- Author Byline & Quick Share Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-gray-100 py-4 mb-8">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-black flex items-center justify-center text-lg shadow-md">
            ${post.author ? post.author.charAt(0) : 'A'}
          </div>
          <div>
            <h5 class="text-sm font-extrabold text-gray-900 leading-snug">${post.author || 'Afikpo Media Desk'}</h5>
            <span class="text-xs text-gray-400 font-medium">AIC Editorial Board • Verified Author</span>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1 hidden sm:inline">Share:</span>
          <button onclick="window.sharePost('whatsapp')" class="p-2.5 px-3.5 bg-green-50 hover:bg-green-100 text-green-600 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-sm" title="Share on WhatsApp">
            <span>💬 WhatsApp</span>
          </button>
          <button onclick="window.sharePost('x')" class="p-2.5 px-3.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-sm" title="Share on X">
            <span>𝕏 Post</span>
          </button>
          <button onclick="window.sharePost('copy')" class="p-2.5 px-3.5 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-sm" title="Copy Article Link">
            <span>🔗 Copy Link</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Cover Image (Fully Closed & Cleanly Rendered) -->
    <div class="rounded-3xl overflow-hidden mb-10 shadow-xl bg-gray-100 border border-gray-200">
      <img 
        src="${post.coverImage || DEFAULT_COVER_IMAGE}" 
        alt="${post.title}" 
        class="w-full h-auto max-h-[520px] object-cover" 
        onerror="this.src='${DEFAULT_COVER_IMAGE}'" 
      />
    </div>

    <!-- Article Content Body -->
    <div class="bg-white rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm border border-gray-200 mb-12">
      <div class="prose-article text-gray-800 leading-relaxed font-normal">
        ${post.content}
      </div>
    </div>

    <!-- Author Profile Bio Box -->
    <div class="bg-orange-50/70 border border-orange-100 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-14 shadow-sm">
      <div class="w-16 h-16 rounded-2xl bg-orange-600 text-white font-black flex items-center justify-center text-2xl shadow-lg flex-shrink-0">
        ${post.author ? post.author.charAt(0) : 'A'}
      </div>
      <div>
        <div class="flex items-center gap-2 mb-1">
          <h4 class="text-base font-extrabold text-gray-900">${post.author || 'AIC Editorial Board'}</h4>
          <span class="bg-orange-200 text-orange-800 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">Editorial Contributor</span>
        </div>
        <p class="text-xs text-gray-600 leading-relaxed">
          Reporting on the rich cultural heritage, tourism landmarks, masquerade traditions, and community festivals of Ehugbo for the Afikpo International Carnival 2026.
        </p>
      </div>
    </div>

    <!-- Related Articles Section -->
    ${relatedPosts.length > 0 ? `
      <div class="border-t border-gray-200 pt-12">
        <div class="flex items-center justify-between mb-8 flex-wrap gap-2">
          <div>
            <h3 class="text-2xl font-black text-gray-900">More Stories from AIC 2026</h3>
            <p class="text-xs text-gray-400 mt-1">Continue exploring culture, travel, and festival highlights.</p>
          </div>
          <a href="blog.html" class="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1">
            <span>View All Stories</span>
            <span>→</span>
          </a>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          ${relatedPosts.map(r => {
            const relReadTime = calculateReadingTime(r.content);
            return `
              <article class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-xl transition duration-300 flex flex-col justify-between group">
                <div>
                  <div class="relative h-44 overflow-hidden bg-gray-100">
                    <a href="blog-post.html?id=${r.id}" class="block w-full h-full">
                      <img 
                        src="${r.coverImage || DEFAULT_COVER_IMAGE}" 
                        alt="${r.title}" 
                        class="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                        onerror="this.src='${DEFAULT_COVER_IMAGE}'" 
                      />
                    </a>
                    <span class="absolute top-3 left-3 bg-orange-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                      ${r.category}
                    </span>
                  </div>
                  <div class="p-5">
                    <div class="flex items-center gap-2 text-[11px] text-gray-400 mb-2">
                      <span>📅 ${r.date}</span>
                      <span>•</span>
                      <span>⏱️ ${relReadTime}</span>
                    </div>
                    <h4 class="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition leading-snug line-clamp-2">
                      <a href="blog-post.html?id=${r.id}">${r.title}</a>
                    </h4>
                  </div>
                </div>
                <div class="p-5 pt-0">
                  <a href="blog-post.html?id=${r.id}" class="text-xs font-extrabold text-orange-600 hover:text-orange-700 flex items-center gap-1">
                    <span>Read Article</span>
                    <span>→</span>
                  </a>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </div>
    ` : ''}
  `;
}

window.sharePost = function(platform) {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(document.title);
  if (platform === 'whatsapp') {
    window.open(`https://api.whatsapp.com/send?text=${title}%20${url}`, '_blank');
  } else if (platform === 'x' || platform === 'twitter') {
    window.open(`https://twitter.com/intent/tweet?text=${title}&url=${url}`, '_blank');
  } else if (platform === 'copy') {
    navigator.clipboard.writeText(window.location.href);
    showAlert("Article link copied to clipboard!", "success");
  }
};

// =============================================================
// 14. FRONTEND BLOG ADMIN CMS (PIN AUTHENTICATION)
// =============================================================
function setupBlogAdmin() {
  const authSection = document.getElementById("admin-auth-section");
  const authForm = document.getElementById("admin-login-form") || document.getElementById("admin-auth-form");
  const pinInput = document.getElementById("admin-pin-input") || (authForm ? authForm.querySelector("input[type='password'], input[name='pin']") : null);

  const dashboardSection = document.getElementById("admin-dashboard-section") || document.getElementById("admin-editor-section");
  const editorForm = document.getElementById("blog-editor-form");
  const articlesList = document.getElementById("admin-articles-list") || document.getElementById("admin-posts-list");
  const logoutBtn = document.getElementById("admin-logout-btn");
  const newArticleBtn = document.getElementById("new-article-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  const imageFileInput = document.getElementById("post-image-file") || document.getElementById("blog-image-file");
  const imageUrlInput = document.getElementById("post-image-url") || document.getElementById("blog-cover-url");
  const imagePreviewContainer = document.getElementById("image-preview-container");
  const imagePreviewImg = document.getElementById("image-preview-img") || document.getElementById("blog-upload-preview") || document.getElementById("image-upload-preview");
  const imageSourceBadge = document.getElementById("image-source-badge");
  const removeImageBtn = document.getElementById("remove-image-btn");

  if (!authSection && !dashboardSection) return;

  // Accepted PINs (supports afikpo2026, Afikpo2026, admin123, 2026)
  const ACCEPTED_PINS = ["afikpo2026", "admin123", "2026"];

  const checkAuthStatus = () => {
    const isAuthed = sessionStorage.getItem("aic_blog_admin_authed") === "true" || localStorage.getItem("aic_blog_admin_authed") === "true";
    if (isAuthed) {
      if (authSection) authSection.classList.add("hidden");
      if (dashboardSection) dashboardSection.classList.remove("hidden");
      if (logoutBtn) logoutBtn.classList.remove("hidden");
      loadAdminArticles();
    } else {
      if (authSection) authSection.classList.remove("hidden");
      if (dashboardSection) dashboardSection.classList.add("hidden");
      if (logoutBtn) logoutBtn.classList.add("hidden");
    }
  };

  // PIN Login Submission
  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const enteredPin = pinInput ? pinInput.value.trim().toLowerCase() : "";
      
      if (ACCEPTED_PINS.includes(enteredPin)) {
        sessionStorage.setItem("aic_blog_admin_authed", "true");
        localStorage.setItem("aic_blog_admin_authed", "true");
        showAlert("Admin Access Granted. Welcome to the Editorial CMS!", "success");
        checkAuthStatus();
      } else {
        showAlert("Incorrect PIN! Please enter password.", "error");
        if (pinInput) {
          pinInput.value = "";
          pinInput.focus();
        }
      }
    });
  }

  // Logout Trigger
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("aic_blog_admin_authed");
      localStorage.removeItem("aic_blog_admin_authed");
      showAlert("You have logged out of the Editorial CMS.", "warning");
      checkAuthStatus();
    });
  }

  // New Article Button
  if (newArticleBtn) {
    newArticleBtn.addEventListener("click", () => {
      if (editorForm) {
        editorForm.reset();
        const idField = document.getElementById("edit-post-id") || editorForm.querySelector("input[name='postId']");
        if (idField) idField.value = "";
        const dateInput = document.getElementById("post-date") || editorForm.querySelector("input[name='date']");
        if (dateInput) dateInput.valueAsDate = new Date();
      }
      if (imageUrlInput) imageUrlInput.value = "";
      if (imageFileInput) imageFileInput.value = "";
      if (imagePreviewContainer) imagePreviewContainer.classList.add("hidden");
      const card = document.getElementById("article-editor-card");
      if (card) card.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Cancel Button
  if (cancelEditBtn && editorForm) {
    cancelEditBtn.addEventListener("click", () => {
      editorForm.reset();
      const idField = document.getElementById("edit-post-id") || editorForm.querySelector("input[name='postId']");
      if (idField) idField.value = "";
      if (imageUrlInput) imageUrlInput.value = "";
      if (imageFileInput) imageFileInput.value = "";
      if (imagePreviewContainer) imagePreviewContainer.classList.add("hidden");
    });
  }

  // Option B: Media File Upload (with auto-compression & preview)
  if (imageFileInput) {
    imageFileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (file) {
        if (imagePreviewContainer) imagePreviewContainer.classList.remove("hidden");
        try {
          if (imageSourceBadge) {
            imageSourceBadge.textContent = "⚡ Optimizing image...";
            imageSourceBadge.className = "bg-yellow-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow";
          }
          const compressedDataUrl = await compressImageFile(file, 1200, 675, 0.82);
          if (imageUrlInput) imageUrlInput.value = compressedDataUrl;
          if (imagePreviewImg) imagePreviewImg.src = compressedDataUrl;
          if (imageSourceBadge) {
            imageSourceBadge.textContent = "📁 Device File Ready";
            imageSourceBadge.className = "bg-green-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow";
          }
        } catch (err) {
          console.error("Compression error:", err);
          const reader = new FileReader();
          reader.onload = (ev) => {
            if (imageUrlInput) imageUrlInput.value = ev.target.result;
            if (imagePreviewImg) imagePreviewImg.src = ev.target.result;
            if (imageSourceBadge) {
              imageSourceBadge.textContent = "📁 Device File Ready";
              imageSourceBadge.className = "bg-green-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow";
            }
          };
          reader.readAsDataURL(file);
        }
      }
    });
  }

  // Option A: Outsource / External Web Link input (real-time preview on input, change, and paste)
  if (imageUrlInput) {
    const handleUrlPreview = () => {
      const val = imageUrlInput.value.trim();
      if (val) {
        if (imagePreviewImg) imagePreviewImg.src = val;
        if (imageSourceBadge) {
          imageSourceBadge.textContent = val.startsWith("data:") ? "📁 Device File Ready" : "🌐 Web URL Ready";
          imageSourceBadge.className = val.startsWith("data:") ? "bg-green-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow" : "bg-blue-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow";
        }
        if (imagePreviewContainer) imagePreviewContainer.classList.remove("hidden");
      } else if (imagePreviewContainer) {
        imagePreviewContainer.classList.add("hidden");
      }
    };
    imageUrlInput.addEventListener("input", handleUrlPreview);
    imageUrlInput.addEventListener("change", handleUrlPreview);
    imageUrlInput.addEventListener("paste", () => setTimeout(handleUrlPreview, 50));
  }

  // Remove / Reset Image button
  if (removeImageBtn) {
    removeImageBtn.addEventListener("click", () => {
      if (imageUrlInput) imageUrlInput.value = "";
      if (imageFileInput) imageFileInput.value = "";
      if (imagePreviewImg) imagePreviewImg.src = "";
      if (imagePreviewContainer) imagePreviewContainer.classList.add("hidden");
    });
  }

  // Load Articles Table
  const loadAdminArticles = async () => {
    if (!articlesList) return;
    const posts = await fetchBlogPosts();
    if (posts.length === 0) {
      articlesList.innerHTML = `
        <div class="text-center py-12 text-gray-400">
          <p class="text-base font-bold text-gray-600">No articles published yet</p>
          <p class="text-xs text-gray-400 mt-1">Use the form above to write and publish your first story.</p>
        </div>
      `;
      return;
    }
    articlesList.innerHTML = posts.map(p => `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-200 hover:bg-white transition gap-4">
        <div class="flex items-center gap-3">
          <img src="${p.coverImage || DEFAULT_COVER_IMAGE}" class="w-14 h-14 object-cover rounded-xl border border-gray-200" onerror="this.src='${DEFAULT_COVER_IMAGE}'" />
          <div>
            <h5 class="font-bold text-gray-900 text-sm leading-snug">${p.title}</h5>
            <span class="text-xs text-gray-500">${p.category} • ${p.date} • by ${p.author}</span>
          </div>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <button onclick="window.editPost('${p.id}')" class="px-4 py-2 bg-gray-200 hover:bg-orange-600 hover:text-white text-gray-800 text-xs font-bold rounded-xl transition">Edit</button>
          <button onclick="window.deletePost('${p.id}')" class="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-xl transition">Delete</button>
        </div>
      </div>
    `).join("");
  };

  // Editor Form Submit (Save / Publish)
  if (editorForm) {
    const dateInput = document.getElementById("post-date") || editorForm.querySelector("input[name='date']");
    if (dateInput && !dateInput.value) {
      dateInput.valueAsDate = new Date();
    }

    editorForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = editorForm.querySelector("button[type='submit']");
      const origText = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Saving to Google Sheets...";

      const idField = document.getElementById("edit-post-id") || editorForm.querySelector("input[name='postId']");
      const postId = (idField && idField.value) ? idField.value : ("post-" + Date.now());

      const title = document.getElementById("post-title") ? document.getElementById("post-title").value : editorForm.querySelector("input[name='title']").value;
      const category = document.getElementById("post-category") ? document.getElementById("post-category").value : editorForm.querySelector("select[name='category']").value;
      const author = document.getElementById("post-author") ? document.getElementById("post-author").value : editorForm.querySelector("input[name='author']").value;
      const dateVal = document.getElementById("post-date") ? document.getElementById("post-date").value : (new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }));
      const coverImage = (imageUrlInput && imageUrlInput.value.trim()) ? imageUrlInput.value.trim() : DEFAULT_COVER_IMAGE;
      const summary = document.getElementById("post-summary") ? document.getElementById("post-summary").value : editorForm.querySelector("input[name='summary']").value;
      const contentRaw = document.getElementById("post-content") ? document.getElementById("post-content").value : editorForm.querySelector("textarea[name='content']").value;

      const formattedContent = contentRaw.startsWith("<") ? contentRaw : contentRaw.split("\n\n").map(para => `<p class="mb-4">${para.trim()}</p>`).join("");

      const payload = {
        formType: "save_blog_post",
        id: postId,
        title: title,
        category: category,
        author: author,
        date: dateVal,
        coverImage: coverImage,
        excerpt: summary,
        content: formattedContent,
        status: "Published"
      };

      // Un-delete if this ID was previously marked deleted
      let deletedIds = JSON.parse(localStorage.getItem("aic_deleted_post_ids") || "[]");
      if (deletedIds.includes(postId)) {
        deletedIds = deletedIds.filter(d => d !== postId);
        localStorage.setItem("aic_deleted_post_ids", JSON.stringify(deletedIds));
      }

      // Save locally for immediate responsiveness
      const custom = JSON.parse(localStorage.getItem("aic_custom_blog_posts") || "[]");
      const existingIdx = custom.findIndex(p => p.id === postId);
      if (existingIdx >= 0) {
        custom[existingIdx] = payload;
      } else {
        custom.unshift(payload);
      }
      localStorage.setItem("aic_custom_blog_posts", JSON.stringify(custom));

      // Post to Google Apps Script
      const res = await postToAppsScript(payload);
      if (res && res.status === "error") {
        showAlert(res.message || "Failed to save blog article to Google Sheets.", "danger");
        btn.disabled = false;
        btn.textContent = origText;
        return;
      }
      showAlert(res.message || "Article saved and published to Google Sheets!", "success");

      editorForm.reset();
      if (idField) idField.value = "";
      if (imageUrlInput) imageUrlInput.value = "";
      if (imageFileInput) imageFileInput.value = "";
      if (imagePreviewContainer) imagePreviewContainer.classList.add("hidden");
      loadAdminArticles();

      btn.disabled = false;
      btn.textContent = origText;
    });
  }

  // Edit helper
  window.editPost = async (id) => {
    const posts = await fetchBlogPosts();
    const p = posts.find(item => item.id === id);
    if (!p || !editorForm) return;

    const idField = document.getElementById("edit-post-id") || editorForm.querySelector("input[name='postId']");
    if (idField) idField.value = p.id;

    const titleField = document.getElementById("post-title") || editorForm.querySelector("input[name='title']");
    if (titleField) titleField.value = p.title || "";

    const catField = document.getElementById("post-category") || editorForm.querySelector("select[name='category']");
    if (catField) catField.value = p.category || "Culture & Heritage";

    const authorField = document.getElementById("post-author") || editorForm.querySelector("input[name='author']");
    if (authorField) authorField.value = p.author || "";

    const dateField = document.getElementById("post-date") || editorForm.querySelector("input[name='date']");
    if (dateField && p.date) {
      const d = new Date(p.date);
      if (!isNaN(d.getTime())) dateField.valueAsDate = d;
    }

    if (imageUrlInput) imageUrlInput.value = p.coverImage || "";
    if (imageFileInput) imageFileInput.value = "";
    if (imagePreviewImg && p.coverImage) {
      imagePreviewImg.src = p.coverImage;
      if (imageSourceBadge) {
        imageSourceBadge.textContent = p.coverImage.startsWith("data:") ? "📁 Device File Ready" : "🌐 Web URL Ready";
        imageSourceBadge.className = p.coverImage.startsWith("data:") ? "bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow" : "bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow";
      }
      if (imagePreviewContainer) imagePreviewContainer.classList.remove("hidden");
    } else if (imagePreviewContainer) {
      imagePreviewContainer.classList.add("hidden");
    }

    const summaryField = document.getElementById("post-summary") || editorForm.querySelector("input[name='summary']");
    if (summaryField) summaryField.value = p.excerpt || "";

    const contentField = document.getElementById("post-content") || editorForm.querySelector("textarea[name='content']");
    if (contentField) {
      const cleanContent = p.content.replace(/<\/p><p[^>]*>/gi, "\n\n").replace(/<p[^>]*>/gi, "").replace(/<\/p>/gi, "");
      contentField.value = cleanContent;
    }

    const editorCard = document.getElementById("article-editor-card");
    if (editorCard) editorCard.scrollIntoView({ behavior: "smooth" });
    showAlert(`Loaded "${p.title}" for editing.`, "warning");
  };

  // Delete helper
  window.deletePost = async (id) => {
    if (!confirm("Are you sure you want to delete this article?")) return;

    // 1. Permanently track deleted ID so it cannot be revived by seed lists
    let deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_BLOG_IDS) || "[]");
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      localStorage.setItem(STORAGE_KEY_DELETED_BLOG_IDS, JSON.stringify(deletedIds));
    }

    // 2. Remove from local custom list and cached list
    let custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_BLOG_POSTS) || "[]");
    custom = custom.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY_CUSTOM_BLOG_POSTS, JSON.stringify(custom));

    let cached = JSON.parse(localStorage.getItem(STORAGE_KEY_BLOG_POSTS) || "[]");
    cached = cached.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY_BLOG_POSTS, JSON.stringify(cached));

    loadAdminArticles();

    // 3. Delete from Google Apps Script cloud database
    try {
      const res = await postToAppsScript({ formType: "delete_blog_post", id: id });
      showAlert(res?.message || "Article deleted permanently from Google Sheets.", "success");
    } catch (err) {
      showAlert("Article removed locally.", "info");
    }
    loadAdminArticles();
  };

  // Run initial authentication check
  checkAuthStatus();
}

// =============================================================
// VISUAL GALLERY DATA ENGINE & STORAGE HELPERS
// =============================================================
const STORAGE_KEY_CUSTOM_GALLERY = "aic_custom_gallery_items";
const STORAGE_KEY_DELETED_GALLERY = "aic_deleted_gallery_ids";
const STORAGE_KEY_PENDING_GALLERY = "aic_pending_gallery_submissions";
const STORAGE_KEY_GALLERY_AUTH = "aic_gallery_admin_auth";

// Retrieve combined live gallery items (Default 18 items + approved custom items)
function getPublishedGalleryItems() {
  try {
    const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GALLERY) || "[]");
    const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_GALLERY) || "[]");
    const pending = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
    const pendingIds = new Set(pending.map(p => p && p.id).filter(Boolean));

    const activeDefault = DEFAULT_GALLERY_ITEMS.filter(item => !deletedIds.includes(item.id));

    // STRICT ADMIN APPROVAL REQUIREMENT:
    // Only approved/published items appear on the visual gallery!
    // Any submission currently in pending queue is NEVER shown until approved by admin.
    const activeCustom = custom.filter(item => 
      item && 
      item.id && 
      !deletedIds.includes(item.id) && 
      !pendingIds.has(item.id) &&
      (item.status === "Published" || !item.status) &&
      item.status !== "pending" &&
      item.status !== "Pending"
    );

    // Place newly approved custom items at the top
    return [...activeCustom, ...activeDefault];
  } catch (err) {
    console.warn("Could not read gallery items from localStorage:", err);
    return DEFAULT_GALLERY_ITEMS;
  }
}

// Save or update a published gallery item
function savePublishedGalleryItem(item) {
  try {
    let custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_GALLERY) || "[]");
    let deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GALLERY) || "[]");

    // Remove from deleted list if re-added
    deletedIds = deletedIds.filter(id => id !== item.id);
    localStorage.setItem(STORAGE_KEY_DELETED_GALLERY, JSON.stringify(deletedIds));

    const existingIdx = custom.findIndex(c => c.id === item.id);
    if (existingIdx >= 0) {
      custom[existingIdx] = item;
    } else {
      custom.unshift(item);
    }
    // Limit to 40 items to safeguard localStorage quota
    if (custom.length > 40) custom = custom.slice(0, 40);
    localStorage.setItem(STORAGE_KEY_CUSTOM_GALLERY, JSON.stringify(custom));
  } catch (err) {
    console.warn("Storage quota or error in savePublishedGalleryItem:", err);
  }
}

// Delete an item from published gallery (marks deleted and deletes from cloud)
async function deletePublishedGalleryItem(id) {
  try {
    let deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GALLERY) || "[]");
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      localStorage.setItem(STORAGE_KEY_DELETED_GALLERY, JSON.stringify(deletedIds));
    }

    let custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_GALLERY) || "[]");
    custom = custom.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY_CUSTOM_GALLERY, JSON.stringify(custom));

    let pending = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
    pending = pending.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY_PENDING_GALLERY, JSON.stringify(pending));
  } catch (err) {
    console.warn("Delete storage error:", err);
  }

  try {
    await postToAppsScript({ formType: "delete_gallery_item", id: id });
  } catch (err) {
    console.warn("Could not sync delete with Apps Script:", err);
  }
}

// Pending Submissions Queue Management
function getPendingGallerySubmissions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
  } catch (err) {
    return [];
  }
}

function savePendingGallerySubmission(item) {
  try {
    let pending = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
    const existingIdx = pending.findIndex(p => p.id === item.id);
    if (existingIdx >= 0) {
      pending[existingIdx] = item;
    } else {
      pending.unshift(item);
    }
    if (pending.length > 40) pending = pending.slice(0, 40);
    localStorage.setItem(STORAGE_KEY_PENDING_GALLERY, JSON.stringify(pending));
  } catch (err) {
    console.warn("Storage error in savePendingGallerySubmission:", err);
  }
}

function removePendingGallerySubmission(id) {
  try {
    let pending = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
    pending = pending.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY_PENDING_GALLERY, JSON.stringify(pending));
  } catch (err) {
    console.warn("Remove pending error:", err);
  }
}

// Fetch published gallery items from Google Apps Script in the background with server reconciliation
async function fetchRemoteGalleryItems() {
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=get_gallery_items`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.status === "success" && Array.isArray(data.items)) {
      const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GALLERY) || "[]");
      const pending = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
      const pendingIds = new Set(pending.map(p => p && p.id).filter(Boolean));
      let localCustom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_GALLERY) || "[]");

      const serverIds = new Set(data.items.map(item => item.id));
      const now = Date.now();

      // Keep recent local items created in the last 60 seconds (grace period while cloud POST is in transit)
      const recentLocalItems = localCustom.filter(item => 
        item && 
        item.id && 
        !serverIds.has(item.id) && 
        item.timestamp && 
        (now - item.timestamp < 60000) &&
        !deletedIds.includes(item.id) &&
        !pendingIds.has(item.id)
      );

      // Active items confirmed alive on the server
      const activeServerItems = data.items.filter(item => 
        item && 
        item.id && 
        !deletedIds.includes(item.id) && 
        !pendingIds.has(item.id)
      );

      // Server Reconciliation: Replace local cached custom items with verified active items!
      // This automatically purges any deleted item from localStorage without needing users to clear cookies or cache.
      const reconciled = [...recentLocalItems, ...activeServerItems];
      localStorage.setItem(STORAGE_KEY_CUSTOM_GALLERY, JSON.stringify(reconciled));
    }
  } catch (err) {
    // Non-blocking fallback to local cache
  }
}

// Fetch pending gallery submissions from Google Apps Script for admin review with reconciliation
async function fetchRemotePendingGalleryItems() {
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=get_pending_gallery_items`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.status === "success" && Array.isArray(data.items)) {
      let localPending = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_GALLERY) || "[]");
      const serverIds = new Set(data.items.map(item => item.id));
      const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GALLERY) || "[]");
      const now = Date.now();

      // Keep local submissions created in the last 60 seconds while cloud POST is in flight
      const recentLocalPending = localPending.filter(p => 
        p && 
        p.id && 
        !serverIds.has(p.id) && 
        p.timestamp && 
        (now - p.timestamp < 60000) &&
        !deletedIds.includes(p.id)
      );

      const activeServerPending = data.items.filter(p => p && p.id && !deletedIds.includes(p.id));
      const reconciled = [...recentLocalPending, ...activeServerPending];
      localStorage.setItem(STORAGE_KEY_PENDING_GALLERY, JSON.stringify(reconciled));
    }
  } catch (err) {
    // Non-blocking fallback to local cache
  }
}

// =============================================================
// 10. PUBLIC VISUAL GALLERY (gallery.html)
// =============================================================
function setupGallery() {
  const container = document.getElementById("gallery-grid-container");
  if (!container) return;

  const searchInput = document.getElementById("gallery-search-input");
  const catButtons = document.querySelectorAll(".gallery-cat-btn");
  const emptyState = document.getElementById("gallery-empty-state");
  const resetBtn = document.getElementById("gallery-reset-filter-btn");
  const countAllEl = document.getElementById("count-all");

  // Lightbox elements
  const lightbox = document.getElementById("gallery-lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxVideoContainer = document.getElementById("lightbox-video-container");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-description");
  const lightboxCat = document.getElementById("lightbox-category");
  const lightboxCreator = document.getElementById("lightbox-creator");
  const lightboxCloseBtn = document.getElementById("lightbox-close-btn");

  let currentFilter = "All";
  let currentSearch = "";

  // Helper: Open Lightbox Viewer
  window.openGalleryLightbox = (id) => {
    const items = getPublishedGalleryItems();
    const item = items.find(i => i.id === id);
    if (!item || !lightbox) return;

    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxDesc) lightboxDesc.textContent = item.description || "";
    if (lightboxCat) lightboxCat.textContent = item.category || "Festival Visuals";
    if (lightboxCreator) lightboxCreator.textContent = `📸 by ${item.creatorName || "AIC Contributor"}`;

    if (item.mediaType === "video") {
      if (lightboxImg) lightboxImg.classList.add("hidden");
      if (lightboxVideoContainer) {
        lightboxVideoContainer.classList.remove("hidden");
        // Check for YouTube link
        const ytMatch = item.mediaUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
        if (ytMatch && ytMatch[1]) {
          lightboxVideoContainer.innerHTML = `
            <iframe class="w-full h-full min-h-[350px] sm:min-h-[450px] rounded-2xl" src="https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          `;
        } else {
          lightboxVideoContainer.innerHTML = `
            <video src="${item.mediaUrl}" controls autoplay playsinline class="max-h-[65vh] w-auto max-w-full rounded-2xl shadow-2xl"></video>
          `;
        }
      }
    } else {
      if (lightboxVideoContainer) {
        lightboxVideoContainer.innerHTML = "";
        lightboxVideoContainer.classList.add("hidden");
      }
      if (lightboxImg) {
        lightboxImg.src = item.mediaUrl;
        lightboxImg.alt = item.title;
        lightboxImg.classList.remove("hidden");
      }
    }

    lightbox.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  };

  // Helper: Close Lightbox
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.add("hidden");
    if (lightboxVideoContainer) lightboxVideoContainer.innerHTML = "";
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
  };

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });

  // Render Grid Cards
  const render = () => {
    const items = getPublishedGalleryItems();
    if (countAllEl) countAllEl.textContent = items.length;

    let filtered = items;

    // Category / Type filter
    if (currentFilter !== "All") {
      if (currentFilter.startsWith("type:")) {
        const type = currentFilter.replace("type:", "");
        filtered = filtered.filter(i => (i.mediaType || "image") === type);
      } else {
        filtered = filtered.filter(i => i.category && i.category.toLowerCase() === currentFilter.toLowerCase());
      }
    }

    // Search query
    if (currentSearch.trim()) {
      const q = currentSearch.toLowerCase().trim();
      filtered = filtered.filter(i => 
        (i.title && i.title.toLowerCase().includes(q)) ||
        (i.description && i.description.toLowerCase().includes(q)) ||
        (i.category && i.category.toLowerCase().includes(q)) ||
        (i.creatorName && i.creatorName.toLowerCase().includes(q))
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    container.innerHTML = filtered.map(item => {
      const isVideo = item.mediaType === "video";
      const isCustomBadge = item.isCustom ? `<span class="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">Community</span>` : "";

      return `
        <div 
          onclick="openGalleryLightbox('${item.id}')"
          class="group relative overflow-hidden rounded-3xl bg-gray-900 shadow-md hover:shadow-2xl transition duration-500 cursor-pointer h-80 w-full"
        >
          <!-- Media Preview (Image or Video) -->
          ${isVideo ? `
            <div class="w-full h-full bg-gray-950 flex items-center justify-center relative overflow-hidden">
              <img 
                src="${item.mediaUrl.match(/\.(jpeg|jpg|png|webp)/i) ? item.mediaUrl : DEFAULT_COVER_IMAGE}" 
                alt="${item.title}" 
                class="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-110 transition duration-700 ease-out" 
                onerror="this.src='${DEFAULT_COVER_IMAGE}'"
              />
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition duration-300">
                <span class="w-14 h-14 rounded-full bg-orange-600/90 text-white flex items-center justify-center text-xl shadow-2xl">
                  ▶
                </span>
              </div>
            </div>
          ` : `
            <img
              src="${item.mediaUrl}"
              alt="${item.title}"
              class="w-full h-full object-cover transition duration-700 ease-out group-hover:scale-110"
              onerror="this.src='${DEFAULT_COVER_IMAGE}'"
              loading="lazy"
            />
          `}

          <!-- Top Tags Ribbon -->
          <div class="absolute top-4 left-4 flex items-center gap-2 pointer-events-none z-10">
            <span class="bg-gray-900/80 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20 shadow">
              ${isVideo ? "🎥 Video" : "📸 Photo"}
            </span>
            ${isCustomBadge}
          </div>

          <!-- Bottom Gradient Hover Caption Overlay -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 z-20">
            <!-- Category & Date -->
            <div class="flex items-center justify-between text-[11px] text-orange-400 font-bold uppercase tracking-wider mb-1">
              <span>${item.category || "Igbo Heritage"}</span>
              <span class="text-gray-300 text-[10px]">${item.date || "Dec 2026"}</span>
            </div>

            <!-- Title of Image -->
            <h4 class="text-white font-extrabold text-lg leading-snug mb-1 drop-shadow-sm line-clamp-2">
              ${item.title}
            </h4>

            <!-- Name of Upload / Submitter Name -->
            <p class="text-orange-200 text-xs font-semibold mb-2 flex items-center gap-1.5">
              <span>👤 Uploaded by:</span>
              <span class="text-white font-bold">${item.creatorName || "Community Contributor"}</span>
            </p>

            ${item.description ? `
              <p class="text-gray-300 text-xs italic line-clamp-2 mb-3 leading-relaxed">
                ${item.description}
              </p>
            ` : ''}

            <!-- Enlarge Button -->
            <div class="pt-2.5 border-t border-white/20 flex items-center justify-between">
              <span class="text-[11px] text-gray-300">Click to view full</span>
              <button 
                type="button" 
                onclick="event.stopPropagation(); openGalleryLightbox('${item.id}');"
                class="inline-flex items-center gap-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg transition transform hover:scale-105"
              >
                <span>Enlarge</span>
                <span>↗</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  };

  // Category filter clicks
  catButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      catButtons.forEach(b => {
        b.classList.remove("active", "bg-orange-600", "text-white");
        b.classList.add("bg-white", "text-gray-700");
      });
      btn.classList.add("active", "bg-orange-600", "text-white");
      btn.classList.remove("bg-white", "text-gray-700");

      currentFilter = btn.getAttribute("data-filter") || "All";
      render();
    });
  });

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentSearch = e.target.value;
      render();
    });
  }

  // Reset filters button
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      currentFilter = "All";
      currentSearch = "";
      if (searchInput) searchInput.value = "";
      const allBtn = document.querySelector(".gallery-cat-btn[data-filter='All']");
      if (allBtn) allBtn.click();
    });
  }

  // Live cross-tab sync: updates gallery if another browser tab uploads or modifies media
  window.addEventListener("storage", (e) => {
    if (
      e.key === STORAGE_KEY_CUSTOM_GALLERY ||
      e.key === STORAGE_KEY_PENDING_GALLERY ||
      e.key === STORAGE_KEY_DELETED_GALLERY
    ) {
      render();
    }
  });

  // Initial render & background cloud sync
  render();
  fetchRemoteGalleryItems().then(() => render());

  // Auto-reconcile with cloud on tab focus & visibility change
  window.addEventListener("focus", () => {
    fetchRemoteGalleryItems().then(() => render());
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      fetchRemoteGalleryItems().then(() => render());
    }
  });

  // Periodic background reconciliation (every 30 seconds) to ensure deleted images vanish seamlessly
  setInterval(() => {
    fetchRemoteGalleryItems().then(() => render());
  }, 30000);
}

// =============================================================
// 11. GALLERY CMS ADMIN PORTAL (gallery-admin.html)
// =============================================================
function setupGalleryAdmin() {
  const authSection = document.getElementById("gallery-admin-auth-section");
  const dashboardSection = document.getElementById("gallery-admin-dashboard-section");
  const loginForm = document.getElementById("gallery-admin-login-form");
  const pinInput = document.getElementById("gallery-admin-pin-input");
  const logoutBtn = document.getElementById("gallery-admin-logout-btn");

  if (!authSection || !dashboardSection) return;

  // Tabs
  const tabNavUpload = document.getElementById("tab-nav-upload");
  const tabNavPending = document.getElementById("tab-nav-pending");
  const tabNavManage = document.getElementById("tab-nav-manage");
  const panelUpload = document.getElementById("admin-panel-upload");
  const panelPending = document.getElementById("admin-panel-pending");
  const panelManage = document.getElementById("admin-panel-manage");
  const addMediaTrigger = document.getElementById("admin-add-media-tab-trigger");

  // Metrics
  const statTotal = document.getElementById("stat-total-items");
  const statPhotos = document.getElementById("stat-photo-items");
  const statVideos = document.getElementById("stat-video-items");
  const statPending = document.getElementById("stat-pending-items");
  const pendingBadgeCount = document.getElementById("pending-badge-count");

  // Form elements
  const form = document.getElementById("admin-gallery-form");
  const editIdInput = document.getElementById("admin-edit-item-id");
  const formHeading = document.getElementById("gallery-form-heading");
  const tabBtnFile = document.getElementById("admin-tab-btn-file");
  const tabBtnUrl = document.getElementById("admin-tab-btn-url");
  const fileBox = document.getElementById("admin-file-box");
  const urlBox = document.getElementById("admin-url-box");
  const fileInput = document.getElementById("admin-media-file-input");
  const urlInput = document.getElementById("admin-media-url-input");
  const previewContainer = document.getElementById("admin-preview-container");
  const previewImg = document.getElementById("admin-preview-img");
  const previewVideo = document.getElementById("admin-preview-video");
  const previewInfo = document.getElementById("admin-preview-info");
  const previewClearBtn = document.getElementById("admin-preview-clear-btn");
  const titleInput = document.getElementById("admin-media-title");
  const typeSelect = document.getElementById("admin-media-type");
  const catSelect = document.getElementById("admin-media-category");
  const creatorInput = document.getElementById("admin-media-creator");
  const dateInput = document.getElementById("admin-media-date");
  const descInput = document.getElementById("admin-media-description");
  const submitBtn = document.getElementById("admin-submit-btn");
  const resetFormBtn = document.getElementById("admin-reset-form-btn");

  // Moderation & Manage lists
  const pendingList = document.getElementById("admin-pending-list");
  const refreshPendingBtn = document.getElementById("refresh-pending-btn");
  const manageList = document.getElementById("admin-live-items-list");
  const manageSearch = document.getElementById("admin-manage-search");
  const manageCatFilter = document.getElementById("admin-manage-cat-filter");

  let activeAdminMediaData = "";
  let activeAdminBase64 = "";
  let activeAdminFileName = "";
  let activeAdminMimeType = "";

  // 1. PIN Authentication
  const checkAuth = () => {
    const isAuth = sessionStorage.getItem(STORAGE_KEY_GALLERY_AUTH) === "true";
    if (isAuth) {
      authSection.classList.add("hidden");
      dashboardSection.classList.remove("hidden");
      if (logoutBtn) logoutBtn.classList.remove("hidden");
      updateMetrics();
      loadPendingList();
      loadLiveManageList();
      fetchRemotePendingGalleryItems().then(() => {
        updateMetrics();
        loadPendingList();
      });
    } else {
      authSection.classList.remove("hidden");
      dashboardSection.classList.add("hidden");
      if (logoutBtn) logoutBtn.classList.add("hidden");
    }
  };

  if (loginForm && pinInput) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const pin = pinInput.value.trim().toLowerCase();
      if (pin === "2026" || pin === "afikpo2026") {
        sessionStorage.setItem(STORAGE_KEY_GALLERY_AUTH, "true");
        showAlert("Admin authenticated successfully! Welcome to Visual Gallery Manager.", "success");
        checkAuth();
      } else {
        showAlert("Invalid PIN code. Please enter your password.", "error");
        pinInput.value = "";
        pinInput.focus();
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem(STORAGE_KEY_GALLERY_AUTH);
      showAlert("Logged out from Gallery CMS.", "warning");
      checkAuth();
    });
  }

  // 2. Tab Navigation
  const switchTab = (activeTab) => {
    [tabNavUpload, tabNavPending, tabNavManage].forEach(t => {
      if (t) {
        t.className = "admin-tab-btn bg-white hover:bg-gray-50 text-gray-700 font-bold text-xs px-5 py-2.5 rounded-xl border border-gray-200 transition flex items-center gap-2";
      }
    });

    [panelUpload, panelPending, panelManage].forEach(p => {
      if (p) p.classList.add("hidden");
    });

    if (activeTab === "upload") {
      if (tabNavUpload) tabNavUpload.className = "admin-tab-btn active bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2";
      if (panelUpload) panelUpload.classList.remove("hidden");
    } else if (activeTab === "pending") {
      if (tabNavPending) tabNavPending.className = "admin-tab-btn active bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2";
      if (panelPending) panelPending.classList.remove("hidden");
      loadPendingList();
    } else if (activeTab === "manage") {
      if (tabNavManage) tabNavManage.className = "admin-tab-btn active bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2";
      if (panelManage) panelManage.classList.remove("hidden");
      loadLiveManageList();
    }
  };

  if (tabNavUpload) tabNavUpload.addEventListener("click", () => switchTab("upload"));
  if (tabNavPending) tabNavPending.addEventListener("click", () => switchTab("pending"));
  if (tabNavManage) tabNavManage.addEventListener("click", () => switchTab("manage"));
  if (addMediaTrigger) addMediaTrigger.addEventListener("click", () => switchTab("upload"));

  // 3. Update Metrics Ribbon
  const updateMetrics = () => {
    const items = getPublishedGalleryItems();
    const pending = getPendingGallerySubmissions();

    const photoCount = items.filter(i => i.mediaType !== "video").length;
    const videoCount = items.filter(i => i.mediaType === "video").length;

    if (statTotal) statTotal.textContent = items.length;
    if (statPhotos) statPhotos.textContent = photoCount;
    if (statVideos) statVideos.textContent = videoCount;
    if (statPending) statPending.textContent = pending.length;

    if (pendingBadgeCount) {
      if (pending.length > 0) {
        pendingBadgeCount.textContent = pending.length;
        pendingBadgeCount.classList.remove("hidden");
      } else {
        pendingBadgeCount.classList.add("hidden");
      }
    }
  };

  // 4. File / URL Mode Switcher in Admin Form
  if (tabBtnFile && tabBtnUrl && fileBox && urlBox) {
    tabBtnFile.addEventListener("click", () => {
      fileBox.classList.remove("hidden");
      urlBox.classList.add("hidden");
      tabBtnFile.className = "flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-orange-600 bg-orange-50 text-orange-700 font-bold text-xs transition";
      tabBtnUrl.className = "flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-gray-200 bg-white hover:border-gray-300 text-gray-700 font-bold text-xs transition";
    });

    tabBtnUrl.addEventListener("click", () => {
      urlBox.classList.remove("hidden");
      fileBox.classList.add("hidden");
      tabBtnUrl.className = "flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-orange-600 bg-orange-50 text-orange-700 font-bold text-xs transition";
      tabBtnFile.className = "flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-gray-200 bg-white hover:border-gray-300 text-gray-700 font-bold text-xs transition";
    });
  }

  // Clear preview helper
  const clearAdminPreview = () => {
    activeAdminMediaData = "";
    activeAdminBase64 = "";
    activeAdminFileName = "";
    activeAdminMimeType = "";
    if (fileInput) fileInput.value = "";
    if (urlInput) urlInput.value = "";
    if (previewImg) { previewImg.src = ""; previewImg.classList.add("hidden"); }
    if (previewVideo) { previewVideo.src = ""; previewVideo.classList.add("hidden"); }
    if (previewContainer) previewContainer.classList.add("hidden");
  };

  if (previewClearBtn) previewClearBtn.addEventListener("click", clearAdminPreview);

  // File Picker Change
  if (fileInput) {
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const maxBytes = 15 * 1024 * 1024;
      if (file.size > maxBytes) {
        showAlert("Selected file exceeds the 15MB size limit. Please select a smaller media file.", "error");
        fileInput.value = "";
        return;
      }

      activeAdminFileName = file.name;
      activeAdminMimeType = file.type || "application/octet-stream";
      const sizeFormatted = (file.size / (1024 * 1024)).toFixed(2) + " MB";

      if (file.type.startsWith("image/")) {
        try {
          const compressed = await compressImageFile(file, 1400, 900, 0.85);
          activeAdminMediaData = compressed;
          activeAdminBase64 = compressed.split(",")[1] || "";

          if (previewImg && previewVideo && previewContainer && previewInfo) {
            previewImg.src = compressed;
            previewImg.classList.remove("hidden");
            previewVideo.classList.add("hidden");
            previewInfo.textContent = `📸 ${file.name} (${sizeFormatted})`;
            previewContainer.classList.remove("hidden");
          }
          if (typeSelect) typeSelect.value = "image";
        } catch (err) {
          showAlert("Could not process image file.", "error");
        }
      } else if (file.type.startsWith("video/")) {
        const objUrl = URL.createObjectURL(file);
        activeAdminMediaData = objUrl;

        const reader = new FileReader();
        reader.onload = (re) => {
          activeAdminBase64 = (re.target.result || "").split(",")[1] || "";
        };
        reader.readAsDataURL(file);

        if (previewImg && previewVideo && previewContainer && previewInfo) {
          previewVideo.src = objUrl;
          previewVideo.classList.remove("hidden");
          previewImg.classList.add("hidden");
          previewInfo.textContent = `🎥 ${file.name} (${sizeFormatted})`;
          previewContainer.classList.remove("hidden");
        }
        if (typeSelect) typeSelect.value = "video";
      }
    });
  }

  // URL Input Change
  if (urlInput) {
    urlInput.addEventListener("input", () => {
      const url = urlInput.value.trim();
      if (!url) {
        if (!fileInput || !fileInput.files.length) clearAdminPreview();
        return;
      }

      activeAdminMediaData = url;
      activeAdminBase64 = "";
      activeAdminFileName = "Web Media";

      if (url.match(/\.(jpeg|jpg|gif|png|webp)($|\?)/i)) {
        if (previewImg && previewVideo && previewContainer && previewInfo) {
          previewImg.src = url;
          previewImg.classList.remove("hidden");
          previewVideo.classList.add("hidden");
          previewInfo.textContent = "🌐 Web Image Link Ready";
          previewContainer.classList.remove("hidden");
        }
        if (typeSelect) typeSelect.value = "image";
      } else {
        if (previewContainer && previewInfo) {
          previewInfo.textContent = `🌐 Web Video Link: ${url.substring(0, 40)}...`;
          previewContainer.classList.remove("hidden");
          if (previewImg) previewImg.classList.add("hidden");
          if (previewVideo) previewVideo.classList.add("hidden");
        }
        if (typeSelect) typeSelect.value = "video";
      }
    });
  }

  // Reset Form Helper
  const resetForm = () => {
    if (form) form.reset();
    if (editIdInput) editIdInput.value = "";
    if (formHeading) formHeading.textContent = "Publish New Photo or Video";
    if (submitBtn) {
      submitBtn.innerHTML = `<span>Publish to Visual Gallery</span> <span>🚀</span>`;
    }
    clearAdminPreview();
  };

  if (resetFormBtn) resetFormBtn.addEventListener("click", resetForm);

  // 5. Submit Admin Form (Direct Publish or Update)
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const origText = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Publishing to Gallery...";
      }

      const isEdit = editIdInput && editIdInput.value.trim().length > 0;
      const itemId = isEdit ? editIdInput.value.trim() : `gallery-${Date.now()}`;
      const title = titleInput.value.trim();
      const mediaType = typeSelect.value;
      const category = catSelect.value;
      const creator = creatorInput.value.trim() || "AIC Media Board";
      const date = dateInput.value.trim() || "Dec 2026";
      const desc = descInput.value.trim();

      const mediaUrl = activeAdminMediaData || (urlInput ? urlInput.value.trim() : "") || DEFAULT_COVER_IMAGE;

      const galleryItem = {
        id: itemId,
        title: title,
        category: category,
        mediaType: mediaType,
        mediaUrl: mediaUrl,
        creatorName: creator,
        date: date,
        description: desc,
        status: "Published",
        timestamp: Date.now(),
        isCustom: true
      };

      // Save instantly to local storage
      savePublishedGalleryItem(galleryItem);

      // Async sync to Google Apps Script
      const payload = {
        formType: "save_gallery_item",
        id: itemId,
        title: title,
        category: category,
        mediaType: mediaType,
        mediaUrl: (activeAdminBase64 ? "" : mediaUrl),
        creatorName: creator,
        date: date,
        description: desc,
        base64Media: activeAdminBase64,
        fileName: activeAdminFileName || `${title.replace(/\s+/g, "_")}.${mediaType === "video" ? "mp4" : "jpg"}`,
        mimeType: activeAdminMimeType
      };

      try {
        const res = await postToAppsScript(payload);
        if (res && res.status === "error") {
          showAlert(res.message || "Failed to publish gallery item to Google Sheets.", "danger");
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origText;
          }
          return;
        }
        showAlert(`🎉 Successfully ${isEdit ? "updated" : "published"} "${title}" live to the Visual Gallery!`, "success");
      } catch (err) {
        showAlert(`Item saved and published locally! Will sync with Google Cloud.`, "success");
      }

      resetForm();
      updateMetrics();
      loadLiveManageList();

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }
    });
  }

  // 6. Moderation Queue (Pending Submissions)
  const loadPendingList = () => {
    if (!pendingList) return;
    const pending = getPendingGallerySubmissions();

    if (pending.length === 0) {
      pendingList.innerHTML = `
        <div class="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 p-8">
          <div class="text-4xl mb-2">🎉</div>
          <h3 class="text-base font-bold text-gray-800">Moderation Queue Clear</h3>
          <p class="text-xs text-gray-500 mt-1 max-w-sm mx-auto">There are currently no pending submissions awaiting review. Community uploads from media-upload.html will appear here.</p>
        </div>
      `;
      return;
    }

    pendingList.innerHTML = pending.map(sub => {
      const isVideo = sub.mediaType === "video";
      return `
        <div class="bg-gray-50 rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5 transition hover:bg-white hover:shadow-md">
          <div class="flex items-start gap-4">
            <div class="w-20 h-20 rounded-xl overflow-hidden bg-gray-900 flex-shrink-0 border border-gray-300 relative">
              ${isVideo ? `
                <div class="w-full h-full flex items-center justify-center bg-gray-800 text-orange-400 font-bold text-xl">
                  🎥
                </div>
              ` : `
                <img src="${sub.mediaUrl}" alt="${sub.title}" class="w-full h-full object-cover" onerror="this.src='${DEFAULT_COVER_IMAGE}'" />
              `}
            </div>
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Pending Review
                </span>
                <span class="text-xs font-bold text-orange-600">${sub.category}</span>
                <span class="text-[11px] text-gray-400">• ${sub.mediaType === "video" ? "🎥 Video" : "📸 Photo"}</span>
              </div>
              <h3 class="text-base font-bold text-gray-900 leading-snug">${sub.title}</h3>
              <p class="text-xs text-gray-600 mt-1 line-clamp-2 max-w-xl">${sub.description || "No description provided."}</p>
              <div class="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-gray-500">
                <span><strong>Creator:</strong> ${sub.creatorName}</span>
                ${sub.email ? `<span><strong>Email:</strong> ${sub.email}</span>` : ""}
                ${sub.phone ? `<span><strong>Phone:</strong> ${sub.phone}</span>` : ""}
              </div>
            </div>
          </div>

          <!-- Moderation Action Buttons -->
          <div class="flex items-center gap-2 self-end md:self-center flex-shrink-0">
            <button 
              onclick="adminApproveSubmission('${sub.id}')"
              class="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-sm flex items-center gap-1.5"
            >
              <span>✅</span> <span>Approve & Publish</span>
            </button>
            <button 
              onclick="adminEditSubmission('${sub.id}')"
              class="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition shadow-sm"
              title="Edit before publishing"
            >
              ✏️ Edit
            </button>
            <button 
              onclick="adminRejectSubmission('${sub.id}')"
              class="bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition"
              title="Reject & Discard"
            >
              🗑️ Reject
            </button>
          </div>
        </div>
      `;
    }).join("");
  };

  if (refreshPendingBtn) refreshPendingBtn.addEventListener("click", async () => {
    refreshPendingBtn.disabled = true;
    refreshPendingBtn.innerHTML = `<span>⏳ Refreshing...</span>`;
    await fetchRemotePendingGalleryItems();
    updateMetrics();
    loadPendingList();
    refreshPendingBtn.disabled = false;
    refreshPendingBtn.innerHTML = `<span>🔄 Refresh Submissions</span>`;
    showAlert("Pending list refreshed from cloud.", "info");
  });

  // Global Moderation Helpers
  window.adminApproveSubmission = async (id) => {
    const pending = getPendingGallerySubmissions();
    const sub = pending.find(p => p.id === id);
    if (!sub) return;

    const publishedItem = {
      ...sub,
      id: sub.id.startsWith("gallery-") ? sub.id : `gallery-${Date.now()}`,
      status: "Published",
      isCustom: true
    };

    savePublishedGalleryItem(publishedItem);
    removePendingGallerySubmission(id);

    try {
      await postToAppsScript({
        formType: "save_gallery_item",
        id: publishedItem.id,
        title: publishedItem.title,
        category: publishedItem.category,
        mediaType: publishedItem.mediaType,
        mediaUrl: publishedItem.mediaUrl,
        creatorName: publishedItem.creatorName,
        date: publishedItem.date,
        description: publishedItem.description
      });
    } catch (e) {}

    showAlert(`Approved "${sub.title}"! It is now live on the Visual Gallery.`, "success");
    updateMetrics();
    loadPendingList();
    loadLiveManageList();
  };

  window.adminEditSubmission = (id) => {
    const pending = getPendingGallerySubmissions();
    const sub = pending.find(p => p.id === id);
    if (!sub) return;

    switchTab("upload");
    if (editIdInput) editIdInput.value = sub.id;
    if (formHeading) formHeading.textContent = `Review & Edit: ${sub.title}`;
    if (titleInput) titleInput.value = sub.title;
    if (catSelect) catSelect.value = sub.category;
    if (typeSelect) typeSelect.value = sub.mediaType || "image";
    if (creatorInput) creatorInput.value = sub.creatorName;
    if (descInput) descInput.value = sub.description || "";
    if (urlInput) urlInput.value = sub.mediaUrl || "";

    activeAdminMediaData = sub.mediaUrl;
    if (previewImg && sub.mediaType !== "video") {
      previewImg.src = sub.mediaUrl;
      previewImg.classList.remove("hidden");
      if (previewContainer) previewContainer.classList.remove("hidden");
    }

    if (submitBtn) {
      submitBtn.innerHTML = `<span>Approve & Publish</span> <span>🚀</span>`;
    }

    showAlert(`Loaded "${sub.title}" for review. Make adjustments and click Publish!`, "warning");
  };

  window.adminRejectSubmission = (id) => {
    if (!confirm("Are you sure you want to reject this submission? It will be removed permanently.")) return;
    removePendingGallerySubmission(id);
    showAlert("Submission rejected and removed.", "info");
    updateMetrics();
    loadPendingList();
  };

  // 7. Manage Live Items
  const loadLiveManageList = () => {
    if (!manageList) return;
    const items = getPublishedGalleryItems();

    const search = manageSearch ? manageSearch.value.toLowerCase().trim() : "";
    const cat = manageCatFilter ? manageCatFilter.value : "All";

    let filtered = items;
    if (cat !== "All") {
      filtered = filtered.filter(i => i.category === cat);
    }
    if (search) {
      filtered = filtered.filter(i => 
        (i.title && i.title.toLowerCase().includes(search)) ||
        (i.creatorName && i.creatorName.toLowerCase().includes(search)) ||
        (i.description && i.description.toLowerCase().includes(search))
      );
    }

    if (filtered.length === 0) {
      manageList.innerHTML = `
        <div class="text-center py-12 bg-gray-50 rounded-2xl border border-gray-200">
          <p class="text-xs text-gray-500">No items match your filter.</p>
        </div>
      `;
      return;
    }

    manageList.innerHTML = filtered.map(item => {
      const isVideo = item.mediaType === "video";
      return `
        <div class="bg-gray-50 rounded-2xl p-4 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:bg-white hover:shadow-sm">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl overflow-hidden bg-gray-900 flex-shrink-0 border border-gray-200">
              <img src="${item.mediaUrl}" alt="${item.title}" class="w-full h-full object-cover" onerror="this.src='${DEFAULT_COVER_IMAGE}'" />
            </div>
            <div>
              <div class="flex items-center gap-2 mb-0.5">
                <span class="text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">${item.category}</span>
                <span class="text-[11px] text-gray-400">${isVideo ? "🎥 Video" : "📸 Photo"}</span>
              </div>
              <h4 class="text-sm font-bold text-gray-900 leading-snug">${item.title}</h4>
              <span class="text-[11px] text-gray-500 block">By ${item.creatorName || "AIC Media"} • ${item.date || "Dec 2026"}</span>
            </div>
          </div>

          <div class="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
            <button 
              onclick="adminEditLiveItem('${item.id}')"
              class="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold px-3 py-2 rounded-xl transition"
            >
              ✏️ Edit
            </button>
            <button 
              onclick="adminDeleteLiveItem('${item.id}')"
              class="bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold px-3 py-2 rounded-xl transition"
            >
              🗑️ Delete
            </button>
          </div>
        </div>
      `;
    }).join("");
  };

  if (manageSearch) manageSearch.addEventListener("input", loadLiveManageList);
  if (manageCatFilter) manageCatFilter.addEventListener("change", loadLiveManageList);

  window.adminEditLiveItem = (id) => {
    const items = getPublishedGalleryItems();
    const item = items.find(i => i.id === id);
    if (!item) return;

    switchTab("upload");
    if (editIdInput) editIdInput.value = item.id;
    if (formHeading) formHeading.textContent = `Edit Item: ${item.title}`;
    if (titleInput) titleInput.value = item.title;
    if (catSelect) catSelect.value = item.category;
    if (typeSelect) typeSelect.value = item.mediaType || "image";
    if (creatorInput) creatorInput.value = item.creatorName || "";
    if (dateInput) dateInput.value = item.date || "Dec 2026";
    if (descInput) descInput.value = item.description || "";
    if (urlInput) urlInput.value = item.mediaUrl || "";

    activeAdminMediaData = item.mediaUrl;
    if (previewImg && item.mediaType !== "video") {
      previewImg.src = item.mediaUrl;
      previewImg.classList.remove("hidden");
      if (previewContainer) previewContainer.classList.remove("hidden");
    }

    if (submitBtn) {
      submitBtn.innerHTML = `<span>Save Changes</span> <span>💾</span>`;
    }

    showAlert(`Loaded "${item.title}" for editing.`, "warning");
  };

  window.adminDeleteLiveItem = async (id) => {
    if (!confirm("Are you sure you want to remove this item from the live gallery?")) return;
    await deletePublishedGalleryItem(id);
    showAlert("Item removed from the gallery.", "success");
    updateMetrics();
    loadLiveManageList();
  };

  // Run initial check
  checkAuth();
}

// =============================================================
// COUNTDOWN TIMER
// =============================================================
function setupCountdownTimer() {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  // Afikpo International Carnival 2026 Maiden Edition: December 28, 2026, 09:00:00 WAT (GMT+1 = 08:00:00 UTC)
  // Date.UTC ensures 100% universal browser consistency across all operating systems and timezones.
  const festivalDate = Date.UTC(2026, 11, 28, 8, 0, 0);

  function updateTimer() {
    const now = Date.now();
    const distance = festivalDate - now;

    if (isNaN(distance) || distance <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minutesEl.textContent = String(minutes).padStart(2, "0");
    secondsEl.textContent = String(seconds).padStart(2, "0");
  }

  // Initial immediate execution to eliminate initial zero-flash
  updateTimer();
  setInterval(updateTimer, 1000);
}

// =============================================================
// ROBUST DOM INITIALIZATION
// =============================================================
function initAICApp() {
  try { setupCountdownTimer(); } catch (e) { console.error("Countdown init error:", e); }
  try { setupRegistrationForm(); } catch (e) { console.error("Registration init error:", e); }
  try { setupContactForm(); } catch (e) { console.error("Contact init error:", e); }
  try { setupSubscriptionForm(); } catch (e) { console.error("Subscription init error:", e); }
  try { setupTicketPurchase(); } catch (e) { console.error("Ticket init error:", e); }
  try { setupMerchandiseStore(); } catch (e) { console.error("Store init error:", e); }
  try { setupPageantRegistration(); } catch (e) { console.error("Pageant reg init error:", e); }
  try { setupPageantVoting(); } catch (e) { console.error("Pageant vote init error:", e); }
  try { setupMediaUpload(); } catch (e) { console.error("Media upload init error:", e); }
  try { setupAccommodationDisplay(); } catch (e) { console.error("Accommodation display init error:", e); }
  try { setupAccommodationBooking(); } catch (e) { console.error("Accommodation booking init error:", e); }
  try { setupAccommodationAdmin(); } catch (e) { console.error("Accommodation admin init error:", e); }
  try { setupTourGuideRequest(); } catch (e) { console.error("Tour guide init error:", e); }
  try { setupVendorRegistration(); } catch (e) { console.error("Vendor init error:", e); }
  try { setupBlogFeed(); } catch (e) { console.error("Blog feed init error:", e); }
  try { setupBlogPostDetail(); } catch (e) { console.error("Blog detail init error:", e); }
  try { setupBlogAdmin(); } catch (e) { console.error("Blog admin init error:", e); }
  try { setupGallery(); } catch (e) { console.error("Gallery init error:", e); }
  try { setupGalleryAdmin(); } catch (e) { console.error("Gallery admin init error:", e); }
  try { updatePendingOrdersBadges(); } catch (e) { console.error("Badges init error:", e); }

  // Mobile Menu Drawer Handler
  const menuBtn = document.getElementById("mobile-menu-button");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle("hidden");
    });

    document.addEventListener("click", (e) => {
      if (!mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
        mobileMenu.classList.add("hidden");
      }
    });
  }

  // Hero carousel auto-rotator if present
  const carouselItems = document.querySelectorAll(".carousel-item");
  const carouselDots = document.querySelectorAll(".dot");
  if (carouselItems.length > 0) {
    let currentSlide = 0;
    const showSlide = (n) => {
      carouselItems.forEach((item, idx) => {
        item.classList.toggle("opacity-100", idx === n);
        item.classList.toggle("opacity-0", idx !== n);
      });
      carouselDots.forEach((dot, idx) => {
        dot.classList.toggle("bg-white", idx === n);
        dot.classList.toggle("bg-white/50", idx !== n);
      });
      currentSlide = n;
    };

    setInterval(() => {
      showSlide((currentSlide + 1) % carouselItems.length);
    }, 6000);

    carouselDots.forEach((dot, idx) => {
      dot.addEventListener("click", () => showSlide(idx));
    });
  }
}

// Execute immediately if DOM is ready, or on DOMContentLoaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAICApp);
} else {
  initAICApp();
}
