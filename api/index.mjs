var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/server/app.ts
import "dotenv/config";
import crypto5 from "node:crypto";
import express from "express";

// src/config/store.ts
var STORE_CONFIG = {
  brandName: "BOSHRakom",
  arabicName: "\u0628\u064F\u0634\u0652\u0631\u064E\u0627\u0643\u064F\u0645\u0652",
  currency: "\u062C.\u0633",
  currencyName: "\u0627\u0644\u062C\u0646\u064A\u0647 \u0627\u0644\u0633\u0648\u062F\u0627\u0646\u064A",
  address: "\u0623\u0645\u062F\u0631\u0645\u0627\u0646\u060C \u0627\u0644\u0625\u0633\u0643\u0627\u0646\u060C \u0627\u0644\u062D\u0627\u0631\u0629 72",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("\u0623\u0645\u062F\u0631\u0645\u0627\u0646\u060C \u0627\u0644\u0625\u0633\u0643\u0627\u0646\u060C \u0627\u0644\u062D\u0627\u0631\u0629 72\u060C \u0627\u0644\u0633\u0648\u062F\u0627\u0646"),
  workingHours: "\u0635\u0628\u0627\u062D\u0627\u064B \u0645\u0646 7 \u0625\u0644\u0649 10\u060C \u0648\u0645\u0633\u0627\u0621\u064B \u0645\u0646 5 \u0625\u0644\u0649 10",
  email: "bshryth612@gmail.com",
  // رقم واتساب للطلبات (+249 964 892 079)
  whatsappOrdersNumber: "249964892079",
  socialLinks: [
    {
      id: "facebook",
      label: "\u0641\u064A\u0633\u0628\u0648\u0643",
      url: "https://www.facebook.com/profile.php?id=61597410549556"
    },
    {
      id: "instagram",
      label: "\u0625\u0646\u0633\u062A\u063A\u0631\u0627\u0645",
      url: "https://www.instagram.com/bosh_rakom"
    },
    {
      id: "tiktok",
      label: "\u062A\u064A\u0643 \u062A\u0648\u0643",
      url: "https://www.tiktok.com/@._boshrakom"
    },
    {
      id: "whatsapp-channel",
      label: "\u0642\u0646\u0627\u0629 \u0648\u0627\u062A\u0633\u0627\u0628",
      url: "https://whatsapp.com/channel/0029VbBZLyC42DcWMpnXCJ3E"
    },
    {
      id: "telegram",
      label: "\u062A\u064A\u0644\u064A\u062C\u0631\u0627\u0645",
      url: "https://t.me/Boshrakomm"
    }
  ],
  terms: [
    "\u064A\u064F\u0624\u0643\u064E\u0651\u062F \u0627\u0644\u0637\u0644\u0628 \u0628\u0639\u062F \u0631\u062F \u0627\u0644\u0645\u062A\u062C\u0631 \u0639\u0628\u0631 \u0648\u0627\u062A\u0633\u0627\u0628.",
    "\u0631\u0633\u0648\u0645 \u0648\u0645\u062F\u0629 \u0627\u0644\u062A\u0648\u0635\u064A\u0644 \u062A\u064F\u062D\u062F\u062F \u062D\u0633\u0628 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0639\u0646\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F.",
    "\u064A\u064F\u0641\u062D\u0635 \u0627\u0644\u0645\u0646\u062A\u062C \u0639\u0646\u062F \u0627\u0644\u0627\u0633\u062A\u0644\u0627\u0645\u060C \u0648\u064A\u064F\u0628\u0644\u064E\u0651\u063A \u0639\u0646 \u0623\u064A \u0639\u064A\u0628 \u062E\u0644\u0627\u0644 24 \u0633\u0627\u0639\u0629.",
    "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0632\u0628\u0648\u0646 \u062A\u064F\u0633\u062A\u062E\u062F\u0645 \u0644\u062A\u0646\u0641\u064A\u0630 \u0627\u0644\u0637\u0644\u0628 \u0641\u0642\u0637."
  ],
  sudanStates: [
    "\u0627\u0644\u062E\u0631\u0637\u0648\u0645",
    "\u0627\u0644\u062C\u0632\u064A\u0631\u0629",
    "\u0627\u0644\u0628\u062D\u0631 \u0627\u0644\u0623\u062D\u0645\u0631",
    "\u0646\u0647\u0631 \u0627\u0644\u0646\u064A\u0644",
    "\u0627\u0644\u0634\u0645\u0627\u0644\u064A\u0629",
    "\u0643\u0633\u0644\u0627",
    "\u0627\u0644\u0642\u0636\u0627\u0631\u0641",
    "\u0633\u0646\u0627\u0631",
    "\u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u0628\u064A\u0636",
    "\u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u0632\u0631\u0642",
    "\u0634\u0645\u0627\u0644 \u0643\u0631\u062F\u0641\u0627\u0646",
    "\u062C\u0646\u0648\u0628 \u0643\u0631\u062F\u0641\u0627\u0646",
    "\u063A\u0631\u0628 \u0643\u0631\u062F\u0641\u0627\u0646",
    "\u0634\u0645\u0627\u0644 \u062F\u0627\u0631\u0641\u0648\u0631",
    "\u062C\u0646\u0648\u0628 \u062F\u0627\u0631\u0641\u0648\u0631",
    "\u063A\u0631\u0628 \u062F\u0627\u0631\u0641\u0648\u0631",
    "\u0648\u0633\u0637 \u062F\u0627\u0631\u0641\u0648\u0631",
    "\u0634\u0631\u0642 \u062F\u0627\u0631\u0641\u0648\u0631"
  ]
};

// src/data/demoProduct.ts
var DEMO_DOVE_PRODUCT_ID = "prod-demo-dove-deodorant";
var DEMO_DOVE_SEED_FLAG_ID = "demo_seed_dove_v1";
var demoDoveProduct = {
  id: DEMO_DOVE_PRODUCT_ID,
  name: "\u0645\u0632\u064A\u0644 \u0639\u0631\u0642 \u062F\u0648\u0641 (\u0628\u064A\u0627\u0646\u0627\u062A \u062A\u062C\u0631\u064A\u0628\u064A\u0629)",
  slug: "dove-deodorant-demo",
  shortDescription: "\u0645\u0646\u062A\u062C \u062A\u062C\u0631\u064A\u0628\u064A \u0644\u0627\u0633\u062A\u0639\u0631\u0627\u0636 \u0645\u064A\u0632\u0629 \u0627\u062E\u062A\u064A\u0627\u0631 \u0627\u0644\u0631\u0648\u0627\u0626\u062D \u0648\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0635\u0648\u0631\u0629 \u0648\u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0644\u0643\u0644 \u062E\u064A\u0627\u0631.",
  description: "\u0646\u0645\u0648\u0630\u062C \u062A\u062C\u0631\u064A\u0628\u064A (Demo) \u0644\u0639\u0631\u0636 \u0645\u064A\u0632\u0629 \u0627\u0644\u0645\u062A\u063A\u064A\u0631\u0627\u062A \u0627\u0644\u0645\u062A\u0639\u062F\u062F\u0629 \u0641\u064A \u0627\u0644\u0645\u062A\u062C\u0631. \u0627\u062E\u062A\u0631 \u0627\u0644\u0631\u0627\u0626\u062D\u0629 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629 \u0644\u064A\u062A\u062D\u062F\u0651\u062B \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0645\u0638\u0647\u0631 \u0627\u0644\u0639\u0628\u0648\u0629 \u0648\u0627\u0644\u0633\u0639\u0631 \u0648\u062D\u0627\u0644\u0629 \u0627\u0644\u062A\u0648\u0641\u0631 \u0644\u0643\u0644 \u0631\u0627\u0626\u062D\u0629 \u0639\u0644\u0649 \u062D\u062F\u0629. \u062C\u0645\u064A\u0639 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u0643\u0645\u064A\u0627\u062A \u0627\u0644\u0645\u0639\u0631\u0648\u0636\u0629 \u0647\u0646\u0627 \u0642\u064A\u0645 \u062A\u062C\u0631\u064A\u0628\u064A\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062A\u0639\u062F\u064A\u0644 \u0623\u0648 \u0627\u0644\u062D\u0630\u0641 \u0645\u0646 \u0644\u0648\u062D\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629.",
  price: 12e3,
  categoryId: "cat-skincare",
  brand: "Dove",
  image: "/src/assets/images/dove_original_demo.webp",
  variants: ["Original", "Cucumber & Green Tea", "Pomegranate", "Pear & Aloe Vera"],
  variantOptions: [
    {
      id: "var-dove-original",
      name: "Original",
      image: "/src/assets/images/dove_original_demo.webp",
      stock: 15,
      sortOrder: 0
    },
    {
      id: "var-dove-cucumber",
      name: "Cucumber & Green Tea",
      image: "/src/assets/images/dove_cucumber_demo.webp",
      stock: 8,
      price: 12500,
      sortOrder: 1
    },
    {
      id: "var-dove-pomegranate",
      name: "Pomegranate",
      image: "/src/assets/images/dove_pomegranate_demo.webp",
      stock: 5,
      price: 13e3,
      sortOrder: 2
    },
    {
      id: "var-dove-pear",
      name: "Pear & Aloe Vera",
      image: "/src/assets/images/dove_pear_demo.webp",
      stock: 3,
      price: 12500,
      sortOrder: 3
    }
  ],
  inStock: true,
  isBestSeller: false,
  isNew: true,
  isFeatured: true,
  isDemo: true,
  notes: ["Original", "Cucumber & Green Tea", "Pomegranate", "Pear & Aloe Vera"],
  createdAt: "2026-12-23"
};

// src/data/mockData.ts
var HERO_IMAGE = "/src/assets/images/hero_boshrakom_luxury_1797946538402.jpg";
var IMG_OUD = "/src/assets/images/product_oud_noir_perfume_1797946538273.jpg";
var IMG_ROSE = "/src/assets/images/product_rose_velvet_perfume_1797946539090.jpg";
var IMG_SERUM = "/src/assets/images/product_gold_elixir_serum_1797946539091.jpg";
var IMG_LIPSTICK = "/src/assets/images/product_velvet_lipstick_1797946540613.jpg";
var IMG_CREAM = "/src/assets/images/product_silk_cream_jar_1797946537965.jpg";
var initialCategories = [
  {
    id: "cat-perfumes",
    name: "\u0627\u0644\u0639\u0637\u0648\u0631 \u0627\u0644\u0641\u0627\u062E\u0631\u0629",
    englishName: "Fine Fragrances",
    slug: "perfumes",
    description: "\u062A\u0648\u0644\u064A\u0641\u0627\u062A \u0639\u0637\u0631\u064A\u0629 \u0645\u062A\u0642\u0646\u0629 \u062A\u0645\u0632\u062C \u0628\u064A\u0646 \u0646\u0641\u062D\u0627\u062A \u0627\u0644\u0639\u0648\u062F \u0627\u0644\u0634\u0631\u0642\u064A \u0648\u0627\u0644\u0632\u0647\u0648\u0631 \u0627\u0644\u0646\u0627\u0639\u0645\u0629.",
    image: IMG_OUD
  },
  {
    id: "cat-skincare",
    name: "\u0627\u0644\u0639\u0646\u0627\u064A\u0629 \u0628\u0627\u0644\u0628\u0634\u0631\u0629",
    englishName: "Skincare Rituals",
    slug: "skincare",
    description: "\u062A\u0631\u0643\u064A\u0628\u0627\u062A \u0644\u0637\u064A\u0641\u0629 \u0648\u063A\u0646\u064A\u0629 \u0628\u0627\u0644\u062E\u0644\u0627\u0635\u0627\u062A \u0627\u0644\u0637\u0628\u064A\u0639\u064A\u0629 \u0644\u0625\u0634\u0631\u0627\u0642\u0629 \u0645\u062A\u0648\u0627\u0632\u0646\u0629 \u0648\u0647\u0627\u062F\u0626\u0629.",
    image: IMG_SERUM
  },
  {
    id: "cat-personal-care",
    name: "\u0627\u0644\u0639\u0646\u0627\u064A\u0629 \u0627\u0644\u0634\u062E\u0635\u064A\u0629",
    englishName: "Personal Care",
    slug: "personal-care",
    description: "\u0645\u0632\u064A\u0644\u0627\u062A \u062A\u0639\u0631\u0642 \u0648\u0645\u0633\u062A\u062D\u0636\u0631\u0627\u062A \u062D\u0645\u0627\u064A\u0629 \u064A\u0648\u0645\u064A\u0629 \u0645\u0646\u0639\u0634\u0629 \u0648\u0639\u0627\u0644\u064A\u0629 \u0627\u0644\u062C\u0648\u062F\u0629.",
    image: "/assets/products/rexona-spray.webp"
  },
  {
    id: "cat-makeup",
    name: "\u0645\u0633\u062A\u062D\u0636\u0631\u0627\u062A \u0627\u0644\u062A\u062C\u0645\u064A\u0644",
    englishName: "Beauty & Color",
    slug: "makeup",
    description: "\u0623\u0644\u0648\u0627\u0646 \u0645\u062E\u0645\u0644\u064A\u0629 \u0631\u0627\u0642\u064A\u0629 \u062A\u0628\u0631\u0632 \u062C\u0645\u0627\u0644\u0643 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0628\u062B\u0628\u0627\u062A \u0648\u0644\u0645\u0633\u0629 \u0646\u0627\u0639\u0645\u0629.",
    image: IMG_LIPSTICK
  },
  {
    id: "cat-sets",
    name: "\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0627\u0644\u0625\u0647\u062F\u0627\u0621",
    englishName: "Curated Sets",
    slug: "sets",
    description: "\u0647\u062F\u0627\u064A\u0627 \u0623\u0646\u064A\u0642\u0629 \u0645\u0646\u0633\u0651\u0642\u0629 \u0628\u0639\u0646\u0627\u064A\u0629 \u0644\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062A \u0627\u0644\u062E\u0627\u0635\u0629 \u0648\u0623\u062D\u0628\u0627\u0626\u0643\u0645.",
    image: IMG_ROSE
  }
];
var initialProducts = [
  {
    id: "prod-1",
    name: "\u0639\u0637\u0631 \u0639\u0648\u062F \u0646\u0648\u0627\u0631 \u0627\u0644\u0645\u0644\u0643\u064A",
    slug: "oud-noir-royal",
    shortDescription: "\u062A\u0648\u0644\u064A\u0641\u0629 \u062F\u0627\u0641\u0626\u0629 \u0645\u0646 \u0627\u0644\u0639\u0648\u062F \u0627\u0644\u0645\u062F\u062E\u0646 \u0648\u0627\u0644\u0639\u0646\u0628\u0631 \u0648\u0644\u0645\u0633\u0629 \u0641\u0627\u0646\u064A\u0644\u064A\u0627 \u0646\u0627\u0639\u0645\u0629.",
    description: "\u0639\u0637\u0631 \u0644\u0644\u062C\u0646\u0633\u064A\u0646 \u0645\u0635\u0645\u0645 \u0644\u062D\u0636\u0648\u0631 \u0645\u062A\u0648\u0627\u0632\u0646 \u0648\u0639\u0645\u064A\u0642. \u064A\u0641\u062A\u062A\u062D \u0628\u0646\u0641\u062D\u0627\u062A \u0627\u0644\u0628\u0631\u063A\u0645\u0648\u062A \u0648\u0627\u0644\u0641\u0644\u0641\u0644 \u0627\u0644\u0648\u0631\u062F\u064A\u060C \u062B\u0645 \u064A\u0633\u062A\u0642\u0631 \u0639\u0644\u0649 \u0642\u0644\u0628 \u0645\u0646 \u0627\u0644\u0639\u0648\u062F \u0627\u0644\u0641\u0627\u062E\u0631 \u0648\u0627\u0644\u0648\u0631\u062F \u0627\u0644\u062F\u0645\u0634\u0642\u064A\u060C \u0648\u064A\u064F\u062E\u062A\u062A\u0645 \u0628\u0642\u0627\u0639\u062F\u0629 \u062F\u0627\u0641\u0626\u0629 \u0645\u0646 \u0627\u0644\u0639\u0646\u0628\u0631 \u0648\u062E\u0634\u0628 \u0627\u0644\u0635\u0646\u062F\u0644 \u062A\u062F\u0648\u0645 \u0644\u0633\u0627\u0639\u0627\u062A \u0637\u0648\u064A\u0644\u0629.",
    price: 85e3,
    originalPrice: 98e3,
    categoryId: "cat-perfumes",
    brand: "BOSHRakom Priv\xE9",
    image: IMG_OUD,
    variants: ["50 \u0645\u0644", "100 \u0645\u0644"],
    inStock: true,
    isBestSeller: true,
    isNew: false,
    isFeatured: true,
    notes: ["\u0627\u0644\u0628\u0631\u063A\u0645\u0648\u062A", "\u0627\u0644\u0639\u0648\u062F \u0627\u0644\u0645\u062F\u062E\u0646", "\u0627\u0644\u0639\u0646\u0628\u0631 \u0627\u0644\u062F\u0627\u0641\u0626"],
    createdAt: "2026-12-01"
  },
  {
    id: "prod-2",
    name: "\u0639\u0637\u0631 \u0631\u0648\u0632 \u0641\u064A\u0644\u0641\u064A\u062A",
    slug: "rose-velvet-edp",
    shortDescription: "\u0646\u0641\u062D\u0627\u062A \u0632\u0647\u0631\u064A\u0629 \u0623\u0646\u062B\u0648\u064A\u0629 \u0646\u0627\u0639\u0645\u0629 \u0645\u0646 \u0627\u0644\u0648\u0631\u062F \u0627\u0644\u062F\u0645\u0634\u0642\u064A \u0648\u0627\u0644\u0645\u0633\u0643 \u0627\u0644\u0623\u0628\u064A\u0636.",
    description: "\u0639\u0628\u064A\u0631 \u0631\u0642\u064A\u0642 \u064A\u062C\u0645\u0639 \u0628\u064A\u0646 \u0646\u0642\u0627\u0621 \u0627\u0644\u0628\u062A\u0644\u0627\u062A \u0627\u0644\u0635\u0628\u0627\u062D\u064A\u0629 \u0648\u062F\u0641\u0621 \u0627\u0644\u0645\u0633\u0643 \u0627\u0644\u0645\u062E\u0645\u0644\u064A. \u062E\u064A\u0627\u0631 \u0645\u062B\u0627\u0644\u064A \u0644\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u064A\u0648\u0645\u064A \u0648\u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062A \u0627\u0644\u0647\u0627\u062F\u0626\u0629 \u0644\u0645\u0646 \u064A\u0641\u0636\u0644\u0646 \u0627\u0644\u0623\u0646\u0627\u0642\u0629 \u0627\u0644\u0646\u0627\u0639\u0645\u0629.",
    price: 72e3,
    categoryId: "cat-perfumes",
    brand: "Maison Lumi\xE8re",
    image: IMG_ROSE,
    variants: ["50 \u0645\u0644", "100 \u0645\u0644"],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ["\u0627\u0644\u0643\u0645\u062B\u0631\u0649", "\u0627\u0644\u0648\u0631\u062F \u0627\u0644\u062F\u0645\u0634\u0642\u064A", "\u0627\u0644\u0645\u0633\u0643 \u0627\u0644\u0623\u0628\u064A\u0636"],
    createdAt: "2026-12-12"
  },
  {
    id: "prod-3",
    name: "\u0625\u0643\u0633\u064A\u0631 \u0627\u0644\u0630\u0647\u0628 \u0644\u0644\u0648\u062C\u0647",
    slug: "gold-elixir-serum",
    shortDescription: "\u0633\u064A\u0631\u0648\u0645 \u0646\u0628\u0627\u062A\u064A \u062E\u0641\u064A\u0641 \u064A\u0645\u0646\u062D \u0627\u0644\u0628\u0634\u0631\u0629 \u0625\u0634\u0631\u0627\u0642\u0629 \u0635\u062D\u064A\u0629 \u0648\u062A\u0631\u0637\u064A\u0628\u0627\u064B \u0639\u0645\u064A\u0642\u0627\u064B.",
    description: "\u062A\u0631\u0643\u064A\u0628\u0629 \u063A\u0646\u064A\u0629 \u0628\u0632\u064A\u0648\u062A \u0637\u0628\u064A\u0639\u064A\u0629 \u0645\u0636\u063A\u0648\u0637\u0629 \u0639\u0644\u0649 \u0627\u0644\u0628\u0627\u0631\u062F \u0648\u0641\u064A\u062A\u0627\u0645\u064A\u0646 E \u062A\u0633\u0627\u0639\u062F \u0639\u0644\u0649 \u062A\u062C\u062F\u064A\u062F \u0645\u0638\u0647\u0631 \u0627\u0644\u0628\u0634\u0631\u0629 \u0648\u062A\u0647\u062F\u0626\u062A\u0647\u0627. \u0633\u0631\u064A\u0639 \u0627\u0644\u0627\u0645\u062A\u0635\u0627\u0635 \u0648\u0644\u0627 \u064A\u062A\u0631\u0643 \u0623\u062B\u0631\u0627\u064B \u062F\u0647\u0646\u064A\u0627\u064B\u060C \u0645\u0646\u0627\u0633\u0628 \u0644\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0635\u0628\u0627\u062D\u064A \u0648\u0627\u0644\u0645\u0633\u0627\u0626\u064A.",
    price: 48e3,
    originalPrice: 56e3,
    categoryId: "cat-skincare",
    brand: "Aurelia Botanicals",
    image: IMG_SERUM,
    variants: ["30 \u0645\u0644", "50 \u0645\u0644"],
    inStock: true,
    isBestSeller: true,
    isNew: false,
    isFeatured: true,
    notes: ["\u0632\u064A\u062A \u0627\u0644\u0623\u0631\u063A\u0627\u0646", "\u0641\u064A\u062A\u0627\u0645\u064A\u0646 E", "\u062E\u0644\u0627\u0635\u0629 \u0627\u0644\u0628\u0627\u0628\u0648\u0646\u062C"],
    createdAt: "2026-11-22"
  },
  {
    id: "prod-4",
    name: "\u0623\u062D\u0645\u0631 \u0634\u0641\u0627\u0647 \u0645\u062E\u0645\u0644\u064A \u2013 \u0648\u0631\u062F\u064A \u062F\u0627\u0643\u0646",
    slug: "velvet-matte-lipstick-mauve",
    shortDescription: "\u0644\u0648\u0646 \u063A\u0646\u064A \u0628\u0644\u0645\u0633\u0629 \u0645\u0637\u0641\u064A\u0629 \u0646\u0627\u0639\u0645\u0629 \u0648\u062A\u0631\u0637\u064A\u0628 \u064A\u062F\u0648\u0645 \u0637\u0648\u0627\u0644 \u0627\u0644\u064A\u0648\u0645.",
    description: "\u0623\u062D\u0645\u0631 \u0634\u0641\u0627\u0647 \u0628\u062A\u0631\u0643\u064A\u0628\u0629 \u0643\u0631\u064A\u0645\u064A\u0629 \u062A\u062A\u062D\u0648\u0644 \u0625\u0644\u0649 \u0644\u0645\u0633\u0629 \u0645\u062E\u0645\u0644\u064A\u0629 \u0647\u0627\u062F\u0626\u0629 \u062F\u0648\u0646 \u0627\u0644\u062A\u0633\u0628\u0628 \u0628\u062C\u0641\u0627\u0641 \u0627\u0644\u0634\u0641\u0627\u0647. \u064A\u0623\u062A\u064A \u0641\u064A \u0639\u0628\u0648\u0629 \u0641\u0627\u062E\u0631\u0629 \u0628\u062A\u0641\u0627\u0635\u064A\u0644 \u0630\u0647\u0628\u064A\u0629 \u0646\u0627\u0639\u0645\u0629 \u062A\u0646\u0627\u0633\u0628 \u062D\u0642\u064A\u0628\u062A\u0643 \u0627\u0644\u064A\u0648\u0645\u064A\u0629.",
    price: 26e3,
    categoryId: "cat-makeup",
    brand: "Velours Paris",
    image: IMG_LIPSTICK,
    variants: ["01 \u0648\u0631\u062F\u064A \u062F\u0627\u0643\u0646", "02 \u062A\u0648\u062A\u064A \u0647\u0627\u062F\u0626", "03 \u0646\u0648\u062F \u062F\u0627\u0641\u0626"],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ["\u0632\u0628\u062F\u0629 \u0627\u0644\u0634\u064A\u0627", "\u0632\u064A\u062A \u0627\u0644\u062C\u0648\u062C\u0648\u0628\u0627", "\u062B\u0628\u0627\u062A 8 \u0633\u0627\u0639\u0627\u062A"],
    createdAt: "2026-12-16"
  },
  {
    id: "prod-5",
    name: "\u0643\u0631\u064A\u0645 \u0627\u0644\u062D\u0631\u064A\u0631 \u0627\u0644\u0645\u0631\u0637\u0628 \u0644\u0644\u0648\u062C\u0647",
    slug: "silk-moisture-cream",
    shortDescription: "\u062A\u0631\u0637\u064A\u0628 \u064A\u0648\u0645\u064A \u0645\u062A\u0648\u0627\u0632\u0646 \u064A\u0645\u0646\u062D \u0627\u0644\u0628\u0634\u0631\u0629 \u0645\u0644\u0645\u0633\u0627\u064B \u0646\u0627\u0639\u0645\u0627\u064B \u0648\u0645\u0638\u0647\u0631\u0627\u064B \u0645\u0634\u0631\u0642\u0627\u064B.",
    description: "\u0643\u0631\u064A\u0645 \u063A\u0646\u064A \u0648\u0645\u0631\u064A\u062D \u0628\u0642\u0648\u0627\u0645 \u062D\u0631\u064A\u0631\u064A \u064A\u0639\u0632\u0632 \u062D\u0627\u062C\u0632 \u0627\u0644\u0628\u0634\u0631\u0629 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0648\u064A\u062D\u0641\u0638 \u0631\u0637\u0648\u0628\u062A\u0647\u0627 \u0637\u0648\u0627\u0644 \u0627\u0644\u064A\u0648\u0645. \u0645\u0635\u0645\u0645 \u062E\u0635\u064A\u0635\u0627\u064B \u0644\u0644\u0628\u0634\u0631\u0629 \u0627\u0644\u0639\u0627\u062F\u064A\u0629 \u0648\u0627\u0644\u062C\u0627\u0641\u0629 \u0648\u0627\u0644\u062D\u0633\u0627\u0633\u0629.",
    price: 42e3,
    categoryId: "cat-skincare",
    brand: "Aurelia Botanicals",
    image: IMG_CREAM,
    variants: ["50 \u0645\u0644", "100 \u0645\u0644"],
    inStock: true,
    isBestSeller: false,
    isNew: true,
    isFeatured: false,
    notes: ["\u062D\u0645\u0636 \u0627\u0644\u0647\u064A\u0627\u0644\u0648\u0631\u0648\u0646\u064A\u0643", "\u0627\u0644\u0633\u064A\u0631\u0627\u0645\u064A\u062F", "\u0645\u0627\u0621 \u0627\u0644\u0648\u0631\u062F"],
    createdAt: "2026-12-18"
  },
  {
    id: "prod-6",
    name: "\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0623\u0646\u0627\u0642\u0629 \u0627\u0644\u0645\u0633\u0627\u0626\u064A\u0629",
    slug: "evening-elegance-set",
    shortDescription: "\u062A\u0636\u0645 \u0639\u0637\u0631 \u0639\u0648\u062F \u0646\u0648\u0627\u0631 50 \u0645\u0644 \u0648\u0633\u064A\u0631\u0648\u0645 \u0627\u0644\u0625\u0643\u0633\u064A\u0631 \u0627\u0644\u0630\u0647\u0628\u064A \u0641\u064A \u0639\u0644\u0628\u0629 \u0625\u0647\u062F\u0627\u0621.",
    description: "\u0647\u062F\u064A\u0629 \u0645\u062A\u0643\u0627\u0645\u0644\u0629 \u062A\u062C\u0645\u0639 \u0628\u064A\u0646 \u0639\u0628\u064A\u0631 \u0627\u0644\u0639\u0648\u062F \u0627\u0644\u0641\u0627\u062E\u0631 \u0648\u0631\u0648\u062A\u064A\u0646 \u0627\u0644\u0639\u0646\u0627\u064A\u0629 \u0627\u0644\u0644\u064A\u0644\u064A\u0629 \u0628\u0627\u0644\u0628\u0634\u0631\u0629. \u062A\u0623\u062A\u064A \u0645\u063A\u0644\u0641\u0629 \u0628\u062A\u0635\u0645\u064A\u0645 \u0628\u0633\u064A\u0637 \u0648\u0631\u0627\u0642\u064D \u0628\u0627\u0644\u0644\u0648\u0646\u064A\u0646 \u0627\u0644\u0628\u0646\u0641\u0633\u062C\u064A \u0627\u0644\u062F\u0627\u0643\u0646 \u0648\u0627\u0644\u0630\u0647\u0628\u064A \u0627\u0644\u0634\u0627\u0645\u0628\u0627\u0646\u064A\u0627.",
    price: 12e4,
    originalPrice: 133e3,
    categoryId: "cat-sets",
    brand: "BOSHRakom Priv\xE9",
    image: IMG_OUD,
    variants: ["\u062A\u063A\u0644\u064A\u0641 \u0643\u0644\u0627\u0633\u064A\u0643\u064A", "\u062A\u063A\u0644\u064A\u0641 \u0645\u0639 \u0628\u0637\u0627\u0642\u0629 \u0625\u0647\u062F\u0627\u0621"],
    inStock: true,
    isBestSeller: false,
    isNew: true,
    isFeatured: true,
    notes: ["\u0639\u0648\u062F \u0646\u0648\u0627\u0631 50 \u0645\u0644", "\u0625\u0643\u0633\u064A\u0631 \u0627\u0644\u0630\u0647\u0628 30 \u0645\u0644"],
    createdAt: "2026-12-19"
  },
  {
    id: "prod-7",
    name: "\u0639\u0637\u0631 \u0639\u0646\u0628\u0631 \u0627\u0644\u0645\u0633\u0643 \u0627\u0644\u0623\u0628\u064A\u0636",
    slug: "amber-white-musk",
    shortDescription: "\u0639\u0637\u0631 \u0647\u0627\u062F\u0626 \u0648\u0646\u0638\u064A\u0641 \u064A\u0645\u0632\u062C \u0628\u064A\u0646 \u0627\u0644\u0645\u0633\u0643 \u0627\u0644\u0635\u0627\u0641\u064A \u0648\u0627\u0644\u064A\u0627\u0633\u0645\u064A\u0646 \u0627\u0644\u0623\u0628\u064A\u0636.",
    description: "\u0627\u062E\u062A\u064A\u0627\u0631 \u0645\u062B\u0627\u0644\u064A \u0644\u0645\u062D\u0628\u064A \u0627\u0644\u0631\u0648\u0627\u0626\u062D \u0627\u0644\u0631\u0627\u0642\u064A\u0629 \u0627\u0644\u062A\u064A \u062A\u062A\u0631\u0643 \u0627\u0646\u0637\u0628\u0627\u0639\u0627\u064B \u0646\u0638\u064A\u0641\u0627\u064B \u0648\u062F\u0627\u0641\u0626\u0627\u064B. \u0645\u0646\u0627\u0633\u0628 \u0644\u0623\u0648\u0642\u0627\u062A \u0627\u0644\u0639\u0645\u0644 \u0648\u0627\u0644\u0644\u0642\u0627\u0621\u0627\u062A \u0627\u0644\u0646\u0647\u0627\u0631\u064A\u0629 \u0628\u0641\u0636\u0644 \u062A\u0648\u0627\u0632\u0646\u0647 \u0627\u0644\u0639\u0637\u0631\u064A \u0627\u0644\u0644\u0637\u064A\u0641.",
    price: 68e3,
    categoryId: "cat-perfumes",
    brand: "Maison Lumi\xE8re",
    image: IMG_ROSE,
    variants: ["50 \u0645\u0644", "100 \u0645\u0644"],
    inStock: false,
    isBestSeller: false,
    isNew: false,
    isFeatured: false,
    notes: ["\u0627\u0644\u0645\u0633\u0643 \u0627\u0644\u0623\u0628\u064A\u0636", "\u0627\u0644\u064A\u0627\u0633\u0645\u064A\u0646", "\u062E\u0634\u0628 \u0627\u0644\u0623\u0631\u0632"],
    createdAt: "2026-11-10"
  },
  {
    id: "prod-8",
    name: "\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0625\u0634\u0631\u0627\u0642\u0629 \u0627\u0644\u0635\u0628\u0627\u062D\u064A\u0629",
    slug: "morning-glow-set",
    shortDescription: "\u062B\u0646\u0627\u0626\u064A \u0627\u0644\u0639\u0646\u0627\u064A\u0629 \u0627\u0644\u0645\u062A\u0643\u0627\u0645\u0644: \u0643\u0631\u064A\u0645 \u0627\u0644\u062D\u0631\u064A\u0631 \u0627\u0644\u0645\u0631\u0637\u0628 \u0648\u0633\u064A\u0631\u0648\u0645 \u0627\u0644\u0630\u0647\u0628.",
    description: "\u0631\u0648\u062A\u064A\u0646 \u0635\u0628\u0627\u062D\u064A \u0648\u0645\u0633\u0627\u0626\u064A \u0628\u0633\u064A\u0637 \u0641\u064A \u062E\u0637\u0648\u062A\u064A\u0646 \u064A\u0645\u0646\u062D \u0628\u0634\u0631\u062A\u0643 \u062A\u0631\u0637\u064A\u0628\u0627\u064B \u0645\u0633\u062A\u062F\u0627\u0645\u0627\u064B \u0648\u0645\u0638\u0647\u0631\u0627\u064B \u062D\u064A\u0648\u064A\u0627\u064B \u0637\u0628\u064A\u0639\u064A\u0627\u064B \u0637\u0648\u0627\u0644 \u0641\u0635\u0648\u0644 \u0627\u0644\u0633\u0646\u0629.",
    price: 82e3,
    originalPrice: 9e4,
    categoryId: "cat-sets",
    brand: "Aurelia Botanicals",
    image: IMG_CREAM,
    variants: ["\u0639\u0628\u0648\u0629 \u0642\u064A\u0627\u0633\u064A\u0629"],
    inStock: true,
    isBestSeller: false,
    isNew: false,
    isFeatured: false,
    notes: ["\u0643\u0631\u064A\u0645 \u0627\u0644\u062D\u0631\u064A\u0631 50 \u0645\u0644", "\u0625\u0643\u0633\u064A\u0631 \u0627\u0644\u0630\u0647\u0628 30 \u0645\u0644"],
    createdAt: "2026-11-28"
  },
  demoDoveProduct,
  // Vaseline, Rexona, and Dove Professional Initial Collection with Local WebP Assets
  {
    id: "prod-vrd-vaseline-lotion",
    name: "\u0644\u0648\u0634\u0646 \u0641\u0627\u0632\u0644\u064A\u0646 \u0644\u0644\u0639\u0646\u0627\u064A\u0629 \u0627\u0644\u0645\u0631\u0643\u0632\u0629 \u0628\u0627\u0644\u0643\u0627\u0643\u0627\u0648",
    slug: "vaseline-cocoa-radiant-lotion",
    shortDescription: "\u0645\u0631\u0637\u064A\u0628 \u0639\u0645\u064A\u0642 \u063A\u0646\u064A \u0628\u0632\u0628\u062F\u0629 \u0627\u0644\u0643\u0627\u0643\u0627\u0648 \u0627\u0644\u0646\u0642\u064A\u0629 \u0644\u0625\u0634\u0631\u0627\u0642\u0629 \u0637\u0628\u064A\u0639\u064A\u0629 \u0648\u0628\u0634\u0631\u0629 \u0641\u0627\u0626\u0642\u0629 \u0627\u0644\u0646\u0639\u0648\u0645\u0629.",
    description: "\u0644\u0648\u0634\u0646 \u0627\u0644\u062C\u0633\u0645 \u0641\u0627\u0632\u0644\u064A\u0646 \u0643\u0648\u0643\u0648\u0627 \u0631\u0627\u064A\u062F\u064A\u0627\u0646\u062A \u064A\u063A\u0630\u064A \u0627\u0644\u0628\u0634\u0631\u0629 \u0627\u0644\u062C\u0627\u0641\u0629 \u0648\u0627\u0644\u0628\u0627\u0647\u062A\u0629 \u0628\u0639\u0645\u0642\u060C \u0648\u064A\u0645\u062A\u0635\u0647 \u0627\u0644\u062C\u0644\u062F \u0628\u0633\u0631\u0639\u0629 \u062F\u0648\u0646 \u0623\u064A \u0623\u062B\u0631 \u062F\u0647\u0646\u064A\u060C \u0644\u064A\u062A\u0631\u0643 \u0628\u0634\u0631\u062A\u0643 \u0646\u0627\u0639\u0645\u0629 \u0648\u0645\u062A\u0623\u0644\u0642\u0629 \u0628\u0631\u0627\u0626\u062D\u0629 \u0627\u0644\u0643\u0627\u0643\u0627\u0648 \u0627\u0644\u0632\u0643\u064A\u0629.",
    price: 38e3,
    originalPrice: 44e3,
    categoryId: "cat-skincare",
    brand: "Vaseline",
    image: "/assets/products/vaseline-lotion.webp",
    variants: ["200 \u0645\u0644", "400 \u0645\u0644"],
    variantOptions: [
      { id: "v-vas-lotion-200", name: "200 \u0645\u0644", image: "/assets/products/vaseline-lotion.webp", stock: 25, price: 25e3, sortOrder: 0 },
      { id: "v-vas-lotion-400", name: "400 \u0645\u0644", image: "/assets/products/vaseline-lotion.webp", stock: 40, price: 38e3, sortOrder: 1 }
    ],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ["\u0632\u0628\u062F\u0629 \u0627\u0644\u0643\u0627\u0643\u0627\u0648 \u0627\u0644\u0646\u0642\u064A\u0629", "\u0644\u064A\u0628\u064A\u062F\u0632 \u0627\u0644\u062A\u0631\u0637\u064A\u0628 \u0627\u0644\u0639\u0645\u064A\u0642", "\u0641\u064A\u062A\u0627\u0645\u064A\u0646 E"],
    createdAt: "2026-12-23"
  },
  {
    id: "prod-vrd-vaseline-lip",
    name: "\u0645\u0631\u0637\u0628 \u0627\u0644\u0634\u0641\u0627\u0647 \u0641\u0627\u0632\u0644\u064A\u0646 \u062A\u064A\u0631\u0627\u0628\u064A",
    slug: "vaseline-lip-therapy-rosy",
    shortDescription: "\u0639\u0646\u0627\u064A\u0629 \u0641\u0627\u0626\u0642\u0629 \u0628\u0627\u0644\u0634\u0641\u0627\u0647 \u0627\u0644\u062C\u0627\u0641\u0629 \u0648\u0627\u0644\u0645\u062A\u0634\u0642\u0642\u0629 \u0645\u0639 \u062A\u0631\u0637\u064A\u0628 \u0637\u0648\u064A\u0644 \u0627\u0644\u0623\u0645\u062F \u0648\u062D\u0645\u0627\u064A\u0629 \u0623\u0643\u064A\u062F\u0629.",
    description: "\u0645\u0631\u0637\u0628 \u0627\u0644\u0634\u0641\u0627\u0647 \u0641\u0627\u0632\u0644\u064A\u0646 \u064A\u063A\u0630\u064A \u0627\u0644\u0634\u0641\u0627\u0647 \u0648\u064A\u062D\u0641\u0638 \u062A\u0631\u0637\u064A\u0628\u0647\u0627 \u0627\u0644\u0637\u0628\u064A\u0639\u064A. \u0645\u062A\u0648\u0641\u0631 \u0628\u0646\u0643\u0647\u0629 \u0632\u0628\u062F\u0629 \u0627\u0644\u0643\u0627\u0643\u0627\u0648 \u0627\u0644\u0645\u063A\u0630\u064A\u0629 \u0648\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0648\u0631\u062F\u064A \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0627\u0644\u0647\u0627\u062F\u0626.",
    price: 14e3,
    categoryId: "cat-skincare",
    brand: "Vaseline",
    image: "/assets/products/vaseline-lip.webp",
    variants: ["\u0627\u0644\u0648\u0631\u062F\u064A (Rosy Lips)", "\u0632\u0628\u062F\u0629 \u0627\u0644\u0643\u0627\u0643\u0627\u0648 (Cocoa Butter)"],
    variantOptions: [
      { id: "v-vas-lip-rosy", name: "\u0627\u0644\u0648\u0631\u062F\u064A (Rosy Lips)", image: "/assets/products/vaseline-lip.webp", stock: 35, price: 14e3, sortOrder: 0 },
      { id: "v-vas-lip-cocoa", name: "\u0632\u0628\u062F\u0629 \u0627\u0644\u0643\u0627\u0643\u0627\u0648 (Cocoa Butter)", image: "/assets/products/vaseline-lip.webp", stock: 30, price: 14e3, sortOrder: 1 }
    ],
    inStock: true,
    isBestSeller: true,
    isNew: false,
    isFeatured: true,
    notes: ["\u0632\u0628\u062F\u0629 \u0627\u0644\u0634\u064A\u0627", "\u0641\u0627\u0632\u0644\u064A\u0646 \u0646\u0642\u064A", "\u0639\u0637\u0631 \u0627\u0644\u0648\u0631\u062F \u0627\u0644\u062E\u0641\u064A\u0641"],
    createdAt: "2026-12-23"
  },
  {
    id: "prod-vrd-rexona-spray",
    name: "\u0628\u062E\u0627\u062E \u0631\u064A\u0643\u0633\u0648\u0646\u0627 \u0645\u0636\u0627\u062F \u0644\u0644\u062A\u0639\u0631\u0642 \u0634\u0627\u0648\u0631 \u0641\u0631\u064A\u0634",
    slug: "rexona-powder-dry-spray",
    shortDescription: "\u0627\u0646\u062A\u0639\u0627\u0634 \u064A\u062F\u0648\u0645 48 \u0633\u0627\u0639\u0629 \u0648\u062D\u0645\u0627\u064A\u0629 \u0641\u0627\u0626\u0642\u0629 \u0636\u062F \u0627\u0644\u062A\u0639\u0631\u0642 \u0648\u0627\u0644\u0631\u0648\u0627\u0626\u062D \u063A\u064A\u0631 \u0627\u0644\u0645\u0631\u063A\u0648\u0628\u0629.",
    description: "\u0628\u062E\u0627\u062E \u0631\u064A\u0643\u0633\u0648\u0646\u0627 \u0628\u062A\u0642\u0646\u064A\u0629 \u0645\u0648\u0634\u0646 \u0633\u0646\u0633 \u0627\u0644\u0641\u0639\u0627\u0644\u0629\u060C \u064A\u062A\u0641\u0627\u0639\u0644 \u0645\u0628\u0627\u0634\u0631\u0629 \u0645\u0639 \u062D\u0631\u0643\u0629 \u062C\u0633\u0645\u0643 \u0644\u064A\u0645\u0646\u062D\u0643 \u0627\u0646\u062A\u0639\u0627\u0634\u0627\u064B \u0645\u0636\u0627\u0639\u0641\u0627\u064B \u0648\u062D\u0645\u0627\u064A\u0629 \u0623\u0643\u064A\u062F\u0629 \u0637\u0648\u0627\u0644 \u0627\u0644\u064A\u0648\u0645.",
    price: 22e3,
    originalPrice: 26e3,
    categoryId: "cat-personal-care",
    brand: "Rexona",
    image: "/assets/products/rexona-spray.webp",
    variants: ["Powder Dry", "Shower Fresh"],
    variantOptions: [
      { id: "v-rex-spray-powder", name: "Powder Dry", image: "/assets/products/rexona-spray.webp", stock: 30, price: 22e3, sortOrder: 0 },
      { id: "v-rex-spray-shower", name: "Shower Fresh", image: "/assets/products/rexona-spray.webp", stock: 25, price: 22e3, sortOrder: 1 }
    ],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ["\u062A\u0642\u0646\u064A\u0629 \u0645\u0648\u0634\u0646 \u0633\u0646\u0633", "\u062D\u0645\u0627\u064A\u0629 48 \u0633\u0627\u0639\u0629", "\u0645\u0646\u0639\u0634 \u0648\u0646\u0638\u064A\u0641"],
    createdAt: "2026-12-23"
  },
  {
    id: "prod-vrd-rexona-stick",
    name: "\u0631\u0643\u0633\u0648\u0646\u0627 \u0633\u062A\u064A\u0643 \u062D\u0645\u0627\u064A\u0629 \u0643\u0644\u064A\u0646\u064A\u0643\u0627\u0644",
    slug: "rexona-clinical-protection-stick",
    shortDescription: "\u062D\u0645\u0627\u064A\u0629 \u0641\u0627\u0626\u0642\u0629 \u0648\u0639\u0627\u0644\u064A\u0629 \u0627\u0644\u0643\u0641\u0627\u0621\u0629 \u0636\u062F \u0627\u0644\u062A\u0639\u0631\u0642 \u0627\u0644\u0634\u062F\u064A\u062F \u0645\u0639 \u0645\u0644\u0645\u0633 \u0643\u0631\u064A\u0645\u064A \u0646\u0627\u0639\u0645.",
    description: "\u0631\u0643\u0633\u0648\u0646\u0627 \u0633\u062A\u064A\u0643 \u0627\u0644\u0645\u0637\u0648\u0631 \u064A\u0648\u0641\u0631 \u062F\u0641\u0627\u0639\u0627\u064B \u0642\u0648\u064A\u0627\u064B \u0636\u062F \u0627\u0644\u062A\u0639\u0631\u0642 \u0627\u0644\u0632\u0627\u0626\u062F \u0645\u0639 \u0639\u0646\u0627\u064A\u0629 \u0641\u0627\u0626\u0642\u0629 \u0628\u0628\u0634\u0631\u0629 \u062A\u062D\u062A \u0627\u0644\u0625\u0628\u0637\u064A\u0646 \u0648\u0644\u0645\u0633\u0629 \u062C\u0627\u0641\u0629 \u062A\u062F\u0648\u0645 \u0637\u0648\u064A\u0644\u0627\u064B.",
    price: 26e3,
    categoryId: "cat-personal-care",
    brand: "Rexona",
    image: "/assets/products/rexona-stick.webp",
    variants: ["Shower Fresh 45g", "Active Dry 45g"],
    variantOptions: [
      { id: "v-rex-stick-shower", name: "Shower Fresh 45g", image: "/assets/products/rexona-stick.webp", stock: 20, price: 26e3, sortOrder: 0 },
      { id: "v-rex-stick-active", name: "Active Dry 45g", image: "/assets/products/rexona-stick.webp", stock: 20, price: 26e3, sortOrder: 1 }
    ],
    inStock: true,
    isBestSeller: false,
    isNew: true,
    isFeatured: false,
    notes: ["\u062D\u0645\u0627\u064A\u0629 \u0633\u0631\u064A\u0631\u064A\u0629", "\u0645\u0644\u0645\u0633 \u062C\u0627\u0641", "\u0645\u0642\u0627\u0648\u0645 \u0644\u0644\u062A\u0639\u0631\u0642 \u0627\u0644\u0634\u062F\u064A\u062F"],
    createdAt: "2026-12-23"
  },
  {
    id: "prod-vrd-dove-bodywash",
    name: "\u063A\u0633\u0648\u0644 \u0627\u0644\u062C\u0633\u0645 \u062F\u0648\u0641 \u0644\u0644\u062A\u0631\u0637\u064A\u0628 \u0627\u0644\u0639\u0645\u064A\u0642",
    slug: "dove-deeply-nourishing-body-wash",
    shortDescription: "\u063A\u0633\u0648\u0644 \u0643\u0631\u064A\u0645\u064A \u063A\u0646\u064A \u0628\u0633\u064A\u0631\u0648\u0645 \u0627\u0644\u062A\u063A\u0630\u064A\u0629 \u0644\u062A\u0631\u0637\u064A\u0628 \u0627\u0644\u0628\u0634\u0631\u0629 \u0645\u0646 \u0627\u0644\u0639\u0645\u0642 \u0648\u0645\u0646\u062D\u0647\u0627 \u0646\u0639\u0648\u0645\u0629 \u0641\u0627\u0626\u0642\u0629.",
    description: "\u063A\u0633\u0648\u0644 \u0627\u0644\u062C\u0633\u0645 \u062F\u0648\u0641 \u062F\u064A\u0628\u0644\u064A \u0646\u0648\u0631\u064A\u0634\u064A\u0646\u063A \u064A\u063A\u0630\u064A \u0627\u0644\u0637\u0628\u0642\u0627\u062A \u0627\u0644\u0639\u0645\u064A\u0642 \u0644\u0644\u0628\u0634\u0631\u0629 \u0648\u064A\u062D\u0627\u0641\u0638 \u0639\u0644\u0649 \u062D\u0627\u062C\u0632\u0647\u0627 \u0627\u0644\u0637\u0628\u064A\u0639\u064A\u060C \u0644\u062A\u0633\u062A\u0645\u062A\u0639\u064A \u0628\u0628\u0634\u0631\u0629 \u0646\u0627\u0639\u0645\u0629 \u0648\u0645\u0634\u0631\u0642\u0629 \u0628\u0639\u062F \u0643\u0644 \u0627\u0633\u062A\u062D\u0645\u0627\u0645.",
    price: 46e3,
    originalPrice: 52e3,
    categoryId: "cat-skincare",
    brand: "Dove",
    image: "/assets/products/dove-bodywash.webp",
    variants: ["500 \u0645\u0644 \u0627\u0644\u062A\u0631\u0637\u064A\u0628 \u0627\u0644\u0639\u0645\u064A\u0642", "500 \u0645\u0644 \u0628\u0627\u0644\u062E\u064A\u0627\u0631 \u0648\u0627\u0644\u0634\u0627\u064A \u0627\u0644\u0623\u062E\u0636\u0631"],
    variantOptions: [
      { id: "v-dove-wash-deep", name: "500 \u0645\u0644 \u0627\u0644\u062A\u0631\u0637\u064A\u0628 \u0627\u0644\u0639\u0645\u064A\u0642", image: "/assets/products/dove-bodywash.webp", stock: 28, price: 46e3, sortOrder: 0 },
      { id: "v-dove-wash-cuc", name: "500 \u0645\u0644 \u0628\u0627\u0644\u062E\u064A\u0627\u0631 \u0648\u0627\u0644\u0634\u0627\u064A \u0627\u0644\u0623\u062E\u0636\u0631", image: "/assets/products/dove-bodywash.webp", stock: 22, price: 46e3, sortOrder: 1 }
    ],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ["\u0645\u0633\u062A\u062E\u0644\u0635 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0628\u064A\u0648\u0645", "\u062A\u0631\u0637\u064A\u0628 24 \u0633\u0627\u0639\u0629", "\u0631\u063A\u0648\u0629 \u063A\u0646\u064A\u0629"],
    createdAt: "2026-12-23"
  },
  {
    id: "prod-vrd-dove-spray",
    name: "\u0628\u062E\u0627\u062E \u062F\u0648\u0641 \u0623\u062F\u0641\u0627\u0646\u0633\u062F \u0643\u064A\u0631 \u0627\u0644\u0645\u0636\u0627\u062F \u0644\u0644\u062A\u0639\u0631\u0642",
    slug: "dove-advanced-care-original-spray",
    shortDescription: "\u0639\u0646\u0627\u064A\u0629 \u0645\u062A\u0642\u062F\u0645\u0629 \u062A\u062D\u062A \u0627\u0644\u0625\u0628\u0637\u064A\u0646 \u0645\u0639 \u062D\u0645\u0627\u064A\u0629 72 \u0633\u0627\u0639\u0629 \u0648\u062A\u0643\u0646\u0648\u0644\u0648\u062C\u064A\u0627 \u062A\u062C\u062F\u062F \u0627\u0644\u0628\u0634\u0631\u0629.",
    description: "\u0628\u062E\u0627\u062E \u062F\u0648\u0641 \u0623\u062F\u0641\u0627\u0646\u0633\u062F \u0643\u064A\u0631 \u0623\u0648\u0631\u064A\u062C\u064A\u0646\u0627\u0644 \u0643\u0644\u064A\u0646 \u064A\u0645\u0646\u062D\u0643 \u0634\u0639\u0648\u0631\u0627\u064B \u0628\u0627\u0644\u0646\u0638\u0627\u0641\u0629 \u0648\u0627\u0644\u0627\u0646\u062A\u0639\u0627\u0634 \u0627\u0644\u0641\u0648\u0631\u064A \u0645\u0639 \u062D\u0645\u0627\u064A\u0629 \u0637\u0648\u064A\u0644\u0629 \u0627\u0644\u0623\u0645\u062F \u0648\u0639\u0646\u0627\u064A\u0629 \u0644\u0637\u064A\u0641\u0629 \u0628\u0627\u0644\u0628\u0634\u0631\u0629 \u0627\u0644\u062D\u0633\u0627\u0633\u0629.",
    price: 28e3,
    categoryId: "cat-personal-care",
    brand: "Dove",
    image: "/assets/products/dove-advanced-spray.webp",
    variants: ["Original Clean", "Powder Soft"],
    variantOptions: [
      { id: "v-dove-spray-orig", name: "Original Clean", image: "/assets/products/dove-advanced-spray.webp", stock: 30, price: 28e3, sortOrder: 0 },
      { id: "v-dove-spray-powder", name: "Powder Soft", image: "/assets/products/dove-advanced-spray.webp", stock: 25, price: 28e3, sortOrder: 1 }
    ],
    inStock: true,
    isBestSeller: true,
    isNew: false,
    isFeatured: true,
    notes: ["\u062D\u0645\u0627\u064A\u0629 72 \u0633\u0627\u0639\u0629", "\u062E\u0627\u0644\u064A \u0645\u0646 \u0627\u0644\u0643\u062D\u0648\u0644", "\u0639\u0646\u0627\u064A\u0629 \u0645\u062A\u0642\u062F\u0645\u0629"],
    createdAt: "2026-12-23"
  }
];
var initialOrders = [
  {
    id: "ord-1001",
    orderNumber: "BR-1042",
    customer: {
      fullName: "\u0633\u0627\u0631\u0629 \u0639\u062B\u0645\u0627\u0646",
      phone: "0912345678",
      state: "\u0627\u0644\u062E\u0631\u0637\u0648\u0645",
      city: "\u0623\u0645\u062F\u0631\u0645\u0627\u0646 / \u0627\u0644\u0625\u0633\u0643\u0627\u0646",
      address: "\u0627\u0644\u062D\u0627\u0631\u0629 72\u060C \u0642\u0631\u0628 \u0627\u0644\u0633\u0648\u0642",
      paymentMethod: "cod",
      notes: "\u064A\u0641\u0636\u0644 \u0627\u0644\u062A\u0648\u0635\u064A\u0644 \u0645\u0633\u0627\u0621\u064B"
    },
    items: [
      {
        productId: "prod-1",
        productName: "\u0639\u0637\u0631 \u0639\u0648\u062F \u0646\u0648\u0627\u0631 \u0627\u0644\u0645\u0644\u0643\u064A",
        variant: "100 \u0645\u0644",
        price: 85e3,
        quantity: 1,
        image: IMG_OUD
      },
      {
        productId: "prod-4",
        productName: "\u0623\u062D\u0645\u0631 \u0634\u0641\u0627\u0647 \u0645\u062E\u0645\u0644\u064A \u2013 \u0648\u0631\u062F\u064A \u062F\u0627\u0643\u0646",
        variant: "01 \u0648\u0631\u062F\u064A \u062F\u0627\u0643\u0646",
        price: 26e3,
        quantity: 1,
        image: IMG_LIPSTICK
      }
    ],
    total: 111e3,
    status: "new",
    createdAt: "2026-12-21T18:40:00Z"
  },
  {
    id: "ord-1002",
    orderNumber: "BR-1041",
    customer: {
      fullName: "\u0631\u0646\u062F\u0629 \u0645\u062D\u0645\u062F",
      phone: "0923456789",
      state: "\u0627\u0644\u062E\u0631\u0637\u0648\u0645",
      city: "\u0627\u0644\u0631\u064A\u0627\u0636",
      address: "\u0634\u0627\u0631\u0639 \u0627\u0644\u0645\u0634\u062A\u0644\u060C \u0645\u0646\u0632\u0644 18",
      paymentMethod: "bankak"
    },
    items: [
      {
        productId: "prod-2",
        productName: "\u0639\u0637\u0631 \u0631\u0648\u0632 \u0641\u064A\u0644\u0641\u064A\u062A",
        variant: "50 \u0645\u0644",
        price: 72e3,
        quantity: 1,
        image: IMG_ROSE
      }
    ],
    total: 72e3,
    status: "processing",
    createdAt: "2026-12-20T14:15:00Z"
  },
  {
    id: "ord-1003",
    orderNumber: "BR-1040",
    customer: {
      fullName: "\u062A\u0633\u0646\u064A\u0645 \u0639\u0644\u064A",
      phone: "0911223344",
      state: "\u0627\u0644\u0628\u062D\u0631 \u0627\u0644\u0623\u062D\u0645\u0631",
      city: "\u0628\u0648\u0631\u062A\u0633\u0648\u062F\u0627\u0646 / \u0627\u0644\u0645\u0637\u0627\u0631",
      address: "\u0642\u0631\u0628 \u0627\u0644\u0634\u0627\u0631\u0639 \u0627\u0644\u0631\u0626\u064A\u0633\u064A",
      paymentMethod: "bankak"
    },
    items: [
      {
        productId: "prod-3",
        productName: "\u0625\u0643\u0633\u064A\u0631 \u0627\u0644\u0630\u0647\u0628 \u0644\u0644\u0648\u062C\u0647",
        variant: "30 \u0645\u0644",
        price: 48e3,
        quantity: 2,
        image: IMG_SERUM
      }
    ],
    total: 96e3,
    status: "shipped",
    createdAt: "2026-12-19T10:05:00Z"
  }
];
var initialSiteContent = {
  brandName: STORE_CONFIG.brandName,
  heroEyebrow: "\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0645\u0648\u0633\u0645 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629",
  heroTitle: "\u0623\u0646\u0627\u0642\u0629 \u0627\u0644\u0639\u0637\u0648\u0631 \u0648\u0627\u0644\u062C\u0645\u0627\u0644 \u0641\u064A \u0623\u0628\u0633\u0637 \u0635\u0648\u0631\u0647\u0627",
  heroSubtitle: "\u062A\u0634\u0643\u064A\u0644\u0629 \u0645\u0646\u062A\u0642\u0627\u0629 \u0628\u0639\u0646\u0627\u064A\u0629 \u0645\u0646 \u0627\u0644\u0639\u0637\u0648\u0631 \u0627\u0644\u0641\u0627\u062E\u0631\u0629 \u0648\u0645\u0633\u062A\u062D\u0636\u0631\u0627\u062A \u0627\u0644\u0639\u0646\u0627\u064A\u0629 \u0648\u0627\u0644\u062A\u062C\u0645\u064A\u0644\u060C \u0645\u0635\u0645\u0645\u0629 \u0644\u062A\u0631\u0627\u0641\u0642 \u062A\u0641\u0627\u0635\u064A\u0644\u0643 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0628\u0643\u0644 \u0647\u062F\u0648\u0621 \u0648\u0631\u0642\u064A.",
  heroCtaText: "\u062A\u0633\u0648\u0642 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629",
  heroImage: HERO_IMAGE,
  aboutStoryTitle: "\u0641\u0644\u0633\u0641\u0629 BOSHRakom",
  aboutStoryBody: "\u0641\u064A BOSHRakom (\u0628\u064F\u0634\u0652\u0631\u064E\u0627\u0643\u064F\u0645) \u0646\u0624\u0645\u0646 \u0628\u0623\u0646 \u0627\u0644\u0641\u062E\u0627\u0645\u0629 \u0627\u0644\u062D\u0642\u064A\u0642\u064A\u0629 \u062A\u0643\u0645\u0646 \u0641\u064A \u0627\u0644\u0628\u0633\u0627\u0637\u0629 \u0648\u0627\u0644\u0648\u0636\u0648\u062D. \u0646\u062E\u062A\u0627\u0631 \u0643\u0644 \u0639\u0637\u0631 \u0648\u0645\u0633\u062A\u062D\u0636\u0631 \u062A\u062C\u0645\u064A\u0644 \u0628\u0639\u0646\u0627\u064A\u0629 \u0641\u0627\u0626\u0642\u0629 \u0644\u0646\u0645\u0646\u062D\u0643 \u062A\u062C\u0631\u0628\u0629 \u062A\u0633\u0648\u0642 \u0633\u0648\u062F\u0627\u0646\u064A\u0629 \u0645\u0631\u064A\u062D\u0629 \u0648\u0633\u0631\u064A\u0639\u0629\u060C \u0628\u062F\u0621\u0627\u064B \u0645\u0646 \u062A\u0635\u0641\u062D \u0627\u0644\u0645\u0646\u062A\u062C \u0648\u062D\u062A\u0649 \u062A\u0623\u0643\u064A\u062F \u0637\u0644\u0628\u0643 \u0639\u0628\u0631 \u0648\u0627\u062A\u0633\u0627\u0628.",
  phone: STORE_CONFIG.whatsappOrdersNumber,
  whatsapp: STORE_CONFIG.whatsappOrdersNumber,
  email: STORE_CONFIG.email,
  address: STORE_CONFIG.address,
  workingHours: STORE_CONFIG.workingHours,
  currency: STORE_CONFIG.currency,
  shippingNote: "\u0631\u0633\u0648\u0645 \u0648\u0645\u062F\u0629 \u0627\u0644\u062A\u0648\u0635\u064A\u0644 \u062A\u064F\u062D\u062F\u062F \u062D\u0633\u0628 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0639\u0646\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F \u0639\u0628\u0631 \u0648\u0627\u062A\u0633\u0627\u0628.",
  featuredBrands: ["BOSHRakom Priv\xE9", "Maison Lumi\xE8re", "Aurelia Botanicals", "Velours Paris"]
};

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  adminCredentials: () => adminCredentials,
  adminLoginAttempts: () => adminLoginAttempts,
  adminSessions: () => adminSessions,
  categories: () => categories,
  categoriesRelations: () => categoriesRelations,
  contactMessages: () => contactMessages,
  customers: () => customers,
  customersRelations: () => customersRelations,
  orderItems: () => orderItems,
  orderItemsRelations: () => orderItemsRelations,
  orders: () => orders,
  ordersRelations: () => ordersRelations,
  productVariants: () => productVariants,
  productVariantsRelations: () => productVariantsRelations,
  products: () => products,
  productsRelations: () => productsRelations,
  siteContentTable: () => siteContentTable,
  users: () => users
});
import { relations } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  role: text("role").notNull().default("customer"),
  // 'admin' | 'customer'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var categories = pgTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  englishName: text("english_name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  image: text("image").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  shortDescription: text("short_description").notNull().default(""),
  description: text("description").notNull().default(""),
  price: doublePrecision("price").notNull(),
  originalPrice: doublePrecision("original_price"),
  categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  brand: text("brand").notNull().default(""),
  image: text("image").notNull().default(""),
  variants: jsonb("variants").$type().notNull().default(["\u0642\u064A\u0627\u0633\u064A"]),
  notes: jsonb("notes").$type(),
  inStock: boolean("in_stock").notNull().default(true),
  isBestSeller: boolean("is_best_seller").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  isFeatured: boolean("is_featured").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: text("created_at").notNull()
});
var productVariants = pgTable("product_variants", {
  id: text("id").primaryKey(),
  productId: text("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  image: text("image").notNull().default(""),
  stock: integer("stock").notNull().default(0),
  price: doublePrecision("price"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull().unique(),
  state: text("state").notNull().default(""),
  city: text("city").notNull().default(""),
  address: text("address").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var orders = pgTable("orders", {
  id: text("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  clientRequestId: text("client_request_id"),
  customerId: integer("customer_id").references(() => customers.id, { onDelete: "set null" }),
  customerFullName: text("customer_full_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerState: text("customer_state").notNull(),
  customerCity: text("customer_city").notNull(),
  customerAddress: text("customer_address").notNull(),
  customerPaymentMethod: text("customer_payment_method"),
  customerNotes: text("customer_notes"),
  total: doublePrecision("total").notNull(),
  status: text("status").notNull().default("new"),
  // 'new' | 'confirmed' | 'processing' | 'shipped' | 'completed' | 'cancelled'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey(),
  clientRequestId: text("client_request_id"),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  subject: text("subject").notNull().default(""),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  // 'new' | 'read' | 'replied'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  productId: text("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  variant: text("variant").notNull(),
  price: doublePrecision("price").notNull(),
  quantity: integer("quantity").notNull(),
  image: text("image").notNull().default("")
});
var siteContentTable = pgTable("site_content", {
  id: text("id").primaryKey(),
  data: jsonb("data").$type().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var adminCredentials = pgTable("admin_credentials", {
  id: text("id").primaryKey(),
  // singleton 'primary'
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("admin"),
  tokenVersion: integer("token_version").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var adminSessions = pgTable("admin_sessions", {
  id: text("id").primaryKey(),
  // SHA-256 hex hash of opaque session token
  credentialId: text("credential_id").notNull().references(() => adminCredentials.id, { onDelete: "cascade" }),
  tokenVersion: integer("token_version").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var adminLoginAttempts = pgTable("admin_login_attempts", {
  ipKey: text("ip_key").primaryKey(),
  // SHA-256 hash of client IP
  failedCount: integer("failed_count").notNull().default(0),
  firstFailedAt: timestamp("first_failed_at").defaultNow().notNull(),
  lockedUntil: timestamp("locked_until"),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products)
}));
var productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id]
  }),
  variantOptions: many(productVariants),
  orderItems: many(orderItems)
}));
var productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id]
  })
}));
var customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders)
}));
var ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id]
  }),
  items: many(orderItems)
}));
var orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id]
  })
}));

// src/db/index.ts
function redactSecrets(input) {
  return input.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, "postgresql://[REDACTED]").replace(/cloudinary:\/\/[^\s'"]+/gi, "cloudinary://[REDACTED]").replace(/password=[^\s&'"]+/gi, "password=[REDACTED]").slice(0, 600);
}
function describeSafeDbError(error) {
  let current = error;
  let pgCode;
  let severity;
  let table;
  let column;
  let constraint;
  let routine;
  let bestMessage = "Unknown database error";
  for (let depth = 0; depth < 5 && current; depth++) {
    if (current instanceof Error) {
      const e = current;
      if (!pgCode && typeof e.code === "string") pgCode = e.code;
      if (!severity && typeof e.severity === "string") severity = e.severity;
      if (!table && typeof e.table === "string") table = e.table;
      if (!column && typeof e.column === "string") column = e.column;
      if (!constraint && typeof e.constraint === "string") constraint = e.constraint;
      if (!routine && typeof e.routine === "string") routine = e.routine;
      if (e.message) bestMessage = e.message;
      current = e.cause;
    } else {
      break;
    }
  }
  const sanitizedMessage = redactSecrets(bestMessage);
  let category = "DB_QUERY_ERROR";
  if (sanitizedMessage.includes("DATABASE_URL")) {
    category = "DATABASE_URL_MISSING";
  } else if (pgCode === "28P01" || pgCode === "28000") {
    category = "DB_AUTH_ERROR";
  } else if (pgCode === "42P01" || pgCode === "42703" || pgCode === "42883") {
    category = "DB_SCHEMA_ERROR";
  } else if (pgCode === "SELF_SIGNED_CERT_IN_CHAIN" || pgCode === "UNABLE_TO_VERIFY_LEAF_SIGNATURE" || /ssl|certificate|tls/i.test(sanitizedMessage)) {
    category = "DB_SSL_ERROR";
  } else if (pgCode === "ECONNREFUSED" || pgCode === "ENOTFOUND" || pgCode === "ETIMEDOUT" || pgCode === "ECONNRESET" || pgCode === "57P01" || /timeout|ECONNREFUSED|ENOTFOUND|connection terminated/i.test(sanitizedMessage)) {
    category = "DB_CONNECTION_ERROR";
  }
  return {
    ...pgCode ? { code: pgCode } : {},
    ...severity ? { severity } : {},
    ...table ? { table } : {},
    ...column ? { column } : {},
    ...constraint ? { constraint } : {},
    ...routine ? { routine } : {},
    category,
    message: sanitizedMessage
  };
}
function sanitizeRawUrl(raw) {
  if (!raw) return "";
  let trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') || trimmed.startsWith("'") && trimmed.endsWith("'")) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}
function normalizeDatabaseUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.get("sslmode") === "require") {
      parsed.searchParams.set("sslmode", "verify-full");
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}
var getDatabaseUrl = () => sanitizeRawUrl(process.env["DATABASE_URL"]);
var isDatabaseConfigured = Boolean(getDatabaseUrl());
var createPool = () => {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) return null;
  if (!global._postgresPool) {
    try {
      global._postgresPool = new Pool({
        connectionString: normalizeDatabaseUrl(databaseUrl),
        max: 5,
        idleTimeoutMillis: 15e3,
        connectionTimeoutMillis: 15e3
      });
      global._postgresPool.on("error", (err) => {
        console.error("[DB] Unexpected error on idle SQL pool client:", redactSecrets(err.message));
      });
    } catch (err) {
      const info = describeSafeDbError(err);
      console.error("[DB] Could not create PostgreSQL pool:", info);
      return null;
    }
  }
  return global._postgresPool;
};
var pool = createPool();
var db = pool ? drizzle(pool, { schema: schema_exports }) : null;
var REQUIRED_TABLES = [
  "categories",
  "products",
  "product_variants",
  "site_content",
  "admin_credentials",
  "admin_sessions",
  "admin_login_attempts",
  "orders",
  "order_items",
  "customers",
  "contact_messages"
];
async function checkDatabaseHealth() {
  if (!pool) {
    return {
      configured: false,
      connected: false,
      error: {
        category: "DATABASE_URL_MISSING",
        message: "DATABASE_URL is not configured on the server."
      }
    };
  }
  const start = Date.now();
  try {
    await pool.query("SELECT 1");
    const tablesRes = await pool.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
    );
    const presentSet = new Set(tablesRes.rows.map((r) => r.table_name));
    const tables = {};
    for (const name of REQUIRED_TABLES) {
      tables[name] = presentSet.has(name);
    }
    return {
      configured: true,
      connected: true,
      latencyMs: Date.now() - start,
      tables
    };
  } catch (err) {
    const info = describeSafeDbError(err);
    console.error("[DB:healthCheck]", info);
    return {
      configured: true,
      connected: false,
      latencyMs: Date.now() - start,
      error: info
    };
  }
}

// src/db/repository.ts
import { and, asc, desc, eq, gt, inArray, lt, ne, sql } from "drizzle-orm";
var PRIMARY_ADMIN_ID = "primary";
var LOGIN_WINDOW_MS = 15 * 60 * 1e3;
var LOGIN_MAX_FAILURES = 5;
var memCategories = [...initialCategories];
var memProducts = [...initialProducts];
var memOrders = [...initialOrders];
var memSiteContent = { ...initialSiteContent };
var memMessages = [];
var memCustomers = [];
var memAdminCredential = null;
var memSessions = /* @__PURE__ */ new Map();
var memLoginAttempts = /* @__PURE__ */ new Map();
function assertDbReadyOrDevFallback() {
  if (db) return true;
  if (process.env["VERCEL"] === "1" || process.env["NODE_ENV"] === "production") {
    throw new Error("DATABASE_URL is not configured on the server.");
  }
  return false;
}
function wrapDbError(context, error) {
  const info = describeSafeDbError(error);
  console.error(`[DB:${context}]`, info);
  const wrapped = new Error(
    `Database query failed (${info.category}${info.code ? `:${info.code}` : ""}).`,
    { cause: error }
  );
  wrapped.safeDbInfo = info;
  throw wrapped;
}
function mapCategoryRow(row) {
  return {
    id: row.id,
    name: row.name,
    englishName: row.englishName,
    slug: row.slug,
    description: row.description,
    image: row.image
  };
}
function mapVariantRow(row) {
  return {
    id: row.id,
    name: row.name,
    image: row.image,
    stock: row.stock,
    ...row.price !== null && row.price !== void 0 ? { price: Number(row.price) } : {},
    sortOrder: row.sortOrder
  };
}
function mapProductRow(row, variantRows) {
  const mappedVariants = variantRows ? [...variantRows].sort((a, b) => a.sortOrder - b.sortOrder).map(mapVariantRow) : [];
  const hasRich = mappedVariants.length > 0;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription,
    description: row.description,
    price: Number(row.price),
    originalPrice: row.originalPrice !== null ? Number(row.originalPrice) : void 0,
    categoryId: row.categoryId || "",
    brand: row.brand,
    image: row.image,
    variants: hasRich ? mappedVariants.map((v) => v.name) : Array.isArray(row.variants) && row.variants.length > 0 ? row.variants : ["\u0642\u064A\u0627\u0633\u064A"],
    ...hasRich ? { variantOptions: mappedVariants } : {},
    notes: Array.isArray(row.notes) ? row.notes : void 0,
    inStock: hasRich ? mappedVariants.some((v) => v.stock > 0) : row.inStock,
    isBestSeller: row.isBestSeller,
    isNew: row.isNew,
    isFeatured: row.isFeatured,
    isDemo: Boolean(row.isDemo),
    createdAt: row.createdAt
  };
}
async function ensureVaselineRexonaDoveSeed() {
  if (!assertDbReadyOrDevFallback() || !db) return;
  try {
    await db.insert(categories).values({
      id: "cat-personal-care",
      name: "\u0627\u0644\u0639\u0646\u0627\u064A\u0629 \u0627\u0644\u0634\u062E\u0635\u064A\u0629",
      englishName: "Personal Care",
      slug: "personal-care",
      description: "\u0645\u0632\u064A\u0644\u0627\u062A \u062A\u0639\u0631\u0642 \u0648\u0645\u0633\u062A\u062D\u0636\u0631\u0627\u062A \u062D\u0645\u0627\u064A\u0629 \u064A\u0648\u0645\u064A\u0629 \u0645\u0646\u0639\u0634\u0629 \u0648\u0639\u0627\u0644\u064A\u0629 \u0627\u0644\u062C\u0648\u062F\u0629.",
      image: "/assets/products/rexona-spray.webp",
      sortOrder: 2
    }).onConflictDoNothing();
    const vrdProducts = initialProducts.filter((p) => p.id.startsWith("prod-vrd-"));
    for (const p of vrdProducts) {
      const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, p.id)).limit(1);
      if (existing.length > 0) continue;
      const catCheck = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, p.categoryId)).limit(1);
      const fallbackCat = catCheck[0]?.id ?? null;
      await db.transaction(async (tx) => {
        await tx.insert(products).values({
          id: p.id,
          name: p.name,
          slug: p.slug,
          shortDescription: p.shortDescription,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice ?? null,
          categoryId: fallbackCat,
          brand: p.brand,
          image: p.image,
          variants: p.variants,
          notes: p.notes ?? null,
          inStock: p.inStock,
          isBestSeller: p.isBestSeller,
          isNew: p.isNew,
          isFeatured: p.isFeatured,
          isDemo: false,
          createdAt: p.createdAt
        }).onConflictDoNothing();
        const vOpts = p.variantOptions ?? [];
        for (let i = 0; i < vOpts.length; i++) {
          const v = vOpts[i];
          await tx.insert(productVariants).values({
            id: v.id,
            productId: p.id,
            name: v.name,
            image: v.image,
            stock: v.stock,
            price: v.price ?? null,
            sortOrder: v.sortOrder ?? i
          }).onConflictDoNothing();
        }
      });
    }
  } catch (error) {
    console.error("[DB:ensureVaselineRexonaDoveSeed]", error);
  }
}
async function ensureVariantSchemaAndDemoSeed() {
  if (!assertDbReadyOrDevFallback() || !db) return;
  try {
    await ensureVaselineRexonaDoveSeed();
    await db.execute(
      sql`ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "is_demo" boolean NOT NULL DEFAULT false`
    );
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "product_variants" (
        "id" text PRIMARY KEY NOT NULL,
        "product_id" text NOT NULL REFERENCES "products"("id") ON DELETE cascade,
        "name" text NOT NULL,
        "image" text NOT NULL DEFAULT '',
        "stock" integer NOT NULL DEFAULT 0,
        "price" double precision,
        "sort_order" integer NOT NULL DEFAULT 0,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);
    await db.execute(
      sql`CREATE INDEX IF NOT EXISTS "product_variants_product_id_idx" ON "product_variants" ("product_id")`
    );
    await db.execute(
      sql`ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "client_request_id" text`
    );
    await db.execute(
      sql`CREATE UNIQUE INDEX IF NOT EXISTS "orders_client_request_id_idx" ON "orders" ("client_request_id") WHERE "client_request_id" IS NOT NULL`
    );
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "contact_messages" (
        "id" text PRIMARY KEY NOT NULL,
        "client_request_id" text,
        "customer_name" text NOT NULL,
        "phone" text NOT NULL,
        "subject" text NOT NULL DEFAULT '',
        "message" text NOT NULL,
        "status" text NOT NULL DEFAULT 'new',
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);
    await db.execute(
      sql`CREATE UNIQUE INDEX IF NOT EXISTS "contact_messages_client_request_id_idx" ON "contact_messages" ("client_request_id") WHERE "client_request_id" IS NOT NULL`
    );
    await db.execute(sql`CREATE SEQUENCE IF NOT EXISTS "order_number_seq" START WITH 1043`);
    await db.execute(sql`
      SELECT setval(
        'order_number_seq',
        GREATEST(
          1042,
          COALESCE(
            (SELECT MAX(CAST(SUBSTRING(order_number FROM '^BR-([0-9]+)$') AS integer)) FROM orders WHERE order_number ~ '^BR-[0-9]+$'),
            1042
          )
        ),
        true
      )
    `);
    const flagRows = await db.select({ id: siteContentTable.id }).from(siteContentTable).where(eq(siteContentTable.id, DEMO_DOVE_SEED_FLAG_ID)).limit(1);
    if (flagRows.length > 0) return;
    const existingDemo = await db.select({ id: products.id }).from(products).where(eq(products.id, demoDoveProduct.id)).limit(1);
    if (existingDemo.length === 0) {
      const catCheck = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, demoDoveProduct.categoryId)).limit(1);
      const fallbackCat = catCheck[0]?.id ?? null;
      await db.transaction(async (tx) => {
        await tx.insert(products).values({
          id: demoDoveProduct.id,
          name: demoDoveProduct.name,
          slug: demoDoveProduct.slug,
          shortDescription: demoDoveProduct.shortDescription,
          description: demoDoveProduct.description,
          price: demoDoveProduct.price,
          originalPrice: null,
          categoryId: fallbackCat,
          brand: demoDoveProduct.brand,
          image: demoDoveProduct.image,
          variants: demoDoveProduct.variants,
          notes: demoDoveProduct.notes ?? null,
          inStock: true,
          isBestSeller: demoDoveProduct.isBestSeller,
          isNew: demoDoveProduct.isNew,
          isFeatured: demoDoveProduct.isFeatured,
          isDemo: true,
          createdAt: demoDoveProduct.createdAt
        }).onConflictDoNothing();
        const variants = demoDoveProduct.variantOptions ?? [];
        for (let i = 0; i < variants.length; i++) {
          const v = variants[i];
          await tx.insert(productVariants).values({
            id: v.id,
            productId: demoDoveProduct.id,
            name: v.name,
            image: v.image,
            stock: v.stock,
            price: v.price ?? null,
            sortOrder: v.sortOrder ?? i
          }).onConflictDoNothing();
        }
      });
    }
    await db.insert(siteContentTable).values({
      id: DEMO_DOVE_SEED_FLAG_ID,
      data: { marker: "seeded" },
      updatedAt: /* @__PURE__ */ new Date()
    }).onConflictDoNothing();
  } catch (error) {
    wrapDbError("ensureVariantSchemaAndDemoSeed", error);
  }
}
async function ensureWhatsappNumberUpdate() {
  if (!assertDbReadyOrDevFallback() || !db) return;
  const OLD_NUMBER = "213782296065";
  const NEW_NUMBER = "249964892079";
  try {
    const rows = await db.select().from(siteContentTable).where(eq(siteContentTable.id, "default")).limit(1);
    const current = rows[0]?.data;
    if (!current) return;
    const oldWhatsappDigits = (current.whatsapp || "").replace(/[^\d]/g, "");
    const oldPhoneDigits = (current.phone || "").replace(/[^\d]/g, "");
    const needsWhatsappUpdate = oldWhatsappDigits === OLD_NUMBER;
    const needsPhoneUpdate = oldPhoneDigits === OLD_NUMBER;
    if (!needsWhatsappUpdate && !needsPhoneUpdate) return;
    const updated = {
      ...current,
      ...needsWhatsappUpdate ? { whatsapp: NEW_NUMBER } : {},
      ...needsPhoneUpdate ? { phone: NEW_NUMBER } : {}
    };
    await db.update(siteContentTable).set({ data: updated, updatedAt: /* @__PURE__ */ new Date() }).where(eq(siteContentTable.id, "default"));
  } catch (error) {
    wrapDbError("ensureWhatsappNumberUpdate", error);
  }
}
async function clearAllLoginAttemptsOnce(flagId) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memLoginAttempts.clear();
    return;
  }
  try {
    const existing = await db.select({ id: siteContentTable.id }).from(siteContentTable).where(eq(siteContentTable.id, flagId)).limit(1);
    if (existing.length > 0) return;
    await db.delete(adminLoginAttempts);
    await db.insert(siteContentTable).values({
      id: flagId,
      data: { marker: "reset" },
      updatedAt: /* @__PURE__ */ new Date()
    }).onConflictDoNothing();
  } catch (error) {
    console.error("[DB:clearAllLoginAttemptsOnce]", error);
  }
}
async function listCategories() {
  if (!assertDbReadyOrDevFallback() || !db) return [...memCategories];
  try {
    const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.createdAt));
    return rows.map(mapCategoryRow);
  } catch (error) {
    wrapDbError("listCategories", error);
  }
}
async function createCategory(cat) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memCategories.push(cat);
    return cat;
  }
  try {
    const [row] = await db.insert(categories).values({
      id: cat.id,
      name: cat.name,
      englishName: cat.englishName,
      slug: cat.slug,
      description: cat.description,
      image: cat.image
    }).returning();
    return mapCategoryRow(row);
  } catch (error) {
    wrapDbError("createCategory", error);
  }
}
async function updateCategoryById(id, updates) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memCategories.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    memCategories[idx] = { ...memCategories[idx], ...updates };
    return memCategories[idx];
  }
  try {
    const [row] = await db.update(categories).set({
      ...updates.name !== void 0 ? { name: updates.name } : {},
      ...updates.englishName !== void 0 ? { englishName: updates.englishName } : {},
      ...updates.slug !== void 0 ? { slug: updates.slug } : {},
      ...updates.description !== void 0 ? { description: updates.description } : {},
      ...updates.image !== void 0 ? { image: updates.image } : {}
    }).where(eq(categories.id, id)).returning();
    return row ? mapCategoryRow(row) : null;
  } catch (error) {
    wrapDbError("updateCategoryById", error);
  }
}
async function deleteCategoryById(id) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memCategories.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    memCategories.splice(idx, 1);
    return true;
  }
  try {
    const deleted = await db.delete(categories).where(eq(categories.id, id)).returning({ id: categories.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError("deleteCategoryById", error);
  }
}
async function listProducts() {
  if (!assertDbReadyOrDevFallback() || !db) return [...memProducts];
  try {
    const rows = await db.select().from(products).orderBy(desc(products.createdAt));
    if (rows.length === 0) return [];
    const prodIds = rows.map((r) => r.id);
    const variantRows = await db.select().from(productVariants).where(inArray(productVariants.productId, prodIds)).orderBy(asc(productVariants.sortOrder));
    const variantsByProduct = /* @__PURE__ */ new Map();
    for (const v of variantRows) {
      const list = variantsByProduct.get(v.productId) ?? [];
      list.push(v);
      variantsByProduct.set(v.productId, list);
    }
    return rows.map((row) => mapProductRow(row, variantsByProduct.get(row.id)));
  } catch (error) {
    wrapDbError("listProducts", error);
  }
}
async function createProduct(prod) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memProducts.unshift(prod);
    return prod;
  }
  try {
    const richVariants = Array.isArray(prod.variantOptions) ? prod.variantOptions : [];
    const hasRich = richVariants.length > 0;
    const computedInStock = hasRich ? richVariants.some((v) => v.stock > 0) : prod.inStock;
    const computedVariantNames = hasRich ? richVariants.map((v) => v.name) : prod.variants.length > 0 ? prod.variants : ["\u0642\u064A\u0627\u0633\u064A"];
    return await db.transaction(async (tx) => {
      const [row] = await tx.insert(products).values({
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        shortDescription: prod.shortDescription,
        description: prod.description,
        price: prod.price,
        originalPrice: prod.originalPrice ?? null,
        categoryId: prod.categoryId || null,
        brand: prod.brand,
        image: prod.image,
        variants: computedVariantNames,
        notes: prod.notes ?? null,
        inStock: computedInStock,
        isBestSeller: prod.isBestSeller,
        isNew: prod.isNew,
        isFeatured: prod.isFeatured,
        isDemo: Boolean(prod.isDemo),
        createdAt: prod.createdAt
      }).returning();
      const insertedVariants = [];
      for (let i = 0; i < richVariants.length; i++) {
        const v = richVariants[i];
        const [vr] = await tx.insert(productVariants).values({
          id: v.id || `var-${prod.id}-${i}-${Date.now().toString(36)}`,
          productId: prod.id,
          name: v.name.trim(),
          image: (v.image || prod.image || "").trim(),
          stock: Math.max(0, Math.floor(v.stock)),
          price: typeof v.price === "number" && v.price > 0 ? v.price : null,
          sortOrder: v.sortOrder ?? i
        }).returning();
        insertedVariants.push(vr);
      }
      return mapProductRow(row, insertedVariants);
    });
  } catch (error) {
    wrapDbError("createProduct", error);
  }
}
async function updateProductById(id, updates) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memProducts.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    memProducts[idx] = { ...memProducts[idx], ...updates };
    return memProducts[idx];
  }
  try {
    return await db.transaction(async (tx) => {
      const hasVariantUpdate = updates.variantOptions !== void 0;
      const incomingVariants = hasVariantUpdate ? updates.variantOptions ?? [] : [];
      const hasRich = incomingVariants.length > 0;
      const [row] = await tx.update(products).set({
        ...updates.name !== void 0 ? { name: updates.name } : {},
        ...updates.slug !== void 0 ? { slug: updates.slug } : {},
        ...updates.shortDescription !== void 0 ? { shortDescription: updates.shortDescription } : {},
        ...updates.description !== void 0 ? { description: updates.description } : {},
        ...updates.price !== void 0 ? { price: updates.price } : {},
        ...updates.originalPrice !== void 0 ? { originalPrice: updates.originalPrice ?? null } : {},
        ...updates.categoryId !== void 0 ? { categoryId: updates.categoryId || null } : {},
        ...updates.brand !== void 0 ? { brand: updates.brand } : {},
        ...updates.image !== void 0 ? { image: updates.image } : {},
        ...hasVariantUpdate ? {
          variants: hasRich ? incomingVariants.map((v) => v.name.trim()) : updates.variants && updates.variants.length > 0 ? updates.variants : ["\u0642\u064A\u0627\u0633\u064A"],
          ...hasRich ? { inStock: incomingVariants.some((v) => v.stock > 0) } : {}
        } : updates.variants !== void 0 ? { variants: updates.variants } : {},
        ...updates.notes !== void 0 ? { notes: updates.notes ?? null } : {},
        ...!hasRich && updates.inStock !== void 0 ? { inStock: updates.inStock } : {},
        ...updates.isBestSeller !== void 0 ? { isBestSeller: updates.isBestSeller } : {},
        ...updates.isNew !== void 0 ? { isNew: updates.isNew } : {},
        ...updates.isFeatured !== void 0 ? { isFeatured: updates.isFeatured } : {},
        ...updates.isDemo !== void 0 ? { isDemo: updates.isDemo } : {}
      }).where(eq(products.id, id)).returning();
      if (!row) return null;
      let finalVariantRows;
      if (hasVariantUpdate) {
        await tx.delete(productVariants).where(eq(productVariants.productId, id));
        finalVariantRows = [];
        for (let i = 0; i < incomingVariants.length; i++) {
          const v = incomingVariants[i];
          const [vr] = await tx.insert(productVariants).values({
            id: v.id || `var-${id}-${i}-${Date.now().toString(36)}`,
            productId: id,
            name: v.name.trim(),
            image: (v.image || row.image || "").trim(),
            stock: Math.max(0, Math.floor(v.stock)),
            price: typeof v.price === "number" && v.price > 0 ? v.price : null,
            sortOrder: i
          }).returning();
          finalVariantRows.push(vr);
        }
      } else {
        finalVariantRows = await tx.select().from(productVariants).where(eq(productVariants.productId, id)).orderBy(asc(productVariants.sortOrder));
      }
      return mapProductRow(row, finalVariantRows);
    });
  } catch (error) {
    wrapDbError("updateProductById", error);
  }
}
async function getProductWithVariantsById(id) {
  if (!assertDbReadyOrDevFallback() || !db) return memProducts.find((p) => p.id === id) ?? null;
  try {
    const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    if (!row) return null;
    const variantRows = await db.select().from(productVariants).where(eq(productVariants.productId, id)).orderBy(asc(productVariants.sortOrder));
    return mapProductRow(row, variantRows);
  } catch (error) {
    wrapDbError("getProductWithVariantsById", error);
  }
}
async function collectAllReferencedImageUrls(excludeProductId) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const urls = /* @__PURE__ */ new Set();
    for (const p of memProducts) {
      if (excludeProductId && p.id === excludeProductId) continue;
      if (p.image?.trim()) urls.add(p.image.trim());
      if (Array.isArray(p.variantOptions)) {
        for (const v of p.variantOptions) {
          if (v.image?.trim()) urls.add(v.image.trim());
        }
      }
    }
    for (const c of memCategories) {
      if (c.image?.trim()) urls.add(c.image.trim());
    }
    if (memSiteContent.heroImage?.trim()) urls.add(memSiteContent.heroImage.trim());
    return urls;
  }
  try {
    const urls = /* @__PURE__ */ new Set();
    const prodRows = excludeProductId ? await db.select({ image: products.image }).from(products).where(ne(products.id, excludeProductId)) : await db.select({ image: products.image }).from(products);
    for (const r of prodRows) {
      if (r.image && r.image.trim()) urls.add(r.image.trim());
    }
    const variantRows = excludeProductId ? await db.select({ image: productVariants.image }).from(productVariants).where(ne(productVariants.productId, excludeProductId)) : await db.select({ image: productVariants.image }).from(productVariants);
    for (const v of variantRows) {
      if (v.image && v.image.trim()) urls.add(v.image.trim());
    }
    const catRows = await db.select({ image: categories.image }).from(categories);
    for (const c of catRows) {
      if (c.image && c.image.trim()) urls.add(c.image.trim());
    }
    const content = await getSiteContent();
    if (content?.heroImage && content.heroImage.trim()) {
      urls.add(content.heroImage.trim());
    }
    return urls;
  } catch (error) {
    wrapDbError("collectAllReferencedImageUrls", error);
  }
}
async function deleteProductById(id) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memProducts.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    memProducts.splice(idx, 1);
    return true;
  }
  try {
    const deleted = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError("deleteProductById", error);
  }
}
async function getSiteContent() {
  if (!assertDbReadyOrDevFallback() || !db) return { ...memSiteContent };
  try {
    const rows = await db.select().from(siteContentTable).where(eq(siteContentTable.id, "default")).limit(1);
    return rows[0]?.data ?? null;
  } catch (error) {
    wrapDbError("getSiteContent", error);
  }
}
async function saveSiteContent(data) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memSiteContent = { ...data };
    return memSiteContent;
  }
  try {
    const [row] = await db.insert(siteContentTable).values({ id: "default", data, updatedAt: /* @__PURE__ */ new Date() }).onConflictDoUpdate({
      target: siteContentTable.id,
      set: { data, updatedAt: /* @__PURE__ */ new Date() }
    }).returning();
    return row.data;
  } catch (error) {
    wrapDbError("saveSiteContent", error);
  }
}
async function listOrders() {
  if (!assertDbReadyOrDevFallback() || !db) return [...memOrders];
  try {
    const orderRows = await db.select().from(orders).orderBy(desc(orders.createdAt));
    if (orderRows.length === 0) return [];
    const orderIds = orderRows.map((o) => o.id);
    const itemRows = await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds));
    const itemsByOrder = /* @__PURE__ */ new Map();
    for (const row of itemRows) {
      const list = itemsByOrder.get(row.orderId) ?? [];
      list.push({
        productId: row.productId || "",
        productName: row.productName,
        variant: row.variant,
        price: Number(row.price),
        quantity: row.quantity,
        image: row.image
      });
      itemsByOrder.set(row.orderId, list);
    }
    return orderRows.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customer: {
        fullName: o.customerFullName,
        phone: o.customerPhone,
        state: o.customerState,
        city: o.customerCity,
        address: o.customerAddress,
        paymentMethod: o.customerPaymentMethod ?? void 0,
        notes: o.customerNotes ?? void 0
      },
      items: itemsByOrder.get(o.id) ?? [],
      total: Number(o.total),
      status: o.status,
      createdAt: o.createdAt.toISOString()
    }));
  } catch (error) {
    wrapDbError("listOrders", error);
  }
}
async function listCustomers() {
  if (!assertDbReadyOrDevFallback() || !db) return [...memCustomers];
  try {
    return await db.select().from(customers).orderBy(desc(customers.updatedAt));
  } catch (error) {
    wrapDbError("listCustomers", error);
  }
}
async function createOrderFromCheckout(customer, requestedItems, clientRequestId) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const resolvedItems = [];
    for (const item of requestedItems) {
      const prod = memProducts.find((p) => p.id === item.productId);
      if (!prod) continue;
      const qty = Math.max(1, Math.min(99, Math.floor(item.quantity)));
      resolvedItems.push({
        productId: prod.id,
        productName: prod.name,
        variant: item.variant.trim() || prod.variants[0] || "\u0642\u064A\u0627\u0633\u064A",
        price: Number(prod.price),
        quantity: qty,
        image: prod.image
      });
    }
    if (resolvedItems.length === 0) throw new Error("NO_VALID_ITEMS");
    const total = resolvedItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const newOrder = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
      orderNumber: `BR-${Math.floor(1e3 + Math.random() * 9e3)}`,
      customer,
      items: resolvedItems,
      total,
      status: "new",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    memOrders.unshift(newOrder);
    memCustomers.unshift({
      id: memCustomers.length + 1,
      fullName: customer.fullName,
      phone: customer.phone,
      state: customer.state,
      city: customer.city,
      address: customer.address,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    });
    return { order: newOrder, deduplicated: false };
  }
  try {
    const cleanRequestId = clientRequestId?.trim() || null;
    return await db.transaction(async (tx) => {
      if (cleanRequestId) {
        const existingOrders = await tx.select().from(orders).where(eq(orders.clientRequestId, cleanRequestId)).limit(1);
        const existing = existingOrders[0];
        if (existing) {
          const existingItems = await tx.select().from(orderItems).where(eq(orderItems.orderId, existing.id));
          return {
            deduplicated: true,
            order: {
              id: existing.id,
              orderNumber: existing.orderNumber,
              customer: {
                fullName: existing.customerFullName,
                phone: existing.customerPhone,
                state: existing.customerState,
                city: existing.customerCity,
                address: existing.customerAddress,
                paymentMethod: existing.customerPaymentMethod ?? void 0,
                notes: existing.customerNotes ?? void 0
              },
              items: existingItems.map((it) => ({
                productId: it.productId || "",
                productName: it.productName,
                variant: it.variant,
                price: Number(it.price),
                quantity: it.quantity,
                image: it.image
              })),
              total: Number(existing.total),
              status: existing.status,
              createdAt: existing.createdAt.toISOString()
            }
          };
        }
      }
      const productIds = Array.from(new Set(requestedItems.map((i) => i.productId)));
      const dbProducts = await tx.select().from(products).where(inArray(products.id, productIds));
      const variantRows = productIds.length ? await tx.select().from(productVariants).where(inArray(productVariants.productId, productIds)).orderBy(asc(productVariants.sortOrder)) : [];
      const variantsByProduct = /* @__PURE__ */ new Map();
      for (const vr of variantRows) {
        const list = variantsByProduct.get(vr.productId) ?? [];
        list.push(vr);
        variantsByProduct.set(vr.productId, list);
      }
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      const resolvedItems = [];
      const affectedProductIds = /* @__PURE__ */ new Set();
      for (const item of requestedItems) {
        const prod = productMap.get(item.productId);
        if (!prod) continue;
        const qty = Math.max(1, Math.min(99, Math.floor(item.quantity)));
        const prodVariants = variantsByProduct.get(prod.id) ?? [];
        if (prodVariants.length > 0) {
          const requestedVariantName = item.variant.trim();
          const matchedVariant = prodVariants.find((v) => v.name === requestedVariantName) ?? (requestedVariantName === "" ? prodVariants[0] : void 0);
          if (!matchedVariant) {
            const err = new Error("INVALID_VARIANT");
            err.variantName = requestedVariantName || prod.name;
            throw err;
          }
          const decremented = await tx.update(productVariants).set({ stock: sql`${productVariants.stock} - ${qty}` }).where(
            and(
              eq(productVariants.id, matchedVariant.id),
              sql`${productVariants.stock} >= ${qty}`
            )
          ).returning({ id: productVariants.id });
          if (decremented.length === 0) {
            const err = new Error("INSUFFICIENT_STOCK");
            err.variantName = `${prod.name} (${matchedVariant.name})`;
            throw err;
          }
          affectedProductIds.add(prod.id);
          const effectivePrice = matchedVariant.price !== null && matchedVariant.price !== void 0 && Number(matchedVariant.price) > 0 ? Number(matchedVariant.price) : Number(prod.price);
          resolvedItems.push({
            productId: prod.id,
            productName: prod.name,
            variant: matchedVariant.name,
            price: effectivePrice,
            quantity: qty,
            image: matchedVariant.image || prod.image
          });
        } else {
          if (!prod.inStock) {
            const err = new Error("INSUFFICIENT_STOCK");
            err.variantName = prod.name;
            throw err;
          }
          resolvedItems.push({
            productId: prod.id,
            productName: prod.name,
            variant: item.variant.trim() || prod.variants?.[0] || "\u0642\u064A\u0627\u0633\u064A",
            price: Number(prod.price),
            quantity: qty,
            image: prod.image
          });
        }
      }
      if (resolvedItems.length === 0) {
        throw new Error("NO_VALID_ITEMS");
      }
      for (const prodId of affectedProductIds) {
        const remaining = await tx.select({ stock: productVariants.stock }).from(productVariants).where(eq(productVariants.productId, prodId));
        const anyInStock = remaining.some((r) => r.stock > 0);
        await tx.update(products).set({ inStock: anyInStock }).where(eq(products.id, prodId));
      }
      const total = resolvedItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
      const cleanPhone = customer.phone.trim();
      const [savedCustomer] = await tx.insert(customers).values({
        fullName: customer.fullName.trim(),
        phone: cleanPhone,
        state: customer.state.trim(),
        city: customer.city.trim(),
        address: customer.address.trim(),
        updatedAt: /* @__PURE__ */ new Date()
      }).onConflictDoUpdate({
        target: customers.phone,
        set: {
          fullName: customer.fullName.trim(),
          state: customer.state.trim(),
          city: customer.city.trim(),
          address: customer.address.trim(),
          updatedAt: /* @__PURE__ */ new Date()
        }
      }).returning();
      const seqRes = await tx.execute(sql`SELECT nextval('order_number_seq') AS num`);
      const seqRow = seqRes.rows?.[0] ?? {};
      const nextSeqNum = Number(seqRow.num) || Math.floor(Date.now() / 1e3);
      const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1e3)}`;
      const orderNumber = `BR-${nextSeqNum}`;
      const [createdOrder] = await tx.insert(orders).values({
        id: orderId,
        orderNumber,
        clientRequestId: cleanRequestId,
        customerId: savedCustomer.id,
        customerFullName: customer.fullName.trim(),
        customerPhone: cleanPhone,
        customerState: customer.state.trim(),
        customerCity: customer.city.trim(),
        customerAddress: customer.address.trim(),
        customerPaymentMethod: customer.paymentMethod ?? null,
        customerNotes: customer.notes?.trim() || null,
        total,
        status: "new"
      }).returning();
      await tx.insert(orderItems).values(
        resolvedItems.map((it) => ({
          orderId: createdOrder.id,
          productId: it.productId || null,
          productName: it.productName,
          variant: it.variant,
          price: it.price,
          quantity: it.quantity,
          image: it.image
        }))
      );
      return {
        deduplicated: false,
        order: {
          id: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
          customer: {
            fullName: createdOrder.customerFullName,
            phone: createdOrder.customerPhone,
            state: createdOrder.customerState,
            city: createdOrder.customerCity,
            address: createdOrder.customerAddress,
            paymentMethod: createdOrder.customerPaymentMethod ?? void 0,
            notes: createdOrder.customerNotes ?? void 0
          },
          items: resolvedItems,
          total: Number(createdOrder.total),
          status: createdOrder.status,
          createdAt: createdOrder.createdAt.toISOString()
        }
      };
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_VALID_ITEMS" || error.message === "INSUFFICIENT_STOCK" || error.message === "INVALID_VARIANT")) {
      throw error;
    }
    wrapDbError("createOrderFromCheckout", error);
  }
}
async function updateOrderStatusById(id, status) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const ord = memOrders.find((o) => o.id === id);
    if (!ord) return false;
    ord.status = status;
    return true;
  }
  try {
    const updated = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning({ id: orders.id });
    return updated.length > 0;
  } catch (error) {
    wrapDbError("updateOrderStatusById", error);
  }
}
async function createContactMessage(input, clientRequestId) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const msg = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: "new",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    memMessages.unshift(msg);
    return { message: msg, deduplicated: false };
  }
  try {
    const cleanRequestId = clientRequestId?.trim() || null;
    if (cleanRequestId) {
      const existing = await db.select().from(contactMessages).where(eq(contactMessages.clientRequestId, cleanRequestId)).limit(1);
      if (existing[0]) {
        const row = existing[0];
        return {
          deduplicated: true,
          message: {
            id: row.id,
            customerName: row.customerName,
            phone: row.phone,
            subject: row.subject,
            message: row.message,
            status: row.status,
            createdAt: row.createdAt.toISOString()
          }
        };
      }
    }
    const msgId = `msg-${Date.now()}-${Math.floor(Math.random() * 1e3)}`;
    const [inserted] = await db.insert(contactMessages).values({
      id: msgId,
      clientRequestId: cleanRequestId,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: "new"
    }).returning();
    return {
      deduplicated: false,
      message: {
        id: inserted.id,
        customerName: inserted.customerName,
        phone: inserted.phone,
        subject: inserted.subject,
        message: inserted.message,
        status: inserted.status,
        createdAt: inserted.createdAt.toISOString()
      }
    };
  } catch (error) {
    wrapDbError("createContactMessage", error);
  }
}
async function listContactMessages() {
  if (!assertDbReadyOrDevFallback() || !db) return [...memMessages];
  try {
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
    return rows.map((row) => ({
      id: row.id,
      customerName: row.customerName,
      phone: row.phone,
      subject: row.subject,
      message: row.message,
      status: row.status,
      createdAt: row.createdAt.toISOString()
    }));
  } catch (error) {
    wrapDbError("listContactMessages", error);
  }
}
async function updateContactMessageStatusById(id, status) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const m = memMessages.find((msg) => msg.id === id);
    if (!m) return false;
    m.status = status;
    return true;
  }
  try {
    const updated = await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id)).returning({ id: contactMessages.id });
    return updated.length > 0;
  } catch (error) {
    wrapDbError("updateContactMessageStatusById", error);
  }
}
async function seedDatabase(seedCategories, seedProducts, seedOrders, seedSiteContent, forceReset = false) {
  if (!assertDbReadyOrDevFallback() || !db) return;
  try {
    if (forceReset) {
      await db.delete(orderItems);
      await db.delete(orders);
      await db.delete(products);
      await db.delete(categories);
      await db.delete(customers);
      await db.delete(siteContentTable);
    }
    const existingCats = await db.select({ id: categories.id }).from(categories).limit(1);
    if (existingCats.length === 0 || forceReset) {
      for (let i = 0; i < seedCategories.length; i++) {
        const c = seedCategories[i];
        await db.insert(categories).values({
          id: c.id,
          name: c.name,
          englishName: c.englishName,
          slug: c.slug,
          description: c.description,
          image: c.image,
          sortOrder: i
        }).onConflictDoNothing();
      }
    }
    const existingProds = await db.select({ id: products.id }).from(products).limit(1);
    if (existingProds.length === 0 || forceReset) {
      for (const p of seedProducts) {
        await db.insert(products).values({
          id: p.id,
          name: p.name,
          slug: p.slug,
          shortDescription: p.shortDescription,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice ?? null,
          categoryId: p.categoryId || null,
          brand: p.brand,
          image: p.image,
          variants: p.variants,
          notes: p.notes ?? null,
          inStock: p.inStock,
          isBestSeller: p.isBestSeller,
          isNew: p.isNew,
          isFeatured: p.isFeatured,
          createdAt: p.createdAt
        }).onConflictDoNothing();
      }
    }
    const existingOrders = await db.select({ id: orders.id }).from(orders).limit(1);
    if (existingOrders.length === 0 || forceReset) {
      for (const o of seedOrders) {
        const [cust] = await db.insert(customers).values({
          fullName: o.customer.fullName,
          phone: o.customer.phone,
          state: o.customer.state,
          city: o.customer.city,
          address: o.customer.address
        }).onConflictDoUpdate({
          target: customers.phone,
          set: { fullName: o.customer.fullName, updatedAt: /* @__PURE__ */ new Date() }
        }).returning();
        await db.insert(orders).values({
          id: o.id,
          orderNumber: o.orderNumber,
          customerId: cust.id,
          customerFullName: o.customer.fullName,
          customerPhone: o.customer.phone,
          customerState: o.customer.state,
          customerCity: o.customer.city,
          customerAddress: o.customer.address,
          customerPaymentMethod: o.customer.paymentMethod ?? null,
          customerNotes: o.customer.notes ?? null,
          total: o.total,
          status: o.status,
          createdAt: new Date(o.createdAt)
        }).onConflictDoNothing();
        const existingItems = await db.select({ id: orderItems.id }).from(orderItems).where(eq(orderItems.orderId, o.id)).limit(1);
        if (existingItems.length === 0) {
          await db.insert(orderItems).values(
            o.items.map((it) => ({
              orderId: o.id,
              productId: it.productId || null,
              productName: it.productName,
              variant: it.variant,
              price: it.price,
              quantity: it.quantity,
              image: it.image
            }))
          );
        }
      }
    }
    const existingContent = await db.select({ id: siteContentTable.id }).from(siteContentTable).where(eq(siteContentTable.id, "default")).limit(1);
    if (existingContent.length === 0 || forceReset) {
      await db.insert(siteContentTable).values({ id: "default", data: seedSiteContent, updatedAt: /* @__PURE__ */ new Date() }).onConflictDoUpdate({
        target: siteContentTable.id,
        set: { data: seedSiteContent, updatedAt: /* @__PURE__ */ new Date() }
      });
    }
  } catch (error) {
    wrapDbError("seedDatabase", error);
  }
}
async function getPrimaryAdminCredential() {
  if (!assertDbReadyOrDevFallback() || !db) return memAdminCredential;
  try {
    const rows = await db.select().from(adminCredentials).where(eq(adminCredentials.id, PRIMARY_ADMIN_ID)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("getPrimaryAdminCredential", error);
  }
}
async function bootstrapPrimaryAdminCredential(passwordHash) {
  if (!assertDbReadyOrDevFallback() || !db) {
    if (memAdminCredential) return false;
    memAdminCredential = {
      id: PRIMARY_ADMIN_ID,
      passwordHash,
      role: "admin",
      tokenVersion: 1,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    return true;
  }
  try {
    const inserted = await db.insert(adminCredentials).values({
      id: PRIMARY_ADMIN_ID,
      passwordHash,
      role: "admin",
      tokenVersion: 1
    }).onConflictDoNothing({ target: adminCredentials.id }).returning({ id: adminCredentials.id });
    return inserted.length > 0;
  } catch (error) {
    wrapDbError("bootstrapPrimaryAdminCredential", error);
  }
}
async function rotatePrimaryAdminPassword(newPasswordHash) {
  if (!assertDbReadyOrDevFallback() || !db) {
    if (!memAdminCredential) return false;
    memAdminCredential.passwordHash = newPasswordHash;
    memAdminCredential.tokenVersion += 1;
    memAdminCredential.updatedAt = /* @__PURE__ */ new Date();
    memSessions.clear();
    return true;
  }
  try {
    return await db.transaction(async (tx) => {
      const updated = await tx.update(adminCredentials).set({
        passwordHash: newPasswordHash,
        tokenVersion: sql`${adminCredentials.tokenVersion} + 1`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq(adminCredentials.id, PRIMARY_ADMIN_ID)).returning({ id: adminCredentials.id });
      if (updated.length === 0) return false;
      await tx.delete(adminSessions).where(eq(adminSessions.credentialId, PRIMARY_ADMIN_ID));
      return true;
    });
  } catch (error) {
    wrapDbError("rotatePrimaryAdminPassword", error);
  }
}
async function createAdminSession(credentialId, tokenVersion, tokenHash, expiresAt) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memSessions.set(tokenHash, { credentialId, role: "admin", tokenVersion, expiresAt });
    return;
  }
  try {
    await db.delete(adminSessions).where(lt(adminSessions.expiresAt, /* @__PURE__ */ new Date()));
    await db.insert(adminSessions).values({
      id: tokenHash,
      credentialId,
      tokenVersion,
      expiresAt
    });
  } catch (error) {
    wrapDbError("createAdminSession", error);
  }
}
async function findValidAdminSession(tokenHash) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const session = memSessions.get(tokenHash);
    if (!session || session.expiresAt.getTime() <= Date.now()) return null;
    if (session.role !== "admin") return null;
    if (memAdminCredential && session.tokenVersion !== memAdminCredential.tokenVersion) {
      return null;
    }
    return {
      sessionId: tokenHash,
      credentialId: session.credentialId,
      role: session.role,
      tokenVersion: session.tokenVersion
    };
  }
  try {
    const now = /* @__PURE__ */ new Date();
    const rows = await db.select({
      sessionId: adminSessions.id,
      credentialId: adminCredentials.id,
      role: adminCredentials.role,
      sessionVersion: adminSessions.tokenVersion,
      credVersion: adminCredentials.tokenVersion,
      expiresAt: adminSessions.expiresAt
    }).from(adminSessions).innerJoin(adminCredentials, eq(adminSessions.credentialId, adminCredentials.id)).where(and(eq(adminSessions.id, tokenHash), gt(adminSessions.expiresAt, now))).limit(1);
    const row = rows[0];
    if (!row) return null;
    if (row.role !== "admin") return null;
    if (row.sessionVersion !== row.credVersion) return null;
    return {
      sessionId: row.sessionId,
      credentialId: row.credentialId,
      role: row.role,
      tokenVersion: row.credVersion
    };
  } catch (error) {
    wrapDbError("findValidAdminSession", error);
  }
}
async function deleteAdminSession(tokenHash) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memSessions.delete(tokenHash);
    return;
  }
  try {
    await db.delete(adminSessions).where(eq(adminSessions.id, tokenHash));
  } catch (error) {
    wrapDbError("deleteAdminSession", error);
  }
}
async function getLoginAttemptStatus(ipKey) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const attempt = memLoginAttempts.get(ipKey);
    if (!attempt) return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    const nowMs = Date.now();
    if (attempt.lockedUntil && attempt.lockedUntil.getTime() > nowMs) {
      return {
        locked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((attempt.lockedUntil.getTime() - nowMs) / 1e3)),
        failedCount: attempt.failedCount
      };
    }
    if (nowMs - attempt.firstFailedAt.getTime() > LOGIN_WINDOW_MS) {
      memLoginAttempts.delete(ipKey);
      return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    }
    return { locked: false, retryAfterSeconds: 0, failedCount: attempt.failedCount };
  }
  try {
    const rows = await db.select().from(adminLoginAttempts).where(eq(adminLoginAttempts.ipKey, ipKey)).limit(1);
    const row = rows[0];
    if (!row) {
      return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    }
    const nowMs = Date.now();
    if (row.lockedUntil && row.lockedUntil.getTime() > nowMs) {
      return {
        locked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((row.lockedUntil.getTime() - nowMs) / 1e3)),
        failedCount: row.failedCount
      };
    }
    if (nowMs - row.firstFailedAt.getTime() > LOGIN_WINDOW_MS) {
      await db.delete(adminLoginAttempts).where(eq(adminLoginAttempts.ipKey, ipKey));
      return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    }
    return { locked: false, retryAfterSeconds: 0, failedCount: row.failedCount };
  } catch (error) {
    wrapDbError("getLoginAttemptStatus", error);
  }
}
async function recordFailedLoginAttempt(ipKey) {
  if (!assertDbReadyOrDevFallback() || !db) {
    const now = /* @__PURE__ */ new Date();
    const existing = memLoginAttempts.get(ipKey);
    const withinWindow = existing && now.getTime() - existing.firstFailedAt.getTime() <= LOGIN_WINDOW_MS;
    const failedCount = withinWindow ? existing.failedCount + 1 : 1;
    const firstFailedAt = withinWindow ? existing.firstFailedAt : now;
    const lockedUntil = failedCount >= LOGIN_MAX_FAILURES ? new Date(now.getTime() + LOGIN_WINDOW_MS) : void 0;
    memLoginAttempts.set(ipKey, { failedCount, firstFailedAt, lockedUntil });
    return {
      locked: Boolean(lockedUntil),
      retryAfterSeconds: lockedUntil ? Math.ceil(LOGIN_WINDOW_MS / 1e3) : 0,
      failedCount
    };
  }
  try {
    const now = /* @__PURE__ */ new Date();
    const existingRows = await db.select().from(adminLoginAttempts).where(eq(adminLoginAttempts.ipKey, ipKey)).limit(1);
    const existing = existingRows[0];
    const withinWindow = existing && now.getTime() - existing.firstFailedAt.getTime() <= LOGIN_WINDOW_MS;
    const failedCount = withinWindow ? existing.failedCount + 1 : 1;
    const firstFailedAt = withinWindow ? existing.firstFailedAt : now;
    const lockedUntil = failedCount >= LOGIN_MAX_FAILURES ? new Date(now.getTime() + LOGIN_WINDOW_MS) : null;
    await db.insert(adminLoginAttempts).values({
      ipKey,
      failedCount,
      firstFailedAt,
      lockedUntil,
      updatedAt: now
    }).onConflictDoUpdate({
      target: adminLoginAttempts.ipKey,
      set: {
        failedCount,
        firstFailedAt,
        lockedUntil,
        updatedAt: now
      }
    });
    return {
      locked: Boolean(lockedUntil),
      retryAfterSeconds: lockedUntil ? Math.ceil(LOGIN_WINDOW_MS / 1e3) : 0,
      failedCount
    };
  } catch (error) {
    wrapDbError("recordFailedLoginAttempt", error);
  }
}
async function resetLoginAttempts(ipKey) {
  if (!assertDbReadyOrDevFallback() || !db) {
    memLoginAttempts.delete(ipKey);
    return;
  }
  try {
    await db.delete(adminLoginAttempts).where(eq(adminLoginAttempts.ipKey, ipKey));
  } catch (error) {
    wrapDbError("resetLoginAttempts", error);
  }
}

// src/lib/adminAuth.ts
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
var ADMIN_SESSION_COOKIE = "bosh_admin_session";
var SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
var LOCKOUT_WINDOW_MS = 15 * 60 * 1e3;
var BCRYPT_COST = 12;
var DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(24).toString("hex"), 10);
async function hashPassword(plain) {
  return bcrypt.hash(plain, BCRYPT_COST);
}
async function verifyPassword(plain, storedHash) {
  if (!plain || typeof plain !== "string") return false;
  const target = storedHash && storedHash.length > 0 ? storedHash : DUMMY_HASH;
  const matched = await bcrypt.compare(plain, target);
  return Boolean(storedHash && matched);
}
var MIN_REQUIRED_PASSWORD_LENGTH = 8;
function validateStrongPassword(password) {
  if (typeof password !== "string" || password.length < MIN_REQUIRED_PASSWORD_LENGTH) {
    return `\u064A\u062C\u0628 \u0623\u0646 \u062A\u062A\u0643\u0648\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0645\u0646 ${MIN_REQUIRED_PASSWORD_LENGTH} \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.`;
  }
  if (password.length > 128) {
    return "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0637\u0648\u064A\u0644\u0629 \u062C\u062F\u0627\u064B (\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 128 \u062D\u0631\u0641\u0627\u064B).";
  }
  return null;
}
function generateSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}
function hashOpaqueToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function hashClientIp(req) {
  const rawIp = typeof req.ip === "string" && req.ip || req.socket?.remoteAddress || "unknown";
  return crypto.createHash("sha256").update(`bosh-ip:${rawIp}`).digest("hex");
}
function getProgressiveDelayMs(failedCount) {
  if (failedCount <= 0) return 0;
  if (failedCount === 1) return 350;
  if (failedCount === 2) return 750;
  if (failedCount === 3) return 1400;
  return 2200;
}
function sleep(ms) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function parseCookieHeader(header, name) {
  if (!header) return null;
  const parts = header.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eqIdx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}
function getAdminSessionCookie(req) {
  return parseCookieHeader(req.headers.cookie, ADMIN_SESSION_COOKIE);
}
function setAdminSessionCookie(res, token) {
  const maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1e3);
  const encoded = encodeURIComponent(token);
  res.append(
    "Set-Cookie",
    `${ADMIN_SESSION_COOKIE}=${encoded}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}
function clearAdminSessionCookie(res) {
  res.append(
    "Set-Cookie",
    `${ADMIN_SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}
function getAllowedCorsOrigins() {
  const allowed = /* @__PURE__ */ new Set();
  const rawList = [
    process.env["CORS_ORIGIN"],
    process.env["ALLOWED_ORIGINS"]
  ].filter((v) => typeof v === "string" && v.trim().length > 0).join(",");
  for (const entry of rawList.split(",")) {
    const trimmed = entry.trim().replace(/\/+$/, "");
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        allowed.add(parsed.origin.toLowerCase());
      }
    } catch {
    }
  }
  for (const vercelHost of [
    process.env["VERCEL_URL"],
    process.env["VERCEL_BRANCH_URL"],
    process.env["VERCEL_PROJECT_PRODUCTION_URL"]
  ]) {
    const host = vercelHost?.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    if (host) {
      allowed.add(`https://${host.toLowerCase()}`);
    }
  }
  return allowed;
}
function isOriginAllowedForRequest(req, origin) {
  let originUrl;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }
  const originHost = originUrl.host.toLowerCase();
  const originNormalized = originUrl.origin.toLowerCase();
  const forwardedHostRaw = req.headers["x-forwarded-host"];
  const forwardedHost = (Array.isArray(forwardedHostRaw) ? forwardedHostRaw[0] : forwardedHostRaw)?.split(",")[0]?.trim().toLowerCase();
  const host = req.headers.host?.trim().toLowerCase();
  if (forwardedHost && originHost === forwardedHost || host && originHost === host) {
    return true;
  }
  return getAllowedCorsOrigins().has(originNormalized);
}
function verifySameOriginAndCsrfHeader(req) {
  const requestedWith = req.headers["x-requested-with"];
  if (typeof requestedWith !== "string" || requestedWith.toLowerCase() !== "xmlhttprequest") {
    return false;
  }
  const origin = req.headers.origin;
  if (!origin) {
    return true;
  }
  return isOriginAllowedForRequest(req, origin);
}

// src/lib/cloudinary.ts
import { v2 as cloudinary } from "cloudinary";
var ALLOWED_FOLDERS = /* @__PURE__ */ new Set(["boshrakom/products", "boshrakom/categories", "boshrakom/hero"]);
function readCloudinaryCreds() {
  const cloudName = process.env["CLOUDINARY_CLOUD_NAME"]?.trim() || "";
  const apiKey = process.env["CLOUDINARY_API_KEY"]?.trim() || "";
  const apiSecret = process.env["CLOUDINARY_API_SECRET"]?.trim() || "";
  return { cloudName, apiKey, apiSecret };
}
function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = readCloudinaryCreds();
  return Boolean(cloudName && apiKey && apiSecret);
}
function getMissingCloudinaryVars() {
  const { cloudName, apiKey, apiSecret } = readCloudinaryCreds();
  const missing = [];
  if (!cloudName) missing.push("CLOUDINARY_CLOUD_NAME");
  if (!apiKey) missing.push("CLOUDINARY_API_KEY");
  if (!apiSecret) missing.push("CLOUDINARY_API_SECRET");
  return missing;
}
function configureCloudinaryClient() {
  const { cloudName, apiKey, apiSecret } = readCloudinaryCreds();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_NOT_CONFIGURED");
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  });
}
function extractSafeCloudinaryError(error) {
  const raw = error && typeof error === "object" && "error" in error && error.error && typeof error.error === "object" && "message" in error.error ? String(error.error.message ?? "") : error instanceof Error ? error.message : "Unknown Cloudinary error";
  const { apiSecret, apiKey } = readCloudinaryCreds();
  let sanitized = raw;
  if (apiSecret) sanitized = sanitized.replaceAll(apiSecret, "[REDACTED]");
  if (apiKey) sanitized = sanitized.replaceAll(apiKey, "[REDACTED]");
  return sanitized.slice(0, 200);
}
async function verifyCloudinaryConnection() {
  try {
    configureCloudinaryClient();
    await cloudinary.api.ping();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: extractSafeCloudinaryError(error) };
  }
}
async function uploadWebpBufferToCloudinary(webpBuffer, filename, folder = "boshrakom/products") {
  configureCloudinaryClient();
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error("INVALID_FOLDER");
  }
  const publicIdBase = filename.replace(/\.webp$/i, "");
  const result = await new Promise(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id: publicIdBase,
          resource_type: "image",
          format: "webp",
          unique_filename: false,
          overwrite: false
        },
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploadResult ?? {});
        }
      );
      stream.end(webpBuffer);
    }
  );
  if (!result || typeof result.secure_url !== "string" || !result.secure_url.startsWith("https://") || typeof result.public_id !== "string" || !result.public_id.trim()) {
    throw new Error("CLOUDINARY_INVALID_RESPONSE");
  }
  return {
    url: result.secure_url,
    publicId: result.public_id
  };
}
function extractCloudinaryPublicId(imageUrl) {
  const trimmed = typeof imageUrl === "string" ? imageUrl.trim() : "";
  if (!trimmed || !trimmed.startsWith("https://")) return null;
  if (trimmed.includes("..") || /%2e/i.test(trimmed)) return null;
  const { cloudName } = readCloudinaryCreds();
  if (!cloudName) return null;
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com") {
    return null;
  }
  const uploadPrefix = `/${cloudName}/image/upload/`;
  if (!parsed.pathname.startsWith(uploadPrefix)) {
    return null;
  }
  const restPath = parsed.pathname.slice(uploadPrefix.length);
  if (!restPath) return null;
  const rawSegments = restPath.split("/").filter(Boolean);
  if (rawSegments.some((seg) => seg === "." || seg === "..")) {
    return null;
  }
  const versionIdx = rawSegments.findIndex((seg) => /^v\d+$/.test(seg));
  let publicSegments;
  if (versionIdx >= 0 && versionIdx + 1 < rawSegments.length) {
    publicSegments = rawSegments.slice(versionIdx + 1);
  } else {
    const boshrakomIdx = rawSegments.indexOf("boshrakom");
    if (boshrakomIdx >= 0) {
      publicSegments = rawSegments.slice(boshrakomIdx);
    } else {
      let startIdx = 0;
      while (startIdx < rawSegments.length - 1 && (rawSegments[startIdx].includes(",") || /^[a-z]{1,3}_[^/]+$/.test(rawSegments[startIdx]))) {
        startIdx += 1;
      }
      publicSegments = rawSegments.slice(startIdx);
    }
  }
  if (publicSegments.length === 0) return null;
  let joined;
  try {
    joined = decodeURIComponent(publicSegments.join("/"));
  } catch {
    return null;
  }
  const publicId = joined.replace(/\.[a-z0-9]{2,5}$/i, "").trim();
  if (!publicId || publicId.includes("..") || !/^[a-zA-Z0-9/_-]+$/.test(publicId)) {
    return null;
  }
  return publicId;
}
async function deleteCloudinaryAssets(publicIds) {
  configureCloudinaryClient();
  const uniqueIds = Array.from(
    new Set(
      publicIds.map((id) => id.trim()).filter((id) => id && !id.includes("..") && /^[a-zA-Z0-9/_-]+$/.test(id))
    )
  );
  const deleted = [];
  const notFound = [];
  const failed = [];
  for (const publicId of uniqueIds) {
    try {
      const res = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true
      });
      if (res?.result === "ok") {
        deleted.push(publicId);
      } else if (res?.result === "not found") {
        notFound.push(publicId);
      } else {
        failed.push({
          publicId,
          error: `Unexpected Cloudinary destroy result: ${res?.result ?? "empty"}`
        });
      }
    } catch (error) {
      failed.push({
        publicId,
        error: extractSafeCloudinaryError(error)
      });
    }
  }
  return { deleted, notFound, failed };
}

// src/lib/imageProcessor.ts
import crypto2 from "node:crypto";
var MAX_IMAGE_UPLOAD_BYTES = 7 * 1024 * 1024;
var MAX_INPUT_PIXELS = 5e7;
var ALLOWED_INPUT_FORMATS = /* @__PURE__ */ new Set(["jpeg", "png", "webp", "gif", "avif", "tiff", "heif"]);
var ALLOWED_FOLDERS2 = /* @__PURE__ */ new Set(["boshrakom/products", "boshrakom/categories", "boshrakom/hero"]);
var DATA_URL_PREFIX_RE = /^data:[^;,]+;base64,/i;
function hasKnownImageMagicBytes(buf) {
  if (buf.length < 12) return false;
  if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return true;
  if (buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71 && buf[4] === 13 && buf[5] === 10 && buf[6] === 26 && buf[7] === 10) {
    return true;
  }
  const head6 = buf.subarray(0, 6).toString("ascii");
  if (head6 === "GIF87a" || head6 === "GIF89a") return true;
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return true;
  }
  if (buf[0] === 73 && buf[1] === 73 && buf[2] === 42 && buf[3] === 0 || buf[0] === 77 && buf[1] === 77 && buf[2] === 0 && buf[3] === 42) {
    return true;
  }
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii").toLowerCase();
    if (["avif", "avis", "heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) {
      return true;
    }
  }
  return false;
}
async function convertImageDataUrlToWebp(dataUrl, folder = "boshrakom/products") {
  if (!ALLOWED_FOLDERS2.has(folder)) {
    throw new Error("INVALID_FOLDER");
  }
  if (typeof dataUrl !== "string" || !DATA_URL_PREFIX_RE.test(dataUrl.trim())) {
    throw new Error("INVALID_IMAGE_FORMAT");
  }
  const base64Part = dataUrl.trim().replace(DATA_URL_PREFIX_RE, "").replace(/\s+/g, "");
  if (!base64Part || !/^[A-Za-z0-9+/=]+$/.test(base64Part)) {
    throw new Error("INVALID_IMAGE_FORMAT");
  }
  const inputBuffer = Buffer.from(base64Part, "base64");
  if (inputBuffer.length === 0) {
    throw new Error("INVALID_IMAGE_CONTENT");
  }
  if (inputBuffer.length > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("IMAGE_TOO_LARGE");
  }
  if (!hasKnownImageMagicBytes(inputBuffer)) {
    throw new Error("INVALID_IMAGE_CONTENT");
  }
  let sharp;
  try {
    const mod = await import("sharp");
    sharp = mod.default;
  } catch {
    throw new Error("SHARP_UNAVAILABLE");
  }
  let metadata;
  try {
    metadata = await sharp(inputBuffer, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new Error("CORRUPTED_IMAGE");
  }
  const originalFormat = (metadata.format || "").toLowerCase();
  if (!ALLOWED_INPUT_FORMATS.has(originalFormat)) {
    throw new Error("UNSUPPORTED_IMAGE_FORMAT");
  }
  if (!metadata.width || !metadata.height || metadata.width < 1 || metadata.height < 1) {
    throw new Error("CORRUPTED_IMAGE");
  }
  let webpResult;
  try {
    webpResult = await sharp(inputBuffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      animated: originalFormat === "gif" || originalFormat === "webp"
    }).rotate().webp({
      quality: 82,
      effort: 4,
      smartSubsample: true
    }).toBuffer({ resolveWithObject: true });
  } catch {
    throw new Error("WEBP_CONVERSION_FAILED");
  }
  const filename = `${crypto2.randomUUID()}.webp`;
  const objectKey = `${folder}/${filename}`;
  return {
    buffer: webpResult.data,
    filename,
    objectKey,
    contentType: "image/webp",
    width: webpResult.info.width,
    height: webpResult.info.height,
    originalFormat,
    originalBytes: inputBuffer.length,
    webpBytes: webpResult.data.length
  };
}

// src/lib/adminSse.ts
import crypto3 from "node:crypto";
var MAX_SSE_CLIENTS = 25;
var HEARTBEAT_INTERVAL_MS = 2e4;
var clients = /* @__PURE__ */ new Map();
function cleanupClient(clientId) {
  const client = clients.get(clientId);
  if (!client) return;
  clients.delete(clientId);
  clearInterval(client.heartbeatTimer);
  try {
    if (!client.res.writableEnded) {
      client.res.end();
    }
  } catch {
  }
}
function registerAdminSseClient(req, res, sessionHash) {
  if (clients.size >= MAX_SSE_CLIENTS) {
    const oldest = clients.keys().next().value;
    if (oldest) cleanupClient(oldest);
  }
  const clientId = crypto3.randomUUID();
  res.status(200);
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();
  try {
    res.write("retry: 3000\n");
    res.write(`event: connected
data: ${JSON.stringify({ ok: true, connectedAt: (/* @__PURE__ */ new Date()).toISOString() })}

`);
  } catch {
    return;
  }
  const heartbeatTimer = setInterval(() => {
    const active = clients.get(clientId);
    if (!active || active.res.writableEnded || active.res.destroyed) {
      cleanupClient(clientId);
      return;
    }
    try {
      active.res.write(`: ping ${Date.now()}

`);
    } catch {
      cleanupClient(clientId);
    }
  }, HEARTBEAT_INTERVAL_MS);
  clients.set(clientId, {
    id: clientId,
    sessionHash,
    res,
    heartbeatTimer,
    createdAt: Date.now()
  });
  const onDisconnect = () => cleanupClient(clientId);
  req.on("close", onDisconnect);
  res.on("close", onDisconnect);
  res.on("error", onDisconnect);
}
function broadcastAdminEvent(eventName, payload) {
  if (clients.size === 0) return;
  const serialized = `event: ${eventName}
data: ${JSON.stringify(payload)}

`;
  for (const [clientId, client] of Array.from(clients.entries())) {
    if (client.res.writableEnded || client.res.destroyed) {
      cleanupClient(clientId);
      continue;
    }
    try {
      client.res.write(serialized);
    } catch {
      cleanupClient(clientId);
    }
  }
}
function closeAdminSseBySessionHash(sessionHash) {
  for (const [clientId, client] of Array.from(clients.entries())) {
    if (client.sessionHash === sessionHash) {
      cleanupClient(clientId);
    }
  }
}
function closeAllAdminSseClients() {
  for (const clientId of Array.from(clients.keys())) {
    cleanupClient(clientId);
  }
}

// src/lib/storeCache.ts
import crypto4 from "node:crypto";
var DEFAULT_TTL_MS = 5 * 60 * 1e3;
var entries = /* @__PURE__ */ new Map();
var inflightLoads = /* @__PURE__ */ new Map();
var tagVersions = /* @__PURE__ */ new Map([
  ["products", 1],
  ["categories", 1],
  ["site-content", 1],
  ["storefront", 1]
]);
function computeEtag(payload) {
  const json = JSON.stringify(payload);
  const digest = crypto4.createHash("sha256").update(json).digest("base64url").slice(0, 22);
  return `"${digest}"`;
}
function getTagVersion(tag) {
  return tagVersions.get(tag) ?? 1;
}
function revalidateTag(tag) {
  entries.delete(tag);
  inflightLoads.delete(tag);
  tagVersions.set(tag, (tagVersions.get(tag) ?? 1) + 1);
  if (tag !== "storefront") {
    entries.delete("storefront");
    inflightLoads.delete("storefront");
    tagVersions.set("storefront", (tagVersions.get("storefront") ?? 1) + 1);
  }
}
function revalidateTags(tags) {
  for (const tag of tags) {
    revalidateTag(tag);
  }
}
async function getCachedByTag(tag, loader, ttlMs = DEFAULT_TTL_MS) {
  const startVersion = getTagVersion(tag);
  const now = Date.now();
  try {
    const existing = entries.get(tag);
    if (existing && existing.expiresAt > now) {
      return { data: existing.value, etag: existing.etag, cacheStatus: "HIT" };
    }
    const pending = inflightLoads.get(tag);
    if (pending) {
      const resolved = await pending;
      return { data: resolved.data, etag: resolved.etag, cacheStatus: "HIT" };
    }
    const loadPromise = (async () => {
      const fresh = await loader();
      const etag = computeEtag(fresh);
      if (getTagVersion(tag) === startVersion) {
        entries.set(tag, {
          value: fresh,
          etag,
          expiresAt: Date.now() + ttlMs,
          cachedAt: Date.now()
        });
      }
      return { data: fresh, etag };
    })();
    inflightLoads.set(tag, loadPromise);
    try {
      const result = await loadPromise;
      return { data: result.data, etag: result.etag, cacheStatus: "MISS" };
    } finally {
      if (inflightLoads.get(tag) === loadPromise) {
        inflightLoads.delete(tag);
      }
    }
  } catch (cacheErr) {
    throw cacheErr;
  }
}

// src/middleware/auth.ts
var MUTATING_METHODS = /* @__PURE__ */ new Set(["POST", "PUT", "PATCH", "DELETE"]);
var requireCsrfProtection = (req, res, next) => {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }
  if (!verifySameOriginAndCsrfHeader(req)) {
    res.status(403).json({ error: "\u062A\u0645 \u0631\u0641\u0636 \u0627\u0644\u0637\u0644\u0628 \u0644\u0623\u0633\u0628\u0627\u0628 \u0623\u0645\u0646\u064A\u0629." });
    return;
  }
  next();
};
var requireAdminSession = async (req, res, next) => {
  if (MUTATING_METHODS.has(req.method.toUpperCase()) && !verifySameOriginAndCsrfHeader(req)) {
    res.status(403).json({ error: "\u062A\u0645 \u0631\u0641\u0636 \u0627\u0644\u0637\u0644\u0628 \u0644\u0623\u0633\u0628\u0627\u0628 \u0623\u0645\u0646\u064A\u0629." });
    return;
  }
  const rawToken = getAdminSessionCookie(req);
  if (!rawToken) {
    res.status(401).json({ error: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0644\u0648\u062D\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629." });
    return;
  }
  try {
    const tokenHash = hashOpaqueToken(rawToken);
    const session = await findValidAdminSession(tokenHash);
    if (!session || session.role !== "admin") {
      clearAdminSessionCookie(res);
      res.status(401).json({ error: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u062C\u0644\u0633\u0629\u060C \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B." });
      return;
    }
    req.adminSession = session;
    req.userRole = session.role;
    next();
  } catch (error) {
    console.error("[Auth] Session verification failed:", error instanceof Error ? error.message : "Error");
    res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062C\u0644\u0633\u0629 \u062D\u0627\u0644\u064A\u0627\u064B." });
  }
};

// src/utils/format.ts
function createSlug(input) {
  const safe = typeof input === "string" ? input : "";
  const normalized = safe.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "");
  return normalized || `item-${Date.now()}`;
}

// src/server/app.ts
var VALID_ORDER_STATUSES = /* @__PURE__ */ new Set([
  "new",
  "confirmed",
  "processing",
  "shipped",
  "completed",
  "cancelled"
]);
var VALID_MESSAGE_STATUSES = /* @__PURE__ */ new Set(["new", "read", "replied"]);
var inflightIdempotentRequests = /* @__PURE__ */ new Map();
function extractClientRequestId(req) {
  const headerVal = req.get("Idempotency-Key")?.trim();
  const bodyVal = req.body && typeof req.body === "object" && typeof req.body.clientRequestId === "string" ? req.body.clientRequestId.trim() : "";
  const raw = headerVal || bodyVal;
  if (!raw) return void 0;
  return /^[a-zA-Z0-9_-]{8,80}$/.test(raw) ? raw : void 0;
}
function sendWithEtag(req, res, etag, cacheStatus, payload) {
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("ETag", etag);
  res.setHeader("X-Cache", cacheStatus);
  const ifNoneMatch = req.get("If-None-Match");
  if (ifNoneMatch && ifNoneMatch === etag) {
    res.status(304).end();
    return;
  }
  res.json(payload);
}
var initialSeedPromise = null;
async function ensureSeededOnce() {
  if (process.env["VERCEL"] === "1" || process.env["NODE_ENV"] === "production") {
    return;
  }
  if (!initialSeedPromise) {
    initialSeedPromise = (async () => {
      await seedDatabase(
        initialCategories,
        initialProducts,
        initialOrders,
        initialSiteContent,
        false
      );
      await ensureVariantSchemaAndDemoSeed();
      await ensureWhatsappNumberUpdate();
      await clearAllLoginAttemptsOnce("admin_attempts_reset_20261223_v1");
    })().catch((err) => {
      initialSeedPromise = null;
      throw err;
    });
  }
  await initialSeedPromise;
}
function isSafeImageUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function sanitizeVariantOptions(raw, fallbackImage, productIdHint) {
  if (raw === void 0 || raw === null) return { variants: [] };
  if (!Array.isArray(raw)) {
    return { variants: [], error: "\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u062A\u063A\u064A\u0631\u0627\u062A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629." };
  }
  const seenNames = /* @__PURE__ */ new Set();
  const clean = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object") continue;
    const obj = entry;
    const name = typeof obj.name === "string" ? obj.name.trim() : "";
    if (!name) {
      return { variants: [], error: "\u064A\u062C\u0628 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0644\u0643\u0644 \u0645\u062A\u063A\u064A\u0631 (\u0631\u0627\u0626\u062D\u0629 / \u062E\u064A\u0627\u0631)." };
    }
    const lowerName = name.toLowerCase();
    if (seenNames.has(lowerName)) {
      return { variants: [], error: `\u062A\u0645 \u062A\u0643\u0631\u0627\u0631 \u0627\u0633\u0645 \u0627\u0644\u0645\u062A\u063A\u064A\u0631 \xAB${name}\xBB.` };
    }
    seenNames.add(lowerName);
    const imageRaw = typeof obj.image === "string" ? obj.image.trim() : "";
    const image = imageRaw || fallbackImage;
    if (!isSafeImageUrl(image)) {
      return { variants: [], error: `\u0631\u0627\u0628\u0637 \u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u062A\u063A\u064A\u0631 \xAB${name}\xBB \u063A\u064A\u0631 \u0635\u0627\u0644\u062D.` };
    }
    const stockNum = Number(obj.stock);
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      return { variants: [], error: `\u0643\u0645\u064A\u0629 \u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u0644\u0644\u0645\u062A\u063A\u064A\u0631 \xAB${name}\xBB \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629.` };
    }
    let price;
    if (obj.price !== void 0 && obj.price !== null && obj.price !== "") {
      const priceNum = Number(obj.price);
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        return { variants: [], error: `\u0633\u0639\u0631 \u0627\u0644\u0645\u062A\u063A\u064A\u0631 \xAB${name}\xBB \u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0635\u0641\u0631.` };
      }
      price = priceNum;
    }
    const rawId = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : "";
    clean.push({
      id: rawId || `var-${productIdHint}-${i}-${Date.now().toString(36)}`,
      name,
      image,
      stock: Math.floor(stockNum),
      ...price !== void 0 ? { price } : {},
      sortOrder: i
    });
  }
  return { variants: clean };
}
var envAdminBootstrapPromise = null;
async function ensureEnvAdminBootstrapped() {
  const initialEnvPassword = process.env["ADMIN_INITIAL_PASSWORD"]?.trim();
  if (!initialEnvPassword) return;
  if (!envAdminBootstrapPromise) {
    envAdminBootstrapPromise = (async () => {
      const existing = await getPrimaryAdminCredential();
      if (existing) return;
      const hash = await hashPassword(initialEnvPassword);
      await bootstrapPrimaryAdminCredential(hash);
    })().catch((err) => {
      envAdminBootstrapPromise = null;
      throw err;
    });
  }
  await envAdminBootstrapPromise;
}
function createApiApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isOriginAllowedForRequest(req, origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Requested-With, Idempotency-Key");
    }
    if (req.method === "OPTIONS" && req.path.startsWith("/api")) {
      if (origin && !isOriginAllowedForRequest(req, origin)) {
        res.status(403).json({ error: "Origin not allowed by CORS policy." });
        return;
      }
      res.status(204).end();
      return;
    }
    next();
  });
  app.use("/api/uploads/cloudinary", express.json({ limit: "12mb" }));
  app.use("/api/uploads/image", express.json({ limit: "12mb" }));
  app.use(express.json({ limit: "1mb" }));
  app.get("/api/health", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const databaseConfigured = Boolean(getDatabaseUrl() || process.env["SQL_HOST"]?.trim());
    const basePayload = {
      ok: true,
      databaseConfigured,
      usingNeonUrl: Boolean(getDatabaseUrl()),
      cloudinaryConfigured: isCloudinaryConfigured(),
      vercel: Boolean(process.env["VERCEL"]),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (req.query["db"] === "1" || req.query["db"] === "true") {
      const dbHealth = await checkDatabaseHealth();
      res.status(dbHealth.connected ? 200 : 503).json({
        ...basePayload,
        ok: dbHealth.connected,
        database: dbHealth
      });
      return;
    }
    res.json(basePayload);
  });
  app.get("/api/storefront", async (req, res) => {
    try {
      await ensureSeededOnce();
      const [prodCached, catCached, contentCached] = await Promise.all([
        getCachedByTag("products", listProducts),
        getCachedByTag("categories", listCategories),
        getCachedByTag("site-content", getSiteContent)
      ]);
      const combinedEtag = `"${crypto5.createHash("sha256").update(`${prodCached.etag}:${catCached.etag}:${contentCached.etag}`).digest("base64url").slice(0, 22)}"`;
      const cacheStatus = prodCached.cacheStatus === "HIT" && catCached.cacheStatus === "HIT" && contentCached.cacheStatus === "HIT" ? "HIT" : "MISS";
      sendWithEtag(req, res, combinedEtag, cacheStatus, {
        products: prodCached.data,
        categories: catCached.data,
        siteContent: contentCached.data ?? initialSiteContent,
        cloudinaryEnabled: isCloudinaryConfigured()
      });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error("[API /api/storefront]", info);
      res.setHeader("Cache-Control", "no-store");
      res.status(503).json({
        error: info.category === "DATABASE_URL_MISSING" ? "\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0645\u0647\u064A\u0623\u0629 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 (DATABASE_URL \u063A\u064A\u0631 \u0645\u0636\u0628\u0648\u0637)." : info.category === "DB_SCHEMA_ERROR" ? "\u062A\u0639\u0630\u0651\u0631 \u0642\u0631\u0627\u0621\u0629 \u062C\u062F\u0627\u0648\u0644 \u0627\u0644\u0645\u062A\u062C\u0631 \u0641\u064A \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A. \u062A\u062D\u0642\u0642 \u0645\u0646 \u0628\u0646\u064A\u0629 \u0627\u0644\u062C\u062F\u0627\u0648\u0644." : info.category === "DB_AUTH_ERROR" ? "\u0641\u0634\u0644 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A." : "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062A\u062C\u0631 \u0645\u0646 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062D\u0627\u0644\u064A\u0627\u064B.",
        errorCode: info.category,
        ...info.code ? { dbCode: info.code } : {}
      });
    }
  });
  app.get("/api/products", async (req, res) => {
    try {
      await ensureSeededOnce();
      const cached = await getCachedByTag("products", listProducts);
      sendWithEtag(req, res, cached.etag, cached.cacheStatus, { products: cached.data });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error("[API GET /api/products]", info);
      res.setHeader("Cache-Control", "no-store");
      res.status(503).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A \u062D\u0627\u0644\u064A\u0627\u064B.", errorCode: info.category });
    }
  });
  app.get("/api/categories", async (req, res) => {
    try {
      await ensureSeededOnce();
      const cached = await getCachedByTag("categories", listCategories);
      sendWithEtag(req, res, cached.etag, cached.cacheStatus, { categories: cached.data });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error("[API GET /api/categories]", info);
      res.setHeader("Cache-Control", "no-store");
      res.status(503).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u062A\u0635\u0646\u064A\u0641\u0627\u062A \u062D\u0627\u0644\u064A\u0627\u064B.", errorCode: info.category });
    }
  });
  app.get("/api/site-content", async (req, res) => {
    try {
      await ensureSeededOnce();
      const cached = await getCachedByTag("site-content", getSiteContent);
      sendWithEtag(req, res, cached.etag, cached.cacheStatus, {
        siteContent: cached.data ?? initialSiteContent
      });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error("[API GET /api/site-content]", info);
      res.setHeader("Cache-Control", "no-store");
      res.status(503).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u062A\u062C\u0631 \u062D\u0627\u0644\u064A\u0627\u064B.", errorCode: info.category });
    }
  });
  app.post("/api/orders", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await ensureSeededOnce();
      const body = req.body;
      const rawCustomer = body?.customer;
      const rawItems = body?.items;
      if (!rawCustomer || typeof rawCustomer !== "object") {
        res.status(400).json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u0645\u064A\u0644 \u0645\u0637\u0644\u0648\u0628\u0629." });
        return;
      }
      if (!Array.isArray(rawItems) || rawItems.length === 0) {
        res.status(400).json({ error: "\u0633\u0644\u0629 \u0627\u0644\u062A\u0633\u0648\u0642 \u0641\u0627\u0631\u063A\u0629." });
        return;
      }
      const fullName = typeof rawCustomer.fullName === "string" ? rawCustomer.fullName.trim() : "";
      const phone = typeof rawCustomer.phone === "string" ? rawCustomer.phone.trim() : "";
      const state = typeof rawCustomer.state === "string" ? rawCustomer.state.trim() : "";
      const city = typeof rawCustomer.city === "string" ? rawCustomer.city.trim() : "";
      const address = typeof rawCustomer.address === "string" ? rawCustomer.address.trim() : "";
      const notes = typeof rawCustomer.notes === "string" ? rawCustomer.notes.trim().slice(0, 500) : void 0;
      const paymentMethod = rawCustomer.paymentMethod === "cod" || rawCustomer.paymentMethod === "bankak" ? rawCustomer.paymentMethod : void 0;
      if (fullName.length < 2 || phone.replace(/[^\d]/g, "").length < 9 || !state || city.length < 2 || address.length < 4) {
        res.status(400).json({ error: "\u064A\u0631\u062C\u0649 \u0625\u0643\u0645\u0627\u0644 \u062C\u0645\u064A\u0639 \u062D\u0642\u0648\u0644 \u0627\u0644\u062A\u0648\u0635\u064A\u0644 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u0628\u0634\u0643\u0644 \u0635\u062D\u064A\u062D." });
        return;
      }
      const cleanItems = rawItems.map((it) => ({
        productId: typeof it.productId === "string" ? it.productId : "",
        variant: typeof it.variant === "string" ? it.variant : "\u0642\u064A\u0627\u0633\u064A",
        quantity: typeof it.quantity === "number" && Number.isFinite(it.quantity) ? it.quantity : 1
      })).filter((it) => it.productId.length > 0);
      const clientRequestId = extractClientRequestId(req);
      const flightKey = clientRequestId ? `order:${clientRequestId}` : null;
      let result;
      if (flightKey) {
        let pending = inflightIdempotentRequests.get(flightKey);
        if (!pending) {
          pending = createOrderFromCheckout(
            { fullName, phone, state, city, address, paymentMethod, notes },
            cleanItems,
            clientRequestId
          );
          inflightIdempotentRequests.set(flightKey, pending);
        }
        try {
          result = await pending;
        } finally {
          if (inflightIdempotentRequests.get(flightKey) === pending) {
            inflightIdempotentRequests.delete(flightKey);
          }
        }
      } else {
        result = await createOrderFromCheckout(
          { fullName, phone, state, city, address, paymentMethod, notes },
          cleanItems
        );
      }
      if (!result.deduplicated) {
        revalidateTag("products");
        broadcastAdminEvent("order:created", result.order);
        broadcastAdminEvent("catalog:updated", { tags: ["products"] });
      }
      res.status(result.deduplicated ? 200 : 201).json({ order: result.order });
    } catch (error) {
      if (error instanceof Error && error.message === "NO_VALID_ITEMS") {
        res.status(400).json({ error: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0645\u0646\u062A\u062C\u0627\u062A \u0635\u0627\u0644\u062D\u0629 \u0641\u064A \u0627\u0644\u0637\u0644\u0628." });
        return;
      }
      if (error instanceof Error && error.message === "INVALID_VARIANT") {
        res.status(400).json({ error: "\u0627\u0644\u062E\u064A\u0627\u0631 \u0627\u0644\u0645\u062D\u062F\u062F \u0644\u0647\u0630\u0627 \u0627\u0644\u0645\u0646\u062A\u062C \u063A\u064A\u0631 \u0645\u062A\u0627\u062D." });
        return;
      }
      if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
        const label = error.variantName || "";
        res.status(409).json({
          error: label ? `\u0627\u0644\u0643\u0645\u064A\u0629 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u063A\u064A\u0631 \u0645\u062A\u0648\u0641\u0631\u0629 \u062D\u0627\u0644\u064A\u0627\u064B: ${label}.` : "\u0627\u0644\u0643\u0645\u064A\u0629 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u063A\u064A\u0631 \u0645\u062A\u0648\u0641\u0631\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0641\u064A \u0627\u0644\u0645\u062E\u0632\u0648\u0646."
        });
        return;
      }
      console.error("[API POST /api/orders]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062D\u0641\u0638 \u0627\u0644\u0637\u0644\u0628 \u062D\u0627\u0644\u064A\u0627\u064B." });
    }
  });
  app.post("/api/messages", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await ensureSeededOnce();
      const body = req.body;
      const customerName = typeof body?.customerName === "string" ? body.customerName.trim() : "";
      const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
      const subject = typeof body?.subject === "string" ? body.subject.trim().slice(0, 120) : "";
      const message = typeof body?.message === "string" ? body.message.trim() : "";
      if (customerName.length < 2) {
        res.status(400).json({ error: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645\u0643 \u0627\u0644\u0643\u0627\u0645\u0644." });
        return;
      }
      if (phone.replace(/[^\d]/g, "").length < 9) {
        res.status(400).json({ error: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0631\u0642\u0645 \u0647\u0627\u062A\u0641 \u0635\u062D\u064A\u062D (9 \u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644)." });
        return;
      }
      if (message.length < 5 || message.length > 2e3) {
        res.status(400).json({ error: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0646\u0635 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 (5 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644)." });
        return;
      }
      const clientRequestId = extractClientRequestId(req);
      const flightKey = clientRequestId ? `msg:${clientRequestId}` : null;
      let result;
      if (flightKey) {
        let pending = inflightIdempotentRequests.get(flightKey);
        if (!pending) {
          pending = createContactMessage(
            { customerName, phone, subject, message },
            clientRequestId
          );
          inflightIdempotentRequests.set(flightKey, pending);
        }
        try {
          result = await pending;
        } finally {
          if (inflightIdempotentRequests.get(flightKey) === pending) {
            inflightIdempotentRequests.delete(flightKey);
          }
        }
      } else {
        result = await createContactMessage({ customerName, phone, subject, message });
      }
      if (!result.deduplicated) {
        broadcastAdminEvent("message:created", result.message);
      }
      res.status(result.deduplicated ? 200 : 201).json({ message: result.message });
    } catch (error) {
      console.error("[API POST /api/messages]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u062D\u0627\u0644\u064A\u0627\u064B. \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u062C\u062F\u062F\u0627\u064B." });
    }
  });
  app.get("/api/auth/status", async (req, res) => {
    try {
      await ensureEnvAdminBootstrapped();
      const cred = await getPrimaryAdminCredential();
      const setupLockedByEnv = Boolean(process.env["ADMIN_INITIAL_PASSWORD"]?.trim());
      const rawToken = getAdminSessionCookie(req);
      let authenticated = false;
      if (rawToken) {
        const session = await findValidAdminSession(hashOpaqueToken(rawToken));
        authenticated = Boolean(session && session.role === "admin");
      }
      res.setHeader("Cache-Control", "no-store");
      res.json({
        initialized: Boolean(cred),
        needsSetup: !cred && !setupLockedByEnv,
        setupLockedByEnv,
        authenticated,
        role: authenticated ? "admin" : null,
        cloudinaryEnabled: isCloudinaryConfigured(),
        databaseUnavailable: false
      });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error("[API GET /api/auth/status]", info);
      res.setHeader("Cache-Control", "no-store");
      res.json({
        initialized: false,
        needsSetup: false,
        setupLockedByEnv: Boolean(process.env["ADMIN_INITIAL_PASSWORD"]?.trim()),
        authenticated: false,
        role: null,
        cloudinaryEnabled: isCloudinaryConfigured(),
        databaseUnavailable: true,
        errorCode: info.category,
        error: info.category === "DATABASE_URL_MISSING" ? "\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0645\u0647\u064A\u0623\u0629 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 (DATABASE_URL \u063A\u064A\u0631 \u0645\u0636\u0628\u0648\u0637)." : "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u062C\u062F\u0627\u0648\u0644 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631. \u064A\u0631\u062C\u0649 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A."
      });
    }
  });
  app.post("/api/auth/setup", requireCsrfProtection, async (req, res) => {
    try {
      if (process.env["ADMIN_INITIAL_PASSWORD"]?.trim()) {
        res.status(409).json({ error: "\u062A\u0645 \u0642\u0641\u0644 \u0627\u0644\u0625\u0639\u062F\u0627\u062F \u0627\u0644\u0623\u0648\u0644\u064A \u0644\u0623\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0623\u0648\u0644\u064A\u0629 \u0645\u0636\u0628\u0648\u0637\u0629 \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062E\u0627\u062F\u0645." });
        return;
      }
      const existing = await getPrimaryAdminCredential();
      if (existing) {
        res.status(409).json({ error: "\u062A\u0645 \u0625\u0639\u062F\u0627\u062F \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u0645\u0633\u0628\u0642\u0627\u064B. \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644." });
        return;
      }
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      const confirmPassword = typeof req.body?.confirmPassword === "string" ? req.body.confirmPassword : "";
      if (password !== confirmPassword) {
        res.status(400).json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u062A\u0623\u0643\u064A\u062F\u0647\u0627 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u064A\u0646." });
        return;
      }
      const policyError = validateStrongPassword(password);
      if (policyError) {
        res.status(400).json({ error: policyError });
        return;
      }
      const passwordHash = await hashPassword(password);
      const inserted = await bootstrapPrimaryAdminCredential(passwordHash);
      if (!inserted) {
        res.status(409).json({ error: "\u062A\u0645 \u0625\u0639\u062F\u0627\u062F \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u0645\u0633\u0628\u0642\u0627\u064B. \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644." });
        return;
      }
      const token = generateSessionToken();
      await createAdminSession(
        "primary",
        1,
        hashOpaqueToken(token),
        new Date(Date.now() + SESSION_TTL_MS)
      );
      setAdminSessionCookie(res, token);
      res.setHeader("Cache-Control", "no-store");
      res.status(201).json({
        authenticated: true,
        role: "admin",
        cloudinaryEnabled: isCloudinaryConfigured()
      });
    } catch (error) {
      console.error("[API POST /api/auth/setup]", error instanceof Error ? error.message : "Error");
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0625\u0643\u0645\u0627\u0644 \u0625\u0639\u062F\u0627\u062F \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u062D\u0627\u0644\u064A\u0627\u064B." });
    }
  });
  app.post("/api/auth/login", requireCsrfProtection, async (req, res) => {
    try {
      await ensureEnvAdminBootstrapped();
      const ipKey = hashClientIp(req);
      const attemptStatus = await getLoginAttemptStatus(ipKey);
      if (attemptStatus.locked) {
        res.setHeader("Retry-After", String(attemptStatus.retryAfterSeconds));
        const minutes = Math.max(1, Math.ceil(attemptStatus.retryAfterSeconds / 60));
        res.status(429).json({
          error: `\u062A\u0645 \u062A\u062C\u0627\u0648\u0632 \u0639\u062F\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u0628\u0647. \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0628\u0639\u062F ${minutes} \u062F\u0642\u064A\u0642\u0629.`
        });
        return;
      }
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      if (!password) {
        res.status(400).json({ error: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631." });
        return;
      }
      const cred = await getPrimaryAdminCredential();
      const matched = await verifyPassword(password, cred?.passwordHash ?? null);
      if (!cred || !matched || cred.role !== "admin") {
        const nextStatus = await recordFailedLoginAttempt(ipKey);
        await sleep(getProgressiveDelayMs(nextStatus.failedCount));
        if (nextStatus.locked) {
          res.setHeader("Retry-After", String(nextStatus.retryAfterSeconds));
          res.status(429).json({
            error: "\u062A\u0645 \u0642\u0641\u0644 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u0628\u0633\u0628\u0628 \u0643\u062B\u0631\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u062E\u0627\u0637\u0626\u0629. \u064A\u0631\u062C\u0649 \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631 15 \u062F\u0642\u064A\u0642\u0629."
          });
          return;
        }
        res.status(401).json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629." });
        return;
      }
      await resetLoginAttempts(ipKey);
      const token = generateSessionToken();
      await createAdminSession(
        cred.id,
        cred.tokenVersion,
        hashOpaqueToken(token),
        new Date(Date.now() + SESSION_TTL_MS)
      );
      setAdminSessionCookie(res, token);
      res.setHeader("Cache-Control", "no-store");
      res.json({
        authenticated: true,
        role: "admin",
        cloudinaryEnabled: isCloudinaryConfigured()
      });
    } catch (error) {
      console.error("[API POST /api/auth/login]", error instanceof Error ? error.message : "Error");
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u062D\u0627\u0644\u064A\u0627\u064B." });
    }
  });
  app.post("/api/auth/logout", requireCsrfProtection, async (req, res) => {
    try {
      const rawToken = getAdminSessionCookie(req);
      if (rawToken) {
        const tokenHash = hashOpaqueToken(rawToken);
        closeAdminSseBySessionHash(tokenHash);
        await deleteAdminSession(tokenHash);
      }
    } catch (error) {
      console.error("[API POST /api/auth/logout]", error instanceof Error ? error.message : "Error");
    } finally {
      clearAdminSessionCookie(res);
      res.setHeader("Cache-Control", "no-store");
      res.json({ ok: true });
    }
  });
  app.get("/api/auth/me", requireAdminSession, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({
      authenticated: true,
      role: req.userRole ?? "admin",
      cloudinaryEnabled: isCloudinaryConfigured()
    });
  });
  app.post("/api/auth/change-password", requireAdminSession, async (req, res) => {
    try {
      const ipKey = `pw:${hashClientIp(req)}`;
      const attemptStatus = await getLoginAttemptStatus(ipKey);
      if (attemptStatus.locked) {
        res.setHeader("Retry-After", String(attemptStatus.retryAfterSeconds));
        res.status(429).json({
          error: "\u062A\u0645 \u062A\u062C\u0627\u0648\u0632 \u0639\u062F\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u0628\u0647. \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0644\u0627\u062D\u0642\u0627\u064B."
        });
        return;
      }
      const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
      const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
      const confirmNewPassword = typeof req.body?.confirmNewPassword === "string" ? req.body.confirmNewPassword : "";
      if (!currentPassword || !newPassword || !confirmNewPassword) {
        res.status(400).json({ error: "\u064A\u0631\u062C\u0649 \u062A\u0639\u0628\u0626\u0629 \u062C\u0645\u064A\u0639 \u062D\u0642\u0648\u0644 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631." });
        return;
      }
      if (newPassword !== confirmNewPassword) {
        res.status(400).json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0648\u062A\u0623\u0643\u064A\u062F\u0647\u0627 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u064A\u0646." });
        return;
      }
      const policyError = validateStrongPassword(newPassword);
      if (policyError) {
        res.status(400).json({ error: policyError });
        return;
      }
      if (newPassword === currentPassword) {
        res.status(400).json({ error: "\u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0645\u062E\u062A\u0644\u0641\u0629 \u0639\u0646 \u0627\u0644\u062D\u0627\u0644\u064A\u0629." });
        return;
      }
      const cred = await getPrimaryAdminCredential();
      const matched = await verifyPassword(currentPassword, cred?.passwordHash ?? null);
      if (!cred || !matched) {
        const nextStatus = await recordFailedLoginAttempt(ipKey);
        await sleep(getProgressiveDelayMs(nextStatus.failedCount));
        res.status(401).json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629." });
        return;
      }
      await resetLoginAttempts(ipKey);
      const nextHash = await hashPassword(newPassword);
      const updated = await rotatePrimaryAdminPassword(nextHash);
      if (!updated) {
        res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631." });
        return;
      }
      clearAdminSessionCookie(res);
      closeAllAdminSseClients();
      res.setHeader("Cache-Control", "no-store");
      res.json({
        ok: true,
        reauthRequired: true,
        message: "\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0628\u0646\u062C\u0627\u062D. \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B \u0628\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629."
      });
    } catch (error) {
      console.error(
        "[API POST /api/auth/change-password]",
        error instanceof Error ? error.message : "Error"
      );
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u062D\u0627\u0644\u064A\u0627\u064B." });
    }
  });
  app.post("/api/auth/register", (_req, res) => {
    res.status(403).json({ error: "\u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0639\u0627\u0645 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D." });
  });
  app.get("/api/admin/events", requireAdminSession, (req, res) => {
    const rawToken = getAdminSessionCookie(req);
    const sessionHash = rawToken ? hashOpaqueToken(rawToken) : req.adminSession?.sessionId || "admin";
    registerAdminSseClient(req, res, sessionHash);
  });
  app.get("/api/orders", requireAdminSession, async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await ensureSeededOnce();
      const rows = await listOrders();
      res.json({ orders: rows });
    } catch (error) {
      console.error("[API GET /api/orders]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0637\u0644\u0628\u0627\u062A." });
    }
  });
  app.patch("/api/orders/:id/status", requireAdminSession, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const id = String(req.params["id"] || "");
      const status = req.body?.status;
      if (!id || !VALID_ORDER_STATUSES.has(status)) {
        res.status(400).json({ error: "\u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629." });
        return;
      }
      const updated = await updateOrderStatusById(id, status);
      if (!updated) {
        res.status(404).json({ error: "\u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      broadcastAdminEvent("order:updated", { id, status });
      res.json({ ok: true });
    } catch (error) {
      console.error("[API PATCH /api/orders/:id/status]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628." });
    }
  });
  app.get("/api/messages", requireAdminSession, async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await ensureSeededOnce();
      const rows = await listContactMessages();
      res.json({ messages: rows });
    } catch (error) {
      console.error("[API GET /api/messages]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0639\u0645\u0644\u0627\u0621." });
    }
  });
  app.patch("/api/messages/:id/status", requireAdminSession, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const id = String(req.params["id"] || "");
      const status = req.body?.status;
      if (!id || !VALID_MESSAGE_STATUSES.has(status)) {
        res.status(400).json({ error: "\u062D\u0627\u0644\u0629 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629." });
        return;
      }
      const updated = await updateContactMessageStatusById(id, status);
      if (!updated) {
        res.status(404).json({ error: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629." });
        return;
      }
      broadcastAdminEvent("message:updated", { id, status });
      res.json({ ok: true });
    } catch (error) {
      console.error("[API PATCH /api/messages/:id/status]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0631\u0633\u0627\u0644\u0629." });
    }
  });
  app.get("/api/customers", requireAdminSession, async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const rows = await listCustomers();
      res.json({ customers: rows });
    } catch (error) {
      console.error("[API GET /api/customers]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u0645\u0644\u0627\u0621." });
    }
  });
  app.post("/api/products", requireAdminSession, async (req, res) => {
    try {
      const body = req.body;
      const name = typeof body?.name === "string" ? body.name.trim() : "";
      const price = Number(body?.price);
      if (!name || !Number.isFinite(price) || price <= 0) {
        res.status(400).json({ error: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0646\u062A\u062C \u0648\u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0635\u062D\u064A\u062D \u0645\u0637\u0644\u0648\u0628\u0627\u0646." });
        return;
      }
      const rawImage = typeof body.image === "string" ? body.image.trim() : "";
      if (!isSafeImageUrl(rawImage)) {
        res.status(400).json({ error: "\u0631\u0627\u0628\u0637 \u0627\u0644\u0635\u0648\u0631\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
        return;
      }
      const originalPriceNum = body.originalPrice !== void 0 && body.originalPrice !== null ? Number(body.originalPrice) : void 0;
      const prodId = `prod-${Date.now()}`;
      const sanitizedVariants = sanitizeVariantOptions(body.variantOptions, rawImage, prodId);
      if (sanitizedVariants.error) {
        res.status(400).json({ error: sanitizedVariants.error });
        return;
      }
      const product = {
        id: prodId,
        name,
        slug: `${createSlug(body.slug || name)}-${Date.now().toString(36)}`,
        shortDescription: typeof body.shortDescription === "string" ? body.shortDescription.trim() : name,
        description: typeof body.description === "string" ? body.description.trim() : name,
        price,
        originalPrice: originalPriceNum && Number.isFinite(originalPriceNum) && originalPriceNum > price ? originalPriceNum : void 0,
        categoryId: typeof body.categoryId === "string" ? body.categoryId : "",
        brand: typeof body.brand === "string" ? body.brand.trim() : "BOSHRakom Priv\xE9",
        image: rawImage,
        variants: sanitizedVariants.variants.length > 0 ? sanitizedVariants.variants.map((v) => v.name) : Array.isArray(body.variants) && body.variants.length > 0 ? body.variants.filter((v) => typeof v === "string" && v.trim().length > 0) : ["\u0642\u064A\u0627\u0633\u064A"],
        ...sanitizedVariants.variants.length > 0 ? { variantOptions: sanitizedVariants.variants } : {},
        notes: Array.isArray(body.notes) ? body.notes.filter((n) => typeof n === "string" && n.trim().length > 0) : void 0,
        inStock: sanitizedVariants.variants.length > 0 ? sanitizedVariants.variants.some((v) => v.stock > 0) : typeof body.inStock === "boolean" ? body.inStock : true,
        isBestSeller: Boolean(body.isBestSeller),
        isNew: Boolean(body.isNew),
        isFeatured: Boolean(body.isFeatured),
        isDemo: Boolean(body.isDemo),
        createdAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
      };
      const created = await createProduct(product);
      revalidateTag("products");
      broadcastAdminEvent("catalog:updated", { tags: ["products"] });
      res.status(201).json({ product: created });
    } catch (error) {
      console.error("[API POST /api/products]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0645\u0646\u062A\u062C." });
    }
  });
  const collectProductImageUrls = (prod) => {
    const urls = /* @__PURE__ */ new Set();
    if (prod.image && prod.image.trim()) urls.add(prod.image.trim());
    if (Array.isArray(prod.variantOptions)) {
      for (const v of prod.variantOptions) {
        if (v.image && v.image.trim()) urls.add(v.image.trim());
      }
    }
    return Array.from(urls);
  };
  const findUnreferencedCloudinaryPublicIds = async (candidateUrls, excludeProductId) => {
    const candidateIds = Array.from(
      new Set(
        candidateUrls.map((url) => extractCloudinaryPublicId(url)).filter((pid) => pid !== null)
      )
    );
    if (candidateIds.length === 0) return [];
    const referencedUrls = await collectAllReferencedImageUrls(excludeProductId);
    const referencedIds = /* @__PURE__ */ new Set();
    for (const url of referencedUrls) {
      const pid = extractCloudinaryPublicId(url);
      if (pid) referencedIds.add(pid);
    }
    return candidateIds.filter((pid) => !referencedIds.has(pid));
  };
  app.patch("/api/products/:id", requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params["id"] || "");
      const body = req.body;
      if (body.image !== void 0 && (typeof body.image !== "string" || !isSafeImageUrl(body.image))) {
        res.status(400).json({ error: "\u0631\u0627\u0628\u0637 \u0627\u0644\u0635\u0648\u0631\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
        return;
      }
      if (body.price !== void 0 && (!Number.isFinite(Number(body.price)) || Number(body.price) <= 0)) {
        res.status(400).json({ error: "\u0627\u0644\u0633\u0639\u0631 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
        return;
      }
      const before = await getProductWithVariantsById(id);
      if (!before) {
        res.status(404).json({ error: "\u0627\u0644\u0645\u0646\u062A\u062C \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      let nextVariantOptions;
      if (body.variantOptions !== void 0) {
        const sanitized = sanitizeVariantOptions(
          body.variantOptions,
          typeof body.image === "string" ? body.image : "",
          id
        );
        if (sanitized.error) {
          res.status(400).json({ error: sanitized.error });
          return;
        }
        nextVariantOptions = sanitized.variants;
      }
      const updated = await updateProductById(id, {
        ...body,
        ...body.price !== void 0 ? { price: Number(body.price) } : {},
        ...body.variantOptions !== void 0 ? { variantOptions: nextVariantOptions } : {}
      });
      if (!updated) {
        res.status(404).json({ error: "\u0627\u0644\u0645\u0646\u062A\u062C \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      let cleanedImagesCount = 0;
      if (isCloudinaryConfigured()) {
        const beforeUrls = collectProductImageUrls(before);
        const afterUrlSet = new Set(collectProductImageUrls(updated));
        const removedUrls = beforeUrls.filter((u) => !afterUrlSet.has(u));
        if (removedUrls.length > 0) {
          const unusedOldIds = await findUnreferencedCloudinaryPublicIds(removedUrls);
          if (unusedOldIds.length > 0) {
            const cleanup = await deleteCloudinaryAssets(unusedOldIds);
            cleanedImagesCount = cleanup.deleted.length;
            if (cleanup.failed.length > 0) {
              console.warn("[API PATCH /api/products/:id] Partial image cleanup failure:", cleanup.failed);
            }
          }
        }
      }
      revalidateTag("products");
      broadcastAdminEvent("catalog:updated", { tags: ["products"] });
      res.json({ product: updated, cleanedImagesCount });
    } catch (error) {
      console.error("[API PATCH /api/products/:id]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0645\u0646\u062A\u062C." });
    }
  });
  app.delete("/api/products/:id", requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params["id"] || "");
      const existing = await getProductWithVariantsById(id);
      if (!existing) {
        res.status(404).json({ error: "\u0627\u0644\u0645\u0646\u062A\u062C \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      const candidateUrls = collectProductImageUrls(existing);
      const hasCloudinaryUrls = candidateUrls.some((u) => u.startsWith("https://res.cloudinary.com/"));
      if (hasCloudinaryUrls && !isCloudinaryConfigured()) {
        res.status(503).json({
          error: "\u0625\u0639\u062F\u0627\u062F\u0627\u062A Cloudinary \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629\u061B \u062A\u0639\u0630\u0651\u0631 \u062D\u0630\u0641 \u0635\u0648\u0631 \u0627\u0644\u0645\u0646\u062A\u062C \u0645\u0646 \u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0627\u0644\u0633\u062D\u0627\u0628\u064A."
        });
        return;
      }
      let deletedImagesCount = 0;
      if (isCloudinaryConfigured() && candidateUrls.length > 0) {
        const unreferencedIds = await findUnreferencedCloudinaryPublicIds(candidateUrls, id);
        if (unreferencedIds.length > 0) {
          const cloudRes = await deleteCloudinaryAssets(unreferencedIds);
          if (cloudRes.failed.length > 0) {
            console.error("[API DELETE /api/products/:id] Cloudinary deletion failed:", cloudRes.failed);
            res.status(502).json({
              error: "\u062A\u0639\u0630\u0651\u0631 \u062D\u0630\u0641 \u0635\u0648\u0631 \u0627\u0644\u0645\u0646\u062A\u062C \u0645\u0646 \u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u060C \u0644\u0645 \u064A\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u0645\u0646\u062A\u062C."
            });
            return;
          }
          deletedImagesCount = cloudRes.deleted.length;
        }
      }
      const ok = await deleteProductById(id);
      if (!ok) {
        res.status(404).json({ error: "\u0627\u0644\u0645\u0646\u062A\u062C \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      revalidateTag("products");
      broadcastAdminEvent("catalog:updated", { tags: ["products"] });
      res.json({ ok: true, deletedImagesCount });
    } catch (error) {
      console.error("[API DELETE /api/products/:id]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062D\u0630\u0641 \u0627\u0644\u0645\u0646\u062A\u062C." });
    }
  });
  app.post("/api/categories", requireAdminSession, async (req, res) => {
    try {
      const body = req.body;
      const name = typeof body?.name === "string" ? body.name.trim() : "";
      if (!name) {
        res.status(400).json({ error: "\u0627\u0633\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const rawImage = typeof body.image === "string" ? body.image.trim() : "";
      if (!isSafeImageUrl(rawImage)) {
        res.status(400).json({ error: "\u0631\u0627\u0628\u0637 \u0627\u0644\u0635\u0648\u0631\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
        return;
      }
      const cat = {
        id: `cat-${Date.now()}`,
        name,
        englishName: typeof body.englishName === "string" && body.englishName.trim() ? body.englishName.trim() : "Collection",
        slug: `${createSlug(body.slug || body.englishName || name)}-${Date.now().toString(36)}`,
        description: typeof body.description === "string" ? body.description.trim() : name,
        image: rawImage
      };
      const created = await createCategory(cat);
      revalidateTag("categories");
      broadcastAdminEvent("catalog:updated", { tags: ["categories"] });
      res.status(201).json({ category: created });
    } catch (error) {
      console.error("[API POST /api/categories]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0635\u0646\u064A\u0641." });
    }
  });
  app.patch("/api/categories/:id", requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params["id"] || "");
      const body = req.body;
      if (body.image !== void 0 && (typeof body.image !== "string" || !isSafeImageUrl(body.image))) {
        res.status(400).json({ error: "\u0631\u0627\u0628\u0637 \u0627\u0644\u0635\u0648\u0631\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
        return;
      }
      const updated = await updateCategoryById(id, body);
      if (!updated) {
        res.status(404).json({ error: "\u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      revalidateTag("categories");
      broadcastAdminEvent("catalog:updated", { tags: ["categories"] });
      res.json({ category: updated });
    } catch (error) {
      console.error("[API PATCH /api/categories/:id]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062A\u0635\u0646\u064A\u0641." });
    }
  });
  app.delete("/api/categories/:id", requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params["id"] || "");
      const ok = await deleteCategoryById(id);
      if (!ok) {
        res.status(404).json({ error: "\u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
        return;
      }
      revalidateTags(["categories", "products"]);
      broadcastAdminEvent("catalog:updated", { tags: ["categories", "products"] });
      res.json({ ok: true });
    } catch (error) {
      console.error("[API DELETE /api/categories/:id]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062D\u0630\u0641 \u0627\u0644\u062A\u0635\u0646\u064A\u0641." });
    }
  });
  app.put("/api/site-content", requireAdminSession, async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== "object") {
        res.status(400).json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629." });
        return;
      }
      if (body.heroImage !== void 0 && !isSafeImageUrl(body.heroImage)) {
        res.status(400).json({ error: "\u0631\u0627\u0628\u0637 \u0635\u0648\u0631\u0629 \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
        return;
      }
      const current = await getSiteContent() ?? initialSiteContent;
      const saved = await saveSiteContent({ ...current, ...body });
      revalidateTag("site-content");
      broadcastAdminEvent("catalog:updated", { tags: ["site-content"] });
      res.json({ siteContent: saved });
    } catch (error) {
      console.error("[API PUT /api/site-content]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062D\u0641\u0638 \u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u0648\u0642\u0639." });
    }
  });
  app.post("/api/admin/reset", requireAdminSession, async (_req, res) => {
    try {
      await seedDatabase(
        initialCategories,
        initialProducts,
        initialOrders,
        initialSiteContent,
        true
      );
      revalidateTags(["products", "categories", "site-content"]);
      const [dbProducts, dbCategories, dbOrders, dbContent] = await Promise.all([
        listProducts(),
        listCategories(),
        listOrders(),
        getSiteContent()
      ]);
      broadcastAdminEvent("catalog:updated", { tags: ["products", "categories", "site-content"] });
      res.json({
        products: dbProducts,
        categories: dbCategories,
        orders: dbOrders,
        siteContent: dbContent ?? initialSiteContent
      });
    } catch (error) {
      console.error("[API POST /api/admin/reset]", error);
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A\u0629." });
    }
  });
  app.get("/api/uploads/cloudinary/status", requireAdminSession, async (_req, res) => {
    const missingCloudinary = getMissingCloudinaryVars();
    if (missingCloudinary.length > 0) {
      res.json({
        storage: "cloudinary",
        configured: false,
        reachable: false,
        missingVars: missingCloudinary,
        error: "\u0644\u0645 \u064A\u062A\u0645 \u0625\u0639\u062F\u0627\u062F \u0628\u064A\u0627\u0646\u0627\u062A Cloudinary \u0628\u0639\u062F."
      });
      return;
    }
    const ping = await verifyCloudinaryConnection();
    res.json({
      storage: "cloudinary",
      configured: true,
      reachable: ping.ok,
      missingVars: [],
      ...ping.ok ? {} : { error: ping.error }
    });
  });
  const handleWebpImageUpload = async (req, res) => {
    if (!isCloudinaryConfigured()) {
      res.status(503).json({
        error: "\u064A\u0631\u062C\u0649 \u0625\u0639\u062F\u0627\u062F \u0645\u062A\u063A\u064A\u0631\u0627\u062A Cloudinary \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0623\u0633\u0631\u0627\u0631 \u0623\u0648\u0644\u0627\u064B."
      });
      return;
    }
    const dataUrl = typeof req.body?.dataUrl === "string" ? req.body.dataUrl.trim() : "";
    const rawFolder = typeof req.body?.folder === "string" ? req.body.folder : "boshrakom/products";
    const folder = rawFolder === "boshrakom/categories" || rawFolder === "boshrakom/hero" ? rawFolder : "boshrakom/products";
    let converted;
    try {
      converted = await convertImageDataUrlToWebp(dataUrl, folder);
    } catch (error) {
      const code = error instanceof Error ? error.message : "INVALID_IMAGE_CONTENT";
      if (code === "IMAGE_TOO_LARGE") {
        res.status(413).json({ error: "\u062D\u062C\u0645 \u0627\u0644\u0635\u0648\u0631\u0629 \u064A\u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u062D\u062F \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u0628\u0647 (7 \u0645\u064A\u062C\u0627\u0628\u0627\u064A\u062A)." });
        return;
      }
      if (code === "CORRUPTED_IMAGE") {
        res.status(400).json({ error: "\u0645\u0644\u0641 \u0627\u0644\u0635\u0648\u0631\u0629 \u062A\u0627\u0644\u0641 \u0623\u0648 \u063A\u064A\u0631 \u0642\u0627\u0628\u0644 \u0644\u0644\u0642\u0631\u0627\u0621\u0629." });
        return;
      }
      if (code === "UNSUPPORTED_IMAGE_FORMAT" || code === "INVALID_IMAGE_FORMAT" || code === "INVALID_IMAGE_CONTENT") {
        res.status(400).json({ error: "\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u0644\u0641 \u0644\u064A\u0633 \u0635\u0648\u0631\u0629 \u0635\u0627\u0644\u062D\u0629 (JPG, PNG, WebP, GIF, AVIF, TIFF)." });
        return;
      }
      if (code === "SHARP_UNAVAILABLE") {
        res.status(503).json({ error: "\u0645\u0643\u062A\u0628\u0629 \u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u0635\u0648\u0631 \u063A\u064A\u0631 \u0645\u062A\u0648\u0641\u0631\u0629 \u0641\u064A \u0628\u064A\u0626\u0629 \u0627\u0644\u062E\u0627\u062F\u0645 \u0627\u0644\u062D\u0627\u0644\u064A\u0629." });
        return;
      }
      res.status(500).json({ error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0635\u0648\u0631\u0629 \u0625\u0644\u0649 \u0635\u064A\u063A\u0629 WebP." });
      return;
    }
    try {
      const stored = await uploadWebpBufferToCloudinary(
        converted.buffer,
        converted.filename,
        folder
      );
      res.status(201).json({
        url: stored.url,
        publicId: stored.publicId,
        filename: converted.filename,
        format: "webp",
        width: converted.width,
        height: converted.height,
        sizeBytes: converted.webpBytes,
        originalFormat: converted.originalFormat,
        originalBytes: converted.originalBytes,
        storage: "cloudinary"
      });
    } catch (error) {
      const detail = extractSafeCloudinaryError(error);
      console.error(`[API POST ${req.path}]`, detail);
      res.status(502).json({
        error: `\u062A\u0645 \u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0635\u0648\u0631\u0629 \u0625\u0644\u0649 WebP \u0644\u0643\u0646 \u062A\u0639\u0630\u0651\u0631 \u0631\u0641\u0639\u0647\u0627 \u0625\u0644\u0649 Cloudinary: ${detail}`
      });
    }
  };
  app.post("/api/uploads/image", requireAdminSession, handleWebpImageUpload);
  app.post("/api/uploads/cloudinary", requireAdminSession, handleWebpImageUpload);
  app.use("/api", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(404).json({ error: "API endpoint not found." });
  });
  app.use("/api", (err, _req, res, _next) => {
    const errObj = err;
    if (errObj?.type === "entity.too.large" || errObj?.status === 413) {
      res.status(413).json({ error: "\u062D\u062C\u0645 \u0627\u0644\u0637\u0644\u0628 \u0623\u0648 \u0627\u0644\u0635\u0648\u0631\u0629 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0627\u0644\u062D\u062F \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u0628\u0647 (7 \u0645\u064A\u062C\u0627\u0628\u0627\u064A\u062A)." });
      return;
    }
    if (err instanceof SyntaxError || errObj?.status === 400) {
      res.status(400).json({ error: "\u062A\u0646\u0633\u064A\u0642 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0631\u0633\u0644\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
      return;
    }
    console.error("[API Error]", errObj?.message || "Unexpected error");
    res.status(500).json({ error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u062F\u0627\u062E\u0644\u064A \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645." });
  });
  return app;
}

// src/server/vercelHandler.ts
function sanitizeErrorMessage(err) {
  const msg = err instanceof Error ? err.message : String(err ?? "Unknown error");
  return msg.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, "postgresql://[REDACTED]").replace(/cloudinary:\/\/[^\s'"]+/gi, "cloudinary://[REDACTED]").slice(0, 500);
}
var cachedApp = null;
var initError = null;
try {
  cachedApp = createApiApp();
} catch (err) {
  initError = err;
  console.error("[Vercel API Init Error]", sanitizeErrorMessage(err));
  if (err instanceof Error && err.stack) {
    console.error("[Vercel API Init Stack]", sanitizeErrorMessage(err.stack));
  }
}
function handler(req, res) {
  if (!cachedApp || initError) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(
      JSON.stringify({
        error: "\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u063A\u064A\u0644 \u062E\u0627\u062F\u0645 API \u062D\u0627\u0644\u064A\u0627\u064B. \u064A\u0631\u062C\u0649 \u0645\u0631\u0627\u062C\u0639\u0629 \u0633\u062C\u0644\u0627\u062A \u0627\u0644\u062E\u0627\u062F\u0645."
      })
    );
    return;
  }
  try {
    const rawUrl = req.url || "/";
    const parsed = new URL(rawUrl, "http://localhost");
    const rewrittenPath = parsed.searchParams.get("__vercel_path");
    if (rewrittenPath !== null) {
      parsed.searchParams.delete("__vercel_path");
      const cleanSubPath = rewrittenPath.replace(/^\/+/, "");
      const remainingQs = parsed.searchParams.toString();
      req.url = remainingQs ? `/api/${cleanSubPath}?${remainingQs}` : `/api/${cleanSubPath}`;
    } else if (parsed.pathname === "/api/index") {
      req.url = "/api";
    }
    return cachedApp(
      req,
      res
    );
  } catch (err) {
    console.error("[Vercel API Request Error]", sanitizeErrorMessage(err));
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u062F\u0627\u062E\u0644\u064A \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645." }));
    }
  }
}
export {
  handler as default
};
