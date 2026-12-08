"use client";

import type { ReactNode } from "react";

/**
 * 手机框：完全对齐 OpenDesign 原型的 .phone 结构。
 * 390×844，圆角 28px，含 status-bar / app-bar / screens / bottom-nav。
 * 注入 SVG colorblind filter defs（deutan/protan/tritan）供阅读者视角使用。
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="layout">
      <div className="phone" role="main" aria-label="手机界面预览">
        {/* SVG 滤镜定义 */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
          <defs>
            <filter id="cb-deutan" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
              />
            </filter>
            <filter id="cb-tritan" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="1.256 -0.077 -0.179 0 0  -0.078 0.931 0.148 0 0  0.005 0.691 0.304 0 0  0 0 0 1 0"
              />
            </filter>
            <filter id="cb-protan" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0.152 1.053 -0.205 0 0  0.115 0.786 0.099 0 0  -0.004 -0.048 1.052 0 0  0 0 0 1 0"
              />
            </filter>
          </defs>
        </svg>

        <div className="status-bar">
          <span>9:41</span>
          <span>100%</span>
        </div>

        {children}
      </div>
    </div>
  );
}
