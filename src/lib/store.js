import initialStoreData from "@/data/store.json";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  query,
  where,
} from "firebase/firestore";

const LOCAL_MSFS_KEY = "na_store_msfs_products_v1";
const LOCAL_FORUM_KEY = "na_store_forum_posts_v1";
const LOCAL_REVIEWS_KEY = "na_store_product_reviews_v1";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function sortProducts(list) {
  return [...(list || [])].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
}

function sortPosts(list) {
  return [...(list || [])].sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) {
      return b.pinned ? 1 : -1;
    }
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

function readBrowserCache(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return fallback;
}

function writeBrowserCache(key, items) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {}
}

// Synchronous build-time snapshots (for Static Export prerendering & generateStaticParams)
export function getInitialMsfsProducts() {
  return sortProducts(initialStoreData.msfsProducts || []);
}

export function getInitialForumPosts() {
  return sortPosts(initialStoreData.forumPosts || []);
}

// ==========================================
// FLIGHT SIMULATOR (MSFS) PRODUCTS
// ==========================================

export async function getMsfsProducts() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, "msfs_products"));
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return sortProducts(items);
    } catch (err) {
      console.error("Firestore getMsfsProducts error:", err);
      return [];
    }
  }

  return sortProducts(readBrowserCache(LOCAL_MSFS_KEY, getInitialMsfsProducts()));
}

export async function getMsfsProduct(id) {
  const products = await getMsfsProducts();
  return products.find((p) => p.id.toString() === id.toString()) || null;
}

export async function saveMsfsProduct(payload) {
  const id =
    payload.id?.trim() ||
    `${slugify(payload.name || "msfs-addon")}-${Date.now().toString().slice(-4)}`;

  const isFree = Boolean(payload.isFree);
  const priceUSD = isFree ? 0 : Math.max(0, parseFloat(payload.priceUSD) || 0);

  const galleryUrls = Array.isArray(payload.galleryUrls)
    ? payload.galleryUrls
    : (payload.galleryUrls || "")
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean);

  const mainImage =
    payload.image?.trim() ||
    galleryUrls[0] ||
    "https://images.unsplash.com/photo-1540339832862-474599807836?w=1200&auto=format&fit=crop&q=80";

  const allImages = Array.from(new Set([mainImage, ...galleryUrls])).map(
    (url) => ({
      url,
      type: "image",
    })
  );

  let description = payload.description || "";
  if (payload.descriptionPt || payload.descriptionEn) {
    const enPart = (payload.descriptionEn || payload.descriptionPt || "").trim();
    const ptPart = (payload.descriptionPt || payload.descriptionEn || "").trim();
    const ytComment = payload.youtubeUrl?.trim()
      ? `<!-- ${payload.youtubeUrl.trim()} -->`
      : "";
    description = `${ytComment}[en]${enPart}[/en][pt-br]${ptPart}[/pt-br]`;
  } else if (
    payload.youtubeUrl?.trim() &&
    !description.includes(payload.youtubeUrl.trim())
  ) {
    description = `<!-- ${payload.youtubeUrl.trim()} -->${description}`;
  }

  const nowIso = new Date().toISOString();
  const normalizedVersions = Array.isArray(payload.versions)
    ? payload.versions
        .filter((v) => v && v.version && v.changelog)
        .slice(0, 30)
        .map((v, idx) => ({
          id:
            String(v.id || `ver-${Date.now()}-${idx}`)
              .replace(/[^a-zA-Z0-9_-]/g, "")
              .slice(0, 64) || `ver-${idx}`,
          version: String(v.version).trim().slice(0, 40),
          date: String(v.date || nowIso.slice(0, 10)).trim().slice(0, 40),
          changelog: String(v.changelog).trim().slice(0, 6000),
        }))
    : [];

  let existingProduct = null;
  if (isFirebaseConfigured && db && payload.id?.trim()) {
    try {
      const existingSnap = await getDoc(doc(db, "msfs_products", id));
      if (existingSnap.exists()) {
        existingProduct = existingSnap.data();
      }
    } catch {}
  }

  const latestVersionStr =
    normalizedVersions[0]?.version ||
    String(payload.version || "").trim().slice(0, 40) ||
    "";

  const product = {
    id,
    name: payload.name?.trim() || "Untitled MSFS Addon",
    category: payload.category?.trim() || "Airports",
    simulatorVersion: payload.simulatorVersion?.trim() || "MSFS 2020 & 2024",
    isFree,
    hasMarketplaceTag:
      payload.hasMarketplaceTag !== undefined
        ? Boolean(payload.hasMarketplaceTag)
        : !isFree,
    priceUSD,
    downloadUrl: isFree ? payload.downloadUrl?.trim() || "" : "",
    marketplaceSearch: payload.marketplaceSearch?.trim() || "New Age Studios",
    youtubeUrl: payload.youtubeUrl?.trim() || "",
    image: mainImage,
    media: allImages,
    description,
    version: latestVersionStr,
    fileSize: isFree ? String(payload.fileSize || "").trim().slice(0, 40) : "",
    versions: normalizedVersions,
    downloads: existingProduct?.downloads ?? payload.downloads ?? 0,
    uniqueDownloads:
      existingProduct?.uniqueDownloads ?? payload.uniqueDownloads ?? 0,
    createdAt: existingProduct?.createdAt || payload.createdAt || nowIso,
    updatedAt: nowIso,
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, "msfs_products", id), product);
    } catch (err) {
      console.error("Firestore saveMsfsProduct error:", err);
    }
  }

  const current = readBrowserCache(LOCAL_MSFS_KEY, getInitialMsfsProducts());
  const idx = current.findIndex((p) => p.id === id);
  const next =
    idx >= 0
      ? current.map((p) => (p.id === id ? product : p))
      : [product, ...current];
  writeBrowserCache(LOCAL_MSFS_KEY, next);

  return product;
}

export async function deleteMsfsProduct(id) {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, "msfs_products", id));
    } catch (err) {
      console.error("Firestore deleteMsfsProduct error:", err);
    }
  }

  const current = readBrowserCache(LOCAL_MSFS_KEY, getInitialMsfsProducts());
  writeBrowserCache(
    LOCAL_MSFS_KEY,
    current.filter((p) => p.id !== id)
  );
  return true;
}

export async function trackMsfsDownload(productId) {
  const pid = String(productId || "").trim();
  if (!pid) return null;

  const uniqueStorageKey = `na_msfs_dl_${pid}`;
  let isUnique = false;
  if (typeof window !== "undefined") {
    try {
      if (!localStorage.getItem(uniqueStorageKey)) {
        isUnique = true;
        localStorage.setItem(uniqueStorageKey, "1");
      }
    } catch {}
  }

  let nextDownloads = null;
  let nextUnique = null;

  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, "msfs_products", pid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const prevDl = typeof data.downloads === "number" ? data.downloads : 0;
        const prevUniq =
          typeof data.uniqueDownloads === "number" ? data.uniqueDownloads : 0;
        nextDownloads = prevDl + 1;
        nextUnique = isUnique ? prevUniq + 1 : prevUniq;
        await updateDoc(ref, {
          downloads: nextDownloads,
          uniqueDownloads: nextUnique,
        });
      }
    } catch (err) {
      console.error("Firestore trackMsfsDownload error:", err);
    }
  }

  const current = readBrowserCache(LOCAL_MSFS_KEY, getInitialMsfsProducts());
  const next = current.map((p) => {
    if (p.id === pid) {
      const dl = nextDownloads ?? (p.downloads || 0) + 1;
      const uniq =
        nextUnique ?? (p.uniqueDownloads || 0) + (isUnique ? 1 : 0);
      nextDownloads = dl;
      nextUnique = uniq;
      return { ...p, downloads: dl, uniqueDownloads: uniq };
    }
    return p;
  });
  writeBrowserCache(LOCAL_MSFS_KEY, next);

  return { downloads: nextDownloads, uniqueDownloads: nextUnique };
}

// ==========================================
// DEVELOPMENT FORUM POSTS
// ==========================================

export async function getForumPosts() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, "forum_posts"));
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return sortPosts(items);
    } catch (err) {
      console.error("Firestore getForumPosts error:", err);
      return [];
    }
  }

  return sortPosts(readBrowserCache(LOCAL_FORUM_KEY, getInitialForumPosts()));
}

export async function getForumPost(id) {
  const posts = await getForumPosts();
  return posts.find((p) => p.id.toString() === id.toString()) || null;
}

export async function saveForumPost(payload) {
  const id =
    payload.id?.trim() ||
    `${slugify(payload.title || "devlog")}-${Date.now().toString().slice(-4)}`;

  const current = readBrowserCache(LOCAL_FORUM_KEY, getInitialForumPosts());
  let existing = current.find((p) => p.id === id);

  if (isFirebaseConfigured && db && payload.id?.trim()) {
    try {
      const existingSnap = await getDoc(doc(db, "forum_posts", id));
      if (existingSnap.exists()) {
        existing = { id, ...existingSnap.data() };
      }
    } catch {}
  }

  let content = payload.content || "";
  if (payload.contentPt || payload.contentEn) {
    const enPart = (payload.contentEn || payload.contentPt || "").trim();
    const ptPart = (payload.contentPt || payload.contentEn || "").trim();
    content = `[en]${enPart}[/en][pt-br]${ptPart}[/pt-br]`;
  }

  const post = {
    id,
    title: payload.title?.trim() || "Development Update",
    game: payload.game || "MSFS",
    tag: payload.tag || "Devlog",
    pinned: Boolean(payload.pinned),
    authorName: payload.authorName?.trim() || "New Age Studios",
    authorAvatar: payload.authorAvatar?.trim() || "/na-studios.svg",
    authorRole: payload.authorRole?.trim() || "Developer",
    coverImage: payload.coverImage?.trim() || "",
    youtubeUrl: payload.youtubeUrl?.trim() || "",
    content,
    likes: existing?.likes ?? payload.likes ?? 0,
    comments: existing?.comments ?? payload.comments ?? [],
    createdAt:
      existing?.createdAt || payload.createdAt || new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, "forum_posts", id), post);
    } catch (err) {
      console.error("Firestore saveForumPost error:", err);
    }
  }

  const idx = current.findIndex((p) => p.id === id);
  const next =
    idx >= 0 ? current.map((p) => (p.id === id ? post : p)) : [post, ...current];
  writeBrowserCache(LOCAL_FORUM_KEY, next);

  return post;
}

export async function deleteForumPost(id) {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, "forum_posts", id));
    } catch (err) {
      console.error("Firestore deleteForumPost error:", err);
    }
  }

  const current = readBrowserCache(LOCAL_FORUM_KEY, getInitialForumPosts());
  writeBrowserCache(
    LOCAL_FORUM_KEY,
    current.filter((p) => p.id !== id)
  );
  return true;
}

export async function likeForumPost(id) {
  let updatedPost = null;

  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, "forum_posts", id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        updatedPost = { ...data, id, likes: (data.likes || 0) + 1 };
        await setDoc(ref, updatedPost);
      }
    } catch (err) {
      console.error("Firestore likeForumPost error:", err);
    }
  }

  const current = readBrowserCache(LOCAL_FORUM_KEY, getInitialForumPosts());
  const next = current.map((p) => {
    if (p.id === id) {
      const upd = updatedPost || { ...p, likes: (p.likes || 0) + 1 };
      updatedPost = upd;
      return upd;
    }
    return p;
  });
  writeBrowserCache(LOCAL_FORUM_KEY, next);

  return updatedPost;
}

export async function addForumComment(
  postId,
  { authorName, authorAvatar, content }
) {
  if (!content?.trim()) return null;

  const newComment = {
    id: `c-${Date.now()}`,
    authorName: authorName?.trim() || "Community Member",
    authorAvatar: authorAvatar || "",
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };

  let updatedPost = null;

  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, "forum_posts", postId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const comments = [...(data.comments || []), newComment];
        updatedPost = { ...data, id: postId, comments };
        await setDoc(ref, updatedPost);
      }
    } catch (err) {
      console.error("Firestore addForumComment error:", err);
    }
  }

  const current = readBrowserCache(LOCAL_FORUM_KEY, getInitialForumPosts());
  const next = current.map((p) => {
    if (p.id === postId) {
      const upd = updatedPost || {
        ...p,
        comments: [...(p.comments || []), newComment],
      };
      updatedPost = upd;
      return upd;
    }
    return p;
  });
  writeBrowserCache(LOCAL_FORUM_KEY, next);

  return updatedPost;
}

export async function deleteForumComment(postId, commentId) {
  let updatedPost = null;

  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, "forum_posts", postId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const comments = (data.comments || []).filter((c) => c.id !== commentId);
        updatedPost = { ...data, id: postId, comments };
        await updateDoc(ref, { comments });
      }
    } catch (err) {
      console.error("Firestore deleteForumComment error:", err);
      throw err;
    }
  }

  const current = readBrowserCache(LOCAL_FORUM_KEY, getInitialForumPosts());
  const next = current.map((p) => {
    if (p.id === postId) {
      const upd = updatedPost || {
        ...p,
        comments: (p.comments || []).filter((c) => c.id !== commentId),
      };
      updatedPost = upd;
      return upd;
    }
    return p;
  });
  writeBrowserCache(LOCAL_FORUM_KEY, next);

  return updatedPost;
}

// ==========================================
// PRODUCT REVIEWS & RATINGS (MSFS & FIVEM)
// ==========================================

function sortReviews(list) {
  return [...(list || [])].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
}

export async function getProductReviews(productId, productType) {
  const pid = String(productId || "").trim();
  if (!pid) return [];

  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, "product_reviews"),
        where("productId", "==", pid)
      );
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((r) => !productType || r.productType === productType);
      return sortReviews(items);
    } catch (err) {
      console.error("Firestore getProductReviews error:", err);
      return [];
    }
  }

  const all = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  return sortReviews(
    all.filter(
      (r) =>
        String(r.productId) === pid &&
        (!productType || r.productType === productType)
    )
  );
}

export async function getAllProductReviews() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, "product_reviews"));
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return sortReviews(items);
    } catch (err) {
      console.error("Firestore getAllProductReviews error:", err);
      return [];
    }
  }

  return sortReviews(readBrowserCache(LOCAL_REVIEWS_KEY, []));
}

export async function submitProductReview({
  productId,
  productType,
  productName,
  category = "General",
  rating = 0,
  comment,
  photoUrl = "",
  authorId,
  authorName,
  authorAvatar = "",
}) {
  const cleanComment = String(comment || "").trim();
  const parsedRating = Number(rating) || 0;
  const safeRating =
    parsedRating <= 0 ? 0 : Math.min(5, Math.max(1, Math.round(parsedRating)));
  const safeType = productType === "fivem" ? "fivem" : "msfs";
  const allowedCategories = ["Feedback", "Review", "Bug", "Question", "General"];
  const safeCategory = allowedCategories.includes(category)
    ? category
    : safeRating > 0
    ? "Review"
    : "General";
  const safeProductId = String(productId || "").trim();
  if (!safeProductId || !cleanComment) {
    throw new Error("Missing review fields");
  }

  const rand = Math.random().toString(36).slice(2, 8);
  const id = `rev-${Date.now()}-${rand}`;
  const review = {
    id,
    productId: safeProductId,
    productType: safeType,
    productName: String(productName || safeProductId).trim().slice(0, 200),
    category: safeCategory,
    rating: safeRating,
    comment: cleanComment.slice(0, 2000),
    photoUrl: String(photoUrl || "").trim(),
    authorId: String(authorId || "user").trim().slice(0, 128),
    authorName: String(authorName || "Community Member").trim().slice(0, 80),
    authorAvatar: String(authorAvatar || "").trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, "product_reviews", id), review);
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(LOCAL_REVIEWS_KEY, [review, ...current]);

  return review;
}

export async function moderateProductReview(reviewId, status) {
  const safeStatus = ["approved", "rejected", "pending"].includes(status)
    ? status
    : "pending";

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "product_reviews", reviewId), {
      status: safeStatus,
    });
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(
    LOCAL_REVIEWS_KEY,
    current.map((r) => (r.id === reviewId ? { ...r, status: safeStatus } : r))
  );

  return true;
}

export async function replyToProductReview(
  reviewId,
  { authorName = "New Age Studios", authorAvatar = "/na-studios.svg", content }
) {
  const clean = String(content || "").trim().slice(0, 2000);
  const adminReply = clean
    ? {
        authorName: String(authorName || "New Age Studios").trim().slice(0, 80),
        authorAvatar: String(authorAvatar || "/na-studios.svg").trim(),
        content: clean,
        createdAt: new Date().toISOString(),
      }
    : null;

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "product_reviews", reviewId), { adminReply });
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(
    LOCAL_REVIEWS_KEY,
    current.map((r) => (r.id === reviewId ? { ...r, adminReply } : r))
  );

  return adminReply;
}

export async function deleteProductReview(reviewId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, "product_reviews", reviewId));
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(
    LOCAL_REVIEWS_KEY,
    current.filter((r) => r.id !== reviewId)
  );

  return true;
}

export async function addUserReplyToReview(
  reviewId,
  { authorId, authorName, authorAvatar = "", content }
) {
  const clean = String(content || "").trim().slice(0, 1500);
  if (!clean) throw new Error("Empty reply");

  const rand = Math.random().toString(36).slice(2, 8);
  const newReply = {
    id: `rep-${Date.now()}-${rand}`,
    authorId: String(authorId || "user").trim().slice(0, 128),
    authorName: String(authorName || "Community Member").trim().slice(0, 80),
    authorAvatar: String(authorAvatar || "").trim(),
    isAdmin: false,
    status: "pending",
    content: clean,
    createdAt: new Date().toISOString(),
  };

  let nextReplies = [newReply];

  if (isFirebaseConfigured && db) {
    const ref = doc(db, "product_reviews", reviewId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Review not found");
    const prev = Array.isArray(snap.data().replies) ? snap.data().replies : [];
    if (prev.length >= 30) {
      throw new Error("Reply limit reached on this comment.");
    }
    nextReplies = [...prev, newReply];
    await updateDoc(ref, { replies: nextReplies });
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(
    LOCAL_REVIEWS_KEY,
    current.map((r) =>
      r.id === reviewId
        ? { ...r, replies: [...(Array.isArray(r.replies) ? r.replies : []), newReply] }
        : r
    )
  );

  return newReply;
}

export async function moderateReviewReply(reviewId, replyId, nextStatus) {
  const safeStatus = ["approved", "rejected", "pending"].includes(nextStatus)
    ? nextStatus
    : "pending";
  let updatedReplies = null;

  if (isFirebaseConfigured && db) {
    const ref = doc(db, "product_reviews", reviewId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const prev = Array.isArray(snap.data().replies) ? snap.data().replies : [];
      updatedReplies = prev.map((rep) =>
        rep.id === replyId ? { ...rep, status: safeStatus } : rep
      );
      await updateDoc(ref, { replies: updatedReplies });
    }
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(
    LOCAL_REVIEWS_KEY,
    current.map((r) =>
      r.id === reviewId
        ? {
            ...r,
            replies:
              updatedReplies ||
              (r.replies || []).map((rep) =>
                rep.id === replyId ? { ...rep, status: safeStatus } : rep
              ),
          }
        : r
    )
  );

  return updatedReplies;
}

export async function deleteReviewReply(reviewId, replyId) {
  let updatedReplies = null;

  if (isFirebaseConfigured && db) {
    const ref = doc(db, "product_reviews", reviewId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const prev = Array.isArray(snap.data().replies) ? snap.data().replies : [];
      updatedReplies = prev.filter((rep) => rep.id !== replyId);
      await updateDoc(ref, { replies: updatedReplies });
    }
  }

  const current = readBrowserCache(LOCAL_REVIEWS_KEY, []);
  writeBrowserCache(
    LOCAL_REVIEWS_KEY,
    current.map((r) =>
      r.id === reviewId
        ? {
            ...r,
            replies:
              updatedReplies ||
              (r.replies || []).filter((rep) => rep.id !== replyId),
          }
        : r
    )
  );

  return updatedReplies;
}
