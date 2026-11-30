import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";

import { FiSearch, FiUser, FiLogOut } from "react-icons/fi";
import { VscClose } from "react-icons/vsc";
import { BiHomeAlt2, BiSolidMovie } from "react-icons/bi";
import { BsHeart, BsTv } from "react-icons/bs";

import GlassSurface from "./GlassSurface";
import { MenuVertical } from "./MenuVertical";
import { useAppwriteAuth } from "../context/AppwriteAuthContext";
import { isTVDeviceCached } from "../utils/deviceDetection";
import { copyAddonLink as copyAddonLinkToClipboard, getAddonLink } from "../utils/addonLinkManager";
import SpotlightSearch from "./SpotlightSearch";

/* ─── True liquid-glass CSS ───
   Liquid glass = almost-transparent white tint + heavy blur + specular border.
   The content behind is visible & blurred — not a dark opaque panel. */
const GLASS = {
  nav: {
    background: "rgba(255,255,255,0.07)",
    backdropFilter: "blur(32px) saturate(200%)",
    WebkitBackdropFilter: "blur(32px) saturate(200%)",
    borderBottom: "1px solid rgba(255,255,255,0.13)",
    boxShadow:
      "inset 0 -1px 0 rgba(255,255,255,0.05), 0 1px 24px rgba(0,0,0,0.18)",
  },
  sidebar: {
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(48px) saturate(220%)",
    WebkitBackdropFilter: "blur(48px) saturate(220%)",
    borderRight: "1px solid rgba(255,255,255,0.16)",
    /* inner specular highlights top + right edge */
    boxShadow:
      "inset -1px 0 0 rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.14), 12px 0 48px rgba(0,0,0,0.35)",
  },
  dropdown: {
    background: "rgba(255,255,255,0.10)",
    backdropFilter: "blur(40px) saturate(200%)",
    WebkitBackdropFilter: "blur(40px) saturate(200%)",
    border: "1px solid rgba(255,255,255,0.2)",
    boxShadow:
      "0 16px 48px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
  },
  iconBtn: {
    background: "rgba(255,255,255,0.1)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    border: "1px solid rgba(255,255,255,0.18)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15)",
  },
  iconBtnActive: {
    background: "rgba(255,255,255,0.1)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    border: "1px solid rgba(0,212,255,0.35)",
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.15), 0 0 16px rgba(0,212,255,0.2)",
  },
};

const spring = { type: "spring", stiffness: 420, damping: 22 };

export default function Nav() {
  const isTV = isTVDeviceCached();
  const SITENAME = import.meta.env.VITE_SITENAME;
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

  const [navStatus, setNavStatus] = useState("Home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [addonLink, setAddonLink] = useState("");
  const [addonLoading, setAddonLoading] = useState(false);
  const [addonError, setAddonError] = useState("");
  const [addonCopied, setAddonCopied] = useState(false);
  const lastScrollY = useRef(0);
  const userBtnRef = useRef(null);
  const location = useLocation();

  const { user, subscription, logout, isSubscribed } = useAppwriteAuth();

  useEffect(() => {
    if (!userMenuOpen) {
      setAddonCopied(false);
      setAddonError("");
    }
  }, [userMenuOpen]);

  const copyAddonLink = async () => {
    if (addonLoading) return;

    setAddonError("");
    let linkToCopy = addonLink;
    if (!linkToCopy) {
      setAddonLoading(true);
      setAddonError("");
      try {
        linkToCopy = await getAddonLink();
        setAddonLink(linkToCopy);
      } catch (error) {
        setAddonError(error.message || "Unable to load addon link");
        return;
      } finally {
        setAddonLoading(false);
      }
    }

    try {
      await copyAddonLinkToClipboard(linkToCopy);
      setAddonCopied(true);
      setTimeout(() => setAddonCopied(false), 1800);
    } catch (error) {
      setAddonError(error.message || "Copy failed");
    }
  };

  /* route → nav highlight */
  useEffect(() => {
    const p = location.pathname;
    if (p === "/") setNavStatus("Home");
    else if (p.startsWith("/mov") || p.startsWith("/Movies"))
      setNavStatus("Movies");
    else if (p.startsWith("/ser") || p.startsWith("/Series"))
      setNavStatus("Series");
    else if (p.startsWith("/watchlist")) setNavStatus("Watchlist");
  }, [location.pathname]);

  /* keyboard shortcuts */
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSpotlightOpen(true);
      }
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* close sidebar on navigate */
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  /* scroll hide / show */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) {
        setNavHidden(false);
      } else if (y > lastScrollY.current + 10) {
        setNavHidden(true);
        setSidebarOpen(false);
      } else if (y < lastScrollY.current - 10) {
        setNavHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString() : "No expiry";

  const navItems = [
    { icon: BiHomeAlt2, name: "Home", desc: "Browse home" },
    { icon: BiSolidMovie, name: "Movies", desc: "All movies" },
    { icon: BsTv, name: "Series", desc: "TV shows" },
  ];
  if (user && isSubscribed())
    navItems.push({ icon: BsHeart, name: "Watchlist", desc: "Saved titles" });

  const navLink = (name) =>
    name === "Home" ? "/" : name === "Watchlist" ? "/watchlist" : name;

  /* ── reusable glass icon button ── */
  const GlassBtn = ({ onClick, label, children, cyan }) => (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      whileHover={{
        scale: 1.1,
        boxShadow:
          "0 0 0 1.5px rgba(0,212,255,0.45), 0 0 22px rgba(0,212,255,0.22)",
      }}
      whileTap={{ scale: 0.87, transition: { duration: 0.08 } }}
      transition={spring}
      className="w-10 h-10 rounded-full flex items-center justify-center"
      style={cyan ? GLASS.iconBtnActive : GLASS.iconBtn}
    >
      {children}
    </motion.button>
  );

  return (
    <>
      {/* ═══════════════════════════════════════
          TOP BAR  — floating pill, scroll-hides via y offset
      ═══════════════════════════════════════ */}
      <motion.header
        animate={{ y: navHidden ? -100 : 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="fixed z-20 top-0 left-0 right-0"
        style={{ willChange: "transform" }}
      >
        <div className="w-full flex justify-center pt-2.5 md:pt-3 px-2.5 md:px-3">
          <div className="w-full max-w-[1100px] flex items-center gap-2.5">
            <div className="flex-1 min-w-0">
            <GlassSurface
              width="100%"
              height={60}
              borderRadius={30}
              displace={0.5}
              distortionScale={-180}
              redOffset={0}
              greenOffset={10}
              blueOffset={20}
              brightness={50}
              opacity={0.93}
              mixBlendMode="screen"
              backgroundOpacity={0}
              saturation={1.4}
              className="nav-glass-pill"
            >
              <div
                className="relative flex items-center px-4 md:px-5 w-full"
                style={{ height: "60px" }}
              >
            {/* Hamburger — lines animate on hover */}
            <motion.button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              whileHover="hov"
              whileTap={{ scale: 0.88 }}
              className="flex flex-col gap-[5px] p-1.5 -ml-1 cursor-pointer flex-shrink-0"
            >
              {[20, 14, 8].map((w, i) => (
                <motion.span
                  key={i}
                  style={{
                    width: w,
                    height: 2,
                    borderRadius: 99,
                    backgroundColor: "rgba(255,255,255,0.6)",
                    display: "block",
                  }}
                  variants={{
                    hov: {
                      width: 20,
                      backgroundColor: "rgba(255,255,255,1)",
                      transition: { delay: i * 0.04 },
                    },
                  }}
                />
              ))}
            </motion.button>

            {/* ── XSTREAM — big X + small STREAM, centered ── */}
            <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none select-none">
              <Link
                to="/"
                onClick={() => setNavStatus("Home")}
                className="pointer-events-auto"
              >
                <motion.span
                  className="font-black inline-flex items-baseline text-white"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={spring}
                >
                  <span
                    style={{
                      fontSize: "1.55rem",
                      lineHeight: 0.9,
                      letterSpacing: 0,
                      marginRight: "0.04em",
                    }}
                  >
                    {(SITENAME?.toUpperCase() || "XSTREAM").charAt(0)}
                  </span>
                  <span
                    style={{
                      fontSize: "0.8rem",
                      letterSpacing: "0.26em",
                    }}
                  >
                    {(SITENAME?.toUpperCase() || "XSTREAM").slice(1)}
                  </span>
                </motion.span>
              </Link>
            </div>

            <div className="ml-auto flex items-center gap-2 flex-shrink-0">
              <div className="relative" ref={userBtnRef}>
                <GlassBtn
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  label="Account"
                  cyan={userMenuOpen}
                >
                  {user ? (
                    <span className="text-sm font-black text-primaryBtn leading-none">
                      {user.email?.[0]?.toUpperCase()}
                    </span>
                  ) : (
                    <FiUser
                      className="text-base"
                      style={{ color: "rgba(255,255,255,0.75)" }}
                    />
                  )}
                </GlassBtn>
              </div>
            </div>
          </div>
            </GlassSurface>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Floating search — fixed bottom-right, full liquid-glass surface */}
      <div
        className="fixed right-5 z-30"
        style={{ bottom: "max(20px, env(safe-area-inset-bottom))" }}
      >
        <div className="group relative">
          <div
            className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg text-xs font-semibold tracking-wide whitespace-nowrap pointer-events-none opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
            style={{
              background: "rgba(8,10,20,0.88)",
              backdropFilter: "blur(16px) saturate(180%)",
              WebkitBackdropFilter: "blur(16px) saturate(180%)",
              border: "1px solid rgba(255,255,255,0.14)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
              color: "rgba(255,255,255,0.92)",
            }}
          >
            {isMac ? "⌘" : "Ctrl"} K
            <span
              className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
              style={{
                borderLeft: "5px solid transparent",
                borderRight: "5px solid transparent",
                borderTop: "5px solid rgba(8,10,20,0.88)",
              }}
            />
          </div>
          <GlassSurface
            width={56}
            height={56}
            borderRadius={28}
            displace={0.5}
            distortionScale={-180}
            redOffset={0}
            greenOffset={10}
            blueOffset={20}
            brightness={50}
            opacity={0.93}
            mixBlendMode="screen"
            backgroundOpacity={0}
            saturation={1.4}
            disableResizeObserver
            className="bottom-search-btn"
          >
            <motion.button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              aria-label="Search"
              whileHover={{
                scale: 1.08,
                boxShadow: "0 0 0 1.5px rgba(0,212,255,0.45), 0 0 22px rgba(0,212,255,0.25)",
              }}
              whileTap={{ scale: 0.92 }}
              transition={spring}
              className="w-full h-full flex items-center justify-center rounded-full"
              style={{ color: "rgba(255,255,255,0.9)" }}
            >
              <FiSearch className="text-lg" />
            </motion.button>
          </GlassSurface>
        </div>
      </div>

      {/* User bottom-sheet drawer — portal so it escapes navbar overflow:hidden */}
      {createPortal(
        <AnimatePresence>
          {userMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                key="udr-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[40]"
                style={{
                  background: "rgba(3,6,16,0.6)",
                  backdropFilter: "blur(6px)",
                  WebkitBackdropFilter: "blur(6px)",
                }}
                onClick={() => setUserMenuOpen(false)}
              />

              {/* Bottom sheet */}
              <motion.div
                key="udr-panel"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="fixed left-0 right-0 bottom-0 z-[41] flex justify-center pointer-events-none"
                style={{
                  padding: "0 12px 12px",
                  paddingBottom: "max(12px, env(safe-area-inset-bottom))",
                  willChange: "transform",
                }}
              >
                <div
                  className="w-full pointer-events-auto"
                  style={{ maxWidth: "420px" }}
                >
                  <GlassSurface
                    width="100%"
                    height="auto"
                    borderRadius={20}
                    displace={0.5}
                    distortionScale={-180}
                    redOffset={0}
                    greenOffset={10}
                    blueOffset={20}
                    brightness={50}
                    opacity={0.93}
                    mixBlendMode="screen"
                    backgroundOpacity={0}
                    saturation={1.4}
                    className="user-drawer-glass-surface"
                    style={{ border: "1px solid rgba(255,255,255,0.14)" }}
                  >
                    <div className="p-4">
                      {/* Drag handle */}
                      <div className="flex justify-center mb-4">
                        <div
                          className="w-10 h-1 rounded-full"
                          style={{ background: "rgba(255,255,255,0.22)" }}
                        />
                      </div>

                      {/* Avatar row */}
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center font-black text-lg flex-shrink-0 text-white"
                          style={{
                            background: "rgba(255,255,255,0.12)",
                            border: "1px solid rgba(255,255,255,0.2)",
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)",
                          }}
                        >
                          {user?.email?.[0]?.toUpperCase() ?? <FiUser />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">
                            {user?.email ?? "Guest"}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                              style={{
                                background: isSubscribed()
                                  ? "#4ade80"
                                  : "rgba(255,255,255,0.3)",
                              }}
                            />
                            <span
                              className="text-xs"
                              style={{
                                color: isSubscribed()
                                  ? "#4ade80"
                                  : "rgba(255,255,255,0.5)",
                              }}
                            >
                              {isSubscribed() ? "Active" : "Free Plan"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expiration row */}
                      {isSubscribed() && subscription?.expiryDate && (
                        <div
                          className="flex items-center justify-between px-3 py-2 rounded-xl mb-3"
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          <span className="text-[11px] text-white/50 font-medium uppercase tracking-wider">
                            Expires
                          </span>
                          <span className="text-xs text-white/85 font-semibold">
                            {formatDate(subscription.expiryDate)}
                          </span>
                        </div>
                      )}

                      {user && isSubscribed() && (
                        <div
                          className="px-3 py-2.5 rounded-xl mb-3"
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          <button
                            type="button"
                            onClick={copyAddonLink}
                            disabled={addonLoading}
                            className="w-full rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-white/10"
                            style={{
                              color: addonCopied
                                ? "#86efac"
                                : addonError
                                  ? "#fca5a5"
                                  : "rgba(255,255,255,0.9)",
                            }}
                          >
                            {addonLoading
                              ? "Preparing..."
                              : addonCopied
                                ? "Copied!"
                                : "Copy addon link"}
                          </button>
                          {addonError && !addonCopied && (
                            <p
                              className="text-center text-[10px] px-2 pb-1 leading-snug"
                              style={{ color: "rgba(252,165,165,0.75)" }}
                            >
                              {addonError}
                            </p>
                          )}
                        </div>
                      )}

                      <div
                        className="h-px mb-3"
                        style={{ background: "rgba(255,255,255,0.1)" }}
                      />

                      {user && isSubscribed() && (
                        <Link
                          to="/watchlist"
                          onClick={() => {
                            setNavStatus("Watchlist");
                            setUserMenuOpen(false);
                          }}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-white mb-1 transition-colors hover:bg-white/10"
                        >
                          <BsHeart className="text-sm flex-shrink-0" />
                          My Watchlist
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        <FiLogOut className="text-sm flex-shrink-0" />
                        Sign Out
                      </button>
                    </div>
                  </GlassSurface>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* ═══════════════════════════════════════
          FULLSCREEN MENU — Clean MenuVertical Implementation
      ═══════════════════════════════════════ */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="fullscreen-menu"
            initial={{ clipPath: "circle(0% at 5% 5%)" }}
            animate={{ clipPath: "circle(150% at 5% 5%)" }}
            exit={{ clipPath: "circle(0% at 5% 5%)" }}
            transition={{ 
              duration: 0.6, 
              ease: [0.76, 0, 0.24, 1]
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(e, info) => {
              // Close menu on swipe left (mobile)
              if (info.offset.x < -100) {
                setSidebarOpen(false);
              }
            }}
            className="fixed inset-0 z-[50] touch-pan-y"
            style={{
              background: "linear-gradient(135deg, rgba(5, 5, 15, 0.98) 0%, rgba(15, 15, 25, 0.98) 100%)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            {/* Gradient overlay */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(circle at 20% 30%, rgba(0, 212, 255, 0.08) 0%, transparent 60%)",
              }}
            />

            {/* Header with Logo and Close button */}
            <div className="absolute top-6 left-6 right-6 md:top-8 md:left-8 md:right-8 flex items-center justify-between">
              {/* Logo - left */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: 0.25, duration: 0.3 }}
              >
                <Link
                  to="/"
                  onClick={() => {
                    setSidebarOpen(false);
                    setNavStatus("Home");
                  }}
                >
                  <motion.span
                    className="select-none text-2xl md:text-3xl font-bold tracking-wider"
                    whileHover={{ scale: 1.05 }}
                    transition={spring}
                  >
                    <span className="text-primaryBtn">
                      {(SITENAME?.toUpperCase() || "XSTREAM").charAt(0)}
                    </span>
                    <span className="text-white">
                      {(SITENAME?.toUpperCase() || "XSTREAM").slice(1)}
                    </span>
                  </motion.span>
                </Link>
              </motion.div>

              {/* Close button - right */}
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: 0.3, duration: 0.2 }}
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                whileHover={{
                  scale: 1.1,
                  backgroundColor: "rgba(255,255,255,0.1)",
                  rotate: 90,
                }}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-white/70 hover:text-white transition-colors"
                style={{
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <VscClose className="text-xl md:text-2xl" />
              </motion.button>
            </div>

            {/* MenuVertical - Centered */}
            <div className="h-full w-full flex items-center justify-center md:justify-start md:pl-20">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ delay: 0.35, duration: 0.4 }}
              >
                <MenuVertical
                  menuItems={navItems.map((item) => ({
                    label: item.name,
                    href: navLink(item.name),
                  }))}
                  color="#00d4ff"
                  skew={-2}
                  onItemClick={(item) => {
                    setNavStatus(item.label);
                    setSidebarOpen(false);
                  }}
                />
              </motion.div>
            </div>

            {/* Swipe indicator for mobile - subtle hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.7, duration: 0.4 }}
              className="md:hidden absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white/20 text-xs"
            >
              <span>←</span>
              <span className="tracking-wider">SWIPE TO CLOSE</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SpotlightSearch
        isOpen={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
      />
    </>
  );
}
