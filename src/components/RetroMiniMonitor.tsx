"use client";

import { useId, useState } from "react";
import styles from "./RetroMiniMonitor.module.css";

export function RetroMiniMonitor({
  defaultPowered = true,
  defaultBrightness = 2,
  showCable = false,
  fullBleedScreen = false,
  className = "",
  children,
}: {
  defaultPowered?: boolean;
  defaultBrightness?: 1 | 2 | 3;
  showCable?: boolean;
  fullBleedScreen?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const [powered, setPowered] = useState(defaultPowered);
  const [brightness, setBrightness] = useState<1 | 2 | 3>(defaultBrightness);
  const cordGradId = useId();

  const togglePower = () => {
    setPowered((prev) => !prev);
  };

  const cycleBrightness = () => {
    if (!powered) {
      setPowered(true);
      setBrightness(1);
      return;
    }
    setBrightness((prev) => ((prev % 3) + 1) as 1 | 2 | 3);
  };

  return (
    <div className={`${styles.host} ${className}`}>
      <div
        className={`group ${styles.deviceWrapper}`}
        data-powered={powered ? "true" : "false"}
        data-brightness={String(brightness)}
        data-show-cable={showCable ? "true" : "false"}
        data-full-bleed={fullBleedScreen ? "true" : "false"}
      >
        <svg
          className={styles.rearCable}
          viewBox="0 0 120 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={cordGradId}
              x1="0"
              y1="14"
              x2="0"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f2efe9" />
              <stop offset="55%" stopColor="#dedad1" />
              <stop offset="100%" stopColor="#b9b3a8" />
            </linearGradient>
          </defs>
          <path
            d="M 4 19 C 38 20, 74 25, 114 30"
            stroke={`url(#${cordGradId})`}
            strokeWidth="10"
            strokeLinecap="round"
          />
        </svg>

        {/* 1. TOP MONITOR UNIT */}
        <div className={styles.monitorShell}>
          <div className={styles.monitorBezelGroove}>
            <div className={styles.charcoalBezel}>
              {/* Recessed Angled Chamfer & LCD Glass Screen */}
              <div className={styles.screenChamfer}>
                <div className={styles.blankScreenGlass}>
                  <div className={styles.screenScanlines} aria-hidden="true" />
                  <div className={styles.screenSlotContainer}>{children}</div>
                </div>
              </div>

              {/* Right Bezel Control Strip */}
              <div className={styles.controlStrip}>
                <div
                  className={styles.rgbIndicators}
                  aria-label="RGB status indicators"
                >
                  <span className={`${styles.ledBar} ${styles.ledRed}`} />
                  <span className={`${styles.ledBar} ${styles.ledGreen}`} />
                  <span className={`${styles.ledBar} ${styles.ledBlue}`} />
                </div>

                <div className={styles.controlsLowerStack}>
                  <button
                    type="button"
                    className={styles.tactileBtn}
                    data-monitor-btn="brightness"
                    onClick={cycleBrightness}
                    title="Cycle Backlight Brightness"
                    aria-label={`Cycle Backlight Brightness (current level ${brightness})`}
                  >
                    <span className={styles.tactileCap} aria-hidden="true" />
                    <svg
                      className={styles.bezelIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="4.2" />
                      <path d="M12 2.5v2.4M12 19.1v2.4M4.93 4.93l1.7 1.7M17.37 17.37l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.93 19.07l1.7-1.7M17.37 6.63l1.7-1.7" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    className={styles.tactileBtn}
                    data-monitor-btn="power"
                    aria-pressed={powered}
                    onClick={togglePower}
                    title="Toggle Monitor Power"
                    aria-label="Toggle Monitor Power"
                  >
                    <span className={styles.tactileCap} aria-hidden="true" />
                    <svg
                      className={styles.bezelIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 3v8" />
                      <path d="M17.66 6.34a8 8 0 1 1-11.32 0" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. RECESSED CREAM PEDESTAL NECK */}
        <div className={styles.pedestalSection} aria-hidden="true">
          <div className={styles.pedestalNeck} />
        </div>

        {/* 3. BOTTOM USB-C DOCKING STATION HUB BASE */}
        <div className={styles.dockBase}>
          <div className={styles.dockChamferFrame}>
            <div className={styles.dockFrontPanel}>
              <div className={styles.cardSlotsCol}>
                <div className={styles.sdSlot} title="SD 3.0 Card Slot" />
                <div className={styles.sdTfRow}>
                  <span className={styles.silkscreenLabel}>
                    SD 3.0 <i className={styles.tinyArrowDown} />
                  </span>
                  <div className={styles.tfGroup}>
                    <div className={styles.tfSlot} title="TF 3.0 MicroSD Slot" />
                    <span className={styles.silkscreenLabel}>
                      TF 3.0 <i className={styles.tinyArrowDown} />
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.usbcCol}>
                <div className={styles.usbcPort} title="USB 3.2 10Gbps Type-C Port">
                  <div className={styles.usbcTongue} />
                </div>
                <span className={styles.silkscreenLabel}>
                  USB 3.2 <span className={styles.speedBadge}>10Gbps</span>
                </span>
              </div>

              <div className={styles.usbaCol}>
                <div
                  className={styles.usbaPort}
                  title="USB 3.2 10Gbps Type-A Port 1"
                >
                  <div className={styles.usbaTongue}>
                    <span className={styles.usbaPin} />
                    <span className={styles.usbaPin} />
                    <span className={styles.usbaPin} />
                    <span className={styles.usbaPin} />
                  </div>
                </div>
                <span className={styles.silkscreenLabel}>
                  USB 3.2 <span className={styles.speedBadge}>10Gbps</span>
                </span>
              </div>

              <div className={styles.usbaCol}>
                <div
                  className={styles.usbaPort}
                  title="USB 3.2 10Gbps Type-A Port 2"
                >
                  <div className={styles.usbaTongue}>
                    <span className={styles.usbaPin} />
                    <span className={styles.usbaPin} />
                    <span className={styles.usbaPin} />
                    <span className={styles.usbaPin} />
                  </div>
                </div>
                <span className={styles.silkscreenLabel}>
                  USB 3.2 <span className={styles.speedBadge}>10Gbps</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
